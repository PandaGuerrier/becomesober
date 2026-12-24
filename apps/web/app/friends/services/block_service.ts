import emitter from '@adonisjs/core/services/emitter'
import db from '@adonisjs/lucid/services/db'

import Friendship from '#friends/models/friendship'
import UserBlock from '#friends/models/user_block'
import { displayName } from '#friends/services/friendship_service'
import type { BlockInput } from '#friends/types/block_service'
import User from '#users/models/user'

function betweenPair(a: string, b: string) {
  return Friendship.query().where((query) =>
    query
      .where((q) => q.where('requester_uuid', a).where('addressee_uuid', b))
      .orWhere((q) => q.where('requester_uuid', b).where('addressee_uuid', a))
  )
}

export default class BlockService {
  /**
   * Ends the friendship or the request and stops any new one, both ways. Only someone already in
   * the person's list can be blocked. With `report`, the team is told so it can act on the account.
   */
  async block({ user, targetUuid, report }: BlockInput): Promise<void> {
    await betweenPair(user.uuid, targetUuid).firstOrFail()
    const target = await User.findOrFail(targetUuid)

    await db.transaction(async (trx) => {
      await UserBlock.firstOrCreate(
        { blockerUuid: user.uuid, blockedUuid: target.uuid },
        {},
        { client: trx }
      )
      await betweenPair(user.uuid, target.uuid).useTransaction(trx).delete()
    })

    if (report) {
      emitter.emit('friends:user_reported', {
        reporterName: displayName(user),
        reportedName: displayName(target),
        reportedUuid: target.uuid,
      })
    }
  }

  async unblock(user: User, targetUuid: string): Promise<void> {
    await UserBlock.query()
      .where('blocker_uuid', user.uuid)
      .where('blocked_uuid', targetUuid)
      .delete()
  }

  async blockedBy(user: User): Promise<User[]> {
    const rows = await UserBlock.query()
      .where('blocker_uuid', user.uuid)
      .preload('blocked')
      .orderBy('created_at', 'desc')
    return rows.map((row) => row.blocked)
  }
}
