import { belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

import BaseModel from '#common/models/base_model'
import User from '#users/models/user'

export default class UserBlock extends BaseModel {
  @column()
  declare blockerUuid: string

  @column()
  declare blockedUuid: string

  @belongsTo(() => User, { foreignKey: 'blockedUuid' })
  declare blocked: BelongsTo<typeof User>
}
