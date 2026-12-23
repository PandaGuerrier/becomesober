import encryption from '@adonisjs/core/services/encryption'
import { column } from '@adonisjs/lucid/orm'
import type { DateTime } from 'luxon'

import BaseModel from '#common/models/base_model'
import type { HelpAuthor, HelpMessageKind } from '#help/enums/help_message'

export default class HelpMessage extends BaseModel {
  @column()
  declare conversationUuid: string

  @column()
  declare author: HelpAuthor

  @column()
  declare kind: HelpMessageKind

  // What people confide here is about their health: unreadable from the database alone.
  @column({
    prepare: (value: string | null) => (value === null ? null : encryption.encrypt(value)),
    consume: (value: string | null) => (value === null ? null : encryption.decrypt<string>(value)),
  })
  declare body: string | null

  @column.dateTime()
  declare doneAt: DateTime | null
}
