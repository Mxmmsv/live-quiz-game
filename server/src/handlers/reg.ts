import { randomUUID } from 'node:crypto';

import { getUserById } from '../state/index.js';
import { send } from '../transport/index.js';
import type { RegData, RegResponseData, User } from '../types.js';
import { bindSocketToUser, clearSocketUser, getUserIdBySocket } from '../utils/index.js';

import type { ClientMessageContext } from './types.js';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const parseRegData = (value: unknown): RegData | null => {
  if (!isRecord(value) || typeof value.name !== 'string' || typeof value.password !== 'string') {
    return null;
  }

  const name = value.name.trim();
  const password = value.password.trim();

  if (!name || !password) {
    return null;
  }

  return {
    name,
    password,
  };
};

const sendRegResponse = (ws: ClientMessageContext['ws'], data: RegResponseData): void => {
  send(ws, 'reg', data);
};

const sendRegFailure = (
  ws: ClientMessageContext['ws'],
  name: string,
  errorText: string,
  index = '',
): void => {
  sendRegResponse(ws, {
    error: true,
    errorText,
    index,
    name,
  });
};

const clearCurrentSocketOwner = (context: ClientMessageContext, nextUserId: string): void => {
  const currentUserId = getUserIdBySocket(context.store, context.ws);

  if (!currentUserId || currentUserId === nextUserId) {
    return;
  }

  const currentUser = getUserById(context.store, currentUserId);

  if (currentUser?.ws === context.ws) {
    currentUser.ws = undefined;
  }
};

const attachSocketToUser = (context: ClientMessageContext, user: User): void => {
  clearCurrentSocketOwner(context, user.index);

  if (user.ws && user.ws !== context.ws) {
    clearSocketUser(context.store, user.ws);
  }

  user.ws = context.ws;
  bindSocketToUser(context.store, context.ws, user.index);
};

export const handleRegMessage = (context: ClientMessageContext): void => {
  const regData = parseRegData(context.message.data);

  if (!regData) {
    sendRegFailure(context.ws, '', 'Name and password are required');
    return;
  }

  const existingUser = context.store.usersByName.get(regData.name);

  if (existingUser) {
    if (existingUser.password !== regData.password) {
      sendRegFailure(context.ws, regData.name, 'Invalid password', existingUser.index);
      return;
    }

    attachSocketToUser(context, existingUser);
    sendRegResponse(context.ws, {
      error: false,
      errorText: '',
      index: existingUser.index,
      name: existingUser.name,
    });
    return;
  }

  const user: User = {
    index: randomUUID(),
    name: regData.name,
    password: regData.password,
    ws: context.ws,
  };

  context.store.usersByName.set(user.name, user);
  attachSocketToUser(context, user);
  sendRegResponse(context.ws, {
    error: false,
    errorText: '',
    index: user.index,
    name: user.name,
  });
};
