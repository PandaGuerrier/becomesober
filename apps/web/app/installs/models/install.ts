import { column } from '@adonisjs/lucid/orm'
import type { DateTime } from 'luxon'

import BaseModel from '#common/models/base_model'

export default class Install extends BaseModel {
  @column()
  declare platform: 'ios' | 'android'

  @column()
  declare appVersion: string

  @column.dateTime()
  declare lastOpenedAt: DateTime
}
