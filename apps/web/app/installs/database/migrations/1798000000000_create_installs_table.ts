import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'installs'

  async up() {
    // One row per installed app, under a random id the app draws at its first launch. On purpose
    // nothing links it to an account, nor says anything of what the person is quitting.
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('uuid').primary()
      table.string('platform', 16).notNullable()
      table.string('app_version', 32).notNullable()
      table.timestamp('last_opened_at').notNullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['created_at'])
      table.index(['last_opened_at'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
