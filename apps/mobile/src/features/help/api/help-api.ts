import { request } from '@/lib/api';
import { RequestTypes } from '@/lib/types/request-types';

export type HelpAuthor = 'person' | 'helper';
export type HelpResource = 'tobacco' | 'drugs' | 'suicide' | 'emergency';

export type HelpMessage = {
  id: string;
  author: HelpAuthor;
  /** `resource`: a helpline, its key in the body. `reset`: offers to restart a timer. */
  kind: 'text' | 'resource' | 'reset';
  body: string | null;
  doneAt: string | null;
  createdAt: string;
};

export type HelpConversation = {
  id: string;
  unread: boolean;
  lastMessageAt: string;
  lastAuthor: HelpAuthor;
  preview: string | null;
};

type Messages = { data: { messages: HelpMessage[] } };

const as = (token: string) => ({ 'X-Help-Token': token });

/** The person's side: no account, a token drawn by the server and kept on the phone. */
export const helpApi = {
  open: (body: string) =>
    request<{ data: { token: string; messages: HelpMessage[] } }>('/help', {
      method: RequestTypes.POST,
      body: { body },
    }),

  messages: async (token: string) => (await request<Messages>('/help', { headers: as(token) })).data.messages,

  unread: async (token: string) =>
    (await request<{ data: { unread: boolean } }>('/help/unread', { headers: as(token) })).data.unread,

  send: async (token: string, body: string) =>
    (await request<Messages>('/help/messages', { method: RequestTypes.POST, body: { body }, headers: as(token) })).data
      .messages,

  registerDevice: (token: string, pushToken: string) =>
    request<void>('/help/device', { method: RequestTypes.PUT, body: { token: pushToken }, headers: as(token) }),

  markDone: (token: string, messageId: string) =>
    request<void>(`/help/messages/${messageId}/done`, { method: RequestTypes.POST, headers: as(token) }),

  remove: (token: string) => request<void>('/help', { method: RequestTypes.DELETE, headers: as(token) }),
};

type HelperInput = { kind: 'text'; body: string } | { kind: 'resource'; resource: HelpResource } | { kind: 'reset' };

/** The team's side: signed in, with the right to answer. */
export const helperApi = {
  status: async (token: string) =>
    (await request<{ data: { helper: boolean; unread: number } }>('/helper', { token })).data,

  conversations: async (token: string) =>
    (await request<{ data: { conversations: HelpConversation[] } }>('/helper/conversations', { token })).data
      .conversations,

  messages: async (token: string, id: string) =>
    (await request<Messages>(`/helper/conversations/${id}`, { token })).data.messages,

  send: async (token: string, id: string, input: HelperInput) =>
    (
      await request<Messages>(`/helper/conversations/${id}/messages`, {
        method: RequestTypes.POST,
        body: input,
        token,
      })
    ).data.messages,

  remove: (token: string, id: string) =>
    request<void>(`/helper/conversations/${id}`, { method: RequestTypes.DELETE, token }),
};
