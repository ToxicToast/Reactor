import type { ListChatMessagesResponse } from '@toxictoast/contracts-grpc';
import type { ChatMessageView } from '../interfaces/index.js';
import { chatMessageView } from './chat-message-view.function.js';

export const chatMessageListView = (
  response: ListChatMessagesResponse,
): { messages: Array<ChatMessageView> } => {
  return { messages: response.messages.map(chatMessageView) };
};
