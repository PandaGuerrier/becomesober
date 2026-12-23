export type FriendRef = {
  id: string
  name: string
  username: string | null
  avatarUrl: string | null
}

export type FriendsPageData = {
  /** Only an accepted friend's date is ever given. */
  friends: (FriendRef & { friendshipId: string; soberSince: string | null })[]
  incoming: (FriendRef & { friendshipId: string })[]
  outgoing: (FriendRef & { friendshipId: string })[]
}
