import { inject } from '@adonisjs/core'

import FriendshipService from '#friends/services/friendship_service'
import FriendTransformer from '#friends/transformers/friend_transformer'
import type { FriendsPageData } from '#friends/types/friends_page'
import User from '#users/models/user'

/** The "Amis" screen of the app. */
@inject()
export default class FriendsPageService {
  constructor(protected friendships: FriendshipService) {}

  async forUser(user: User): Promise<FriendsPageData> {
    const overview = await this.friendships.overview(user)
    await User.preComputeUrls(
      [...overview.friends, ...overview.incoming, ...overview.outgoing].map((f) => f.user)
    )

    const person = (f: { friendshipUuid: string; user: User }) => ({
      friendshipId: f.friendshipUuid,
      ...new FriendTransformer(f.user).toObject(),
    })

    return {
      friends: overview.friends.map((f) => ({
        ...person(f),
        soberSince: f.user.soberSince?.toISO() ?? null,
      })),
      incoming: overview.incoming.map(person),
      outgoing: overview.outgoing.map(person),
    }
  }
}
