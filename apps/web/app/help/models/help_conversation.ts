import { column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'

import BaseModel from '#common/models/base_model'
import type { HelpAuthor } from '#help/enums/help_message'
import HelpMessage from '#help/models/help_message'

export default class HelpConversation extends BaseModel {
  @column({ serializeAs: null })
  declare tokenHash: string

  @column()
  declare pushToken: string | null

  @column()
  declare lastAuthor: HelpAuthor

  @column.dateTime()
  declare lastMessageAt: DateTime

  @column.dateTime()
  declare personSeenAt: DateTime | null

  @column.dateTime()
  declare helperSeenAt: DateTime | null

  @hasMany(() => HelpMessage, { foreignKey: 'conversationUuid' })
  declare messages: HasMany<typeof HelpMessage>

  unreadBy(reader: HelpAuthor): boolean {
    const seenAt = reader === 'person' ? this.personSeenAt : this.helperSeenAt
    return this.lastAuthor !== reader && (!seenAt || seenAt < this.lastMessageAt)
  }
}
