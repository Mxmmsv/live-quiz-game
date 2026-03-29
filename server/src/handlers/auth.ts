import { getUserById } from '@/state';
import { sendError } from '@/transport';
import { getUserIdBySocket } from '@/utils';
import type { User } from '@/types';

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
