import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'

import BlockService from '#friends/services/block_service'
import FriendTransformer from '#friends/transformers/friend_transformer'
import { blockUserValidator } from '#friends/validators/blocks'
import User from '#users/models/user'

@inject()
export default class BlocksController {
  constructor(protected blocks: BlockService) {}

  async index({ auth }: HttpContext) {
    const blocked = await this.blocks.blockedBy(auth.user!)
    await User.preComputeUrls(blocked)

    return { data: blocked.map((user) => new FriendTransformer(user).toObject()) }
  }

  async store({ auth, params, request, response }: HttpContext) {
    const { report } = await request.validateUsing(blockUserValidator)
    await this.blocks.block({ user: auth.user!, targetUuid: params.id, report: !!report })

    return response.noContent()
  }

  async destroy({ auth, params, response }: HttpContext) {
    await this.blocks.unblock(auth.user!, params.id)

    return response.noContent()
  }
}
