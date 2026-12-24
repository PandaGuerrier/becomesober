import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    // Neither side can ask the other again while the row exists.
    this.schema.createTable('user_blocks', (table) => {
      table.uuid('uuid').primary()
      table
        .uuid('blocker_uuid')
        .notNullable()
        .references('uuid')
        .inTable('users')
        .onDelete('CASCADE')
      table
        .uuid('blocked_uuid')
        .notNullable()
        .references('uuid')
        .inTable('users')
        .onDelete('CASCADE')
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['blocker_uuid', 'blocked_uuid'])
      table.index(['blocked_uuid'])
    })
  }

  async down() {
    this.schema.dropTable('user_blocks')
  }
}
