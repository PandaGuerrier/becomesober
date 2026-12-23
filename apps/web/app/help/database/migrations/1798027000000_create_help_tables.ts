import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    // Someone fighting a craving writes to the team. No account and no name: the phone holds a
    // random token, and only its hash is kept here.
    this.schema.createTable('help_conversations', (table) => {
      table.uuid('uuid').primary()
      table.string('token_hash', 64).notNullable().unique()
      table.string('push_token').nullable()
      table.string('last_author', 16).notNullable()
      table.timestamp('last_message_at').notNullable()
      table.timestamp('person_seen_at').nullable()
      table.timestamp('helper_seen_at').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['last_message_at'])
    })

    this.schema.createTable('help_messages', (table) => {
      table.uuid('uuid').primary()
      table
        .uuid('conversation_uuid')
        .notNullable()
        .references('uuid')
        .inTable('help_conversations')
        .onDelete('CASCADE')
      table.string('author', 16).notNullable()
      table.string('kind', 16).notNullable()
      // Encrypted.
      table.text('body').nullable()
      // When the person accepted what a "reset" message offers.
      table.timestamp('done_at').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['conversation_uuid', 'created_at'])
    })
  }

  async down() {
    this.schema.dropTable('help_messages')
    this.schema.dropTable('help_conversations')
  }
}
