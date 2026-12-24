import { request } from '@/lib/api';
import { RequestTypes } from '@/lib/types/request-types';

export type FriendRef = {
  id: string;
  name: string;
  username?: string | null;
  avatarUrl: string | null;
};

export type Friend = FriendRef & { friendshipId: string; soberSince: string | null };

export type FriendsOverview = {
  friends: Friend[];
  incoming: (FriendRef & { friendshipId: string })[];
  outgoing: (FriendRef & { friendshipId: string })[];
};

export const friendsApi = {
  overview: (token: string) => request<{ data: FriendsOverview }>('/friends', { token }),

  request: (token: string, username: string) =>
    request<{ data: { status: 'pending' | 'accepted' } }>('/friends', {
      method: RequestTypes.POST,
      body: { username },
      token,
    }),

  accept: (token: string, friendshipId: string) =>
    request<void>(`/friends/${friendshipId}/accept`, { method: RequestTypes.POST, token }),

  remove: (token: string, friendshipId: string) =>
    request<void>(`/friends/${friendshipId}`, { method: RequestTypes.DELETE, token }),

  support: (token: string, friendId: string) =>
    request<void>(`/friends/${friendId}/support`, { method: RequestTypes.POST, token }),

  /** Ends the friendship or the request, and stops any new one. `report` also tells the team. */
  block: (token: string, userId: string, report: boolean) =>
    request<void>(`/friends/${userId}/block`, { method: RequestTypes.POST, body: { report }, token }),

  blocked: (token: string) => request<{ data: FriendRef[] }>('/blocks', { token }),

  unblock: (token: string, userId: string) =>
    request<void>(`/blocks/${userId}`, { method: RequestTypes.DELETE, token }),

  /** The only thing about the journey the server ever gets: the date friends may see. */
  shareSobriety: (token: string, input: { since: string | null; askSupport: boolean }) =>
    request<void>('/sobriety', { method: RequestTypes.PUT, body: input, token }),
};
