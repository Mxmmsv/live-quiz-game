import WebSocket from 'ws';
import type { RawData } from 'ws';

import type { ErrorMessageData, WSMessage } from '../types.js';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const rawDataToString = (rawData: RawData): string => {
  if (typeof rawData === 'string') {
    return rawData;
  }

  if (rawData instanceof ArrayBuffer) {
    return Buffer.from(rawData).toString('utf8');
  }

  if (Array.isArray(rawData)) {
    return Buffer.concat(rawData).toString('utf8');
  }

  return rawData.toString('utf8');
};

const isWSMessage = (value: unknown): value is WSMessage => {
  if (!isRecord(value)) {
    return false;
  }

  return typeof value.type === 'string' && 'data' in value && typeof value.id === 'number';
};

export const parseIncomingMessage = (rawData: RawData): WSMessage | null => {
  try {
    const parsedMessage = JSON.parse(rawDataToString(rawData)) as unknown;

    return isWSMessage(parsedMessage) ? parsedMessage : null;
  } catch {
    return null;
  }
};

export const serializeMessage = (type: string, data: unknown): string =>
  JSON.stringify({
    type,
    data,
    id: 0,
  });

export const send = (ws: WebSocket, type: string, data: unknown): boolean => {
  if (ws.readyState !== WebSocket.OPEN) {
    return false;
  }

  ws.send(serializeMessage(type, data));
  return true;
};

export const broadcast = (sockets: Iterable<WebSocket>, type: string, data: unknown): void => {
  for (const socket of sockets) {
    send(socket, type, data);
  }
};

export const sendError = (ws: WebSocket, message: string): boolean =>
  send(ws, 'error', { message } satisfies ErrorMessageData);
