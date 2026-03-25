import { getUserById } from '../state/index.js';
import { sendError } from '../transport/index.js';
import type { User } from '../types.js';
import { getUserIdBySocket } from '../utils/index.js';

import type { ClientMessageContext } from './types.js';

export const requireAuthenticatedUser = (context: ClientMessageContext): User | null => {
  const userId = getUserIdBySocket(context.store, context.ws);

  if (!userId) {
    sendError(context.ws, 'Authentication required');
    return null;
  }

  const user = getUserById(context.store, userId);

  if (!user) {
    sendError(context.ws, 'Authentication required');
    return null;
  }

  return user;
};
