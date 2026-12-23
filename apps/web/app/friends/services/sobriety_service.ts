import { inject } from '@adonisjs/core'
import emitter from '@adonisjs/core/services/emitter'

import FriendshipException from '#friends/exceptions/friendship_exception'
import FriendshipService, { displayName } from '#friends/services/friendship_service'
import type { SendSupportInput, ShareSobrietyInput } from '#friends/types/sobriety_service'

/**
 * The little the server knows of someone's journey: the date their friends may see. What they
 * quit, why, their journal and the reasons of a relapse stay on their phone.
 */
@inject()
export default class SobrietyService {
  constructor(protected friendships: FriendshipService) {}

  async share({ user, since, askSupport }: ShareSobrietyInput): Promise<void> {
    user.soberSince = since
    await user.save()

    if (!askSupport) return
    const friendUuids = await this.friendships.friendUuids(user)
    if (friendUuids.length > 0) {
      emitter.emit('friends:support_asked', { name: displayName(user), friendUuids })
    }
  }

  async support({ sender, recipientUuid }: SendSupportInput): Promise<void> {
    if (!(await this.friendships.areFriends(sender.uuid, recipientUuid))) {
      throw new FriendshipException('friends.errors.not_friends')
    }
    emitter.emit('friends:support_sent', { senderName: displayName(sender), recipientUuid })
  }
}
