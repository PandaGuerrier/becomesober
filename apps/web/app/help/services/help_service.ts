import { createHash, randomBytes } from 'node:crypto'

import emitter from '@adonisjs/core/services/emitter'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

import type { HelpAuthor } from '#help/enums/help_message'
import HelpConversation from '#help/models/help_conversation'
import HelpMessage from '#help/models/help_message'
import type {
  HelpConversationSummary,
  HelperMessageInput,
  HelpMessageView,
} from '#help/types/help_service'

/** Said in the privacy policy. */
const KEPT_DAYS = 90

const hash = (token: string) => createHash('sha256').update(token).digest('hex')

/** The chat between someone fighting a craving, who stays anonymous, and the team. */
export default class HelpService {
  /** The person writes first. The token is only ever given here, to their phone. */
  async open(body: string): Promise<{ token: string; conversation: HelpConversation }> {
    await this.forgetOld()
    const token = randomBytes(32).toString('base64url')
    const conversation = await db.transaction(async (trx) => {
      const created = await HelpConversation.create(
        { tokenHash: hash(token), lastAuthor: 'person', lastMessageAt: DateTime.now() },
        { client: trx }
      )
      await HelpMessage.create(
        { conversationUuid: created.uuid, author: 'person', kind: 'text', body },
        { client: trx }
      )
      return created
    })
    emitter.emit('help:person_wrote', { conversationUuid: conversation.uuid })
    return { token, conversation }
  }

  async findByToken(token: string): Promise<HelpConversation | null> {
    return HelpConversation.findBy('token_hash', hash(token))
  }

  async personWrites(conversation: HelpConversation, body: string): Promise<void> {
    await this.append(conversation, 'person', { kind: 'text', body })
    emitter.emit('help:person_wrote', { conversationUuid: conversation.uuid })
  }

  async helperWrites(
    conversation: HelpConversation,
    { kind, body, resource }: HelperMessageInput
  ): Promise<void> {
    const content = { text: body, resource, reset: null }[kind] ?? null
    await this.append(conversation, 'helper', { kind, body: content })
    emitter.emit('help:helper_wrote', {
      conversationUuid: conversation.uuid,
      pushToken: conversation.pushToken,
    })
  }

  /** The person restarted a timer from a "reset" message. The timer itself is on their phone. */
  async markDone(conversation: HelpConversation, messageId: string): Promise<void> {
    await HelpMessage.query()
      .where('uuid', messageId)
      .where('conversation_uuid', conversation.uuid)
      .where('kind', 'reset')
      .whereNull('done_at')
      .update({ done_at: new Date() })
  }

  /** Everything said so far, which `reader` has now seen. */
  async read(conversation: HelpConversation, reader: HelpAuthor): Promise<HelpMessageView[]> {
    const messages = await HelpMessage.query()
      .where('conversation_uuid', conversation.uuid)
      .orderBy('created_at')
      .orderBy('uuid')

    if (conversation.unreadBy(reader)) {
      // The last one actually read, not now: another may have arrived in between.
      const seenAt = messages.at(-1)?.createdAt ?? DateTime.now()
      if (reader === 'person') conversation.personSeenAt = seenAt
      else conversation.helperSeenAt = seenAt
      await conversation.save()
    }

    return messages.map((message) => ({
      id: message.uuid,
      author: message.author,
      kind: message.kind,
      body: message.body,
      doneAt: message.doneAt?.toISO() ?? null,
      createdAt: message.createdAt.toISO()!,
    }))
  }

  async inbox(): Promise<HelpConversationSummary[]> {
    await this.forgetOld()
    const conversations = await HelpConversation.query()
      .orderBy('last_message_at', 'desc')
      .limit(100)
      .preload('messages', (query) =>
        query.where('author', 'person').orderBy('created_at', 'desc').groupLimit(1)
      )
    return conversations.map((conversation) => ({
      id: conversation.uuid,
      unread: conversation.unreadBy('helper'),
      lastMessageAt: conversation.lastMessageAt.toISO()!,
      lastAuthor: conversation.lastAuthor,
      preview: conversation.messages[0]?.body ?? null,
    }))
  }

  async unreadCount(): Promise<number> {
    const [row] = await HelpConversation.query()
      .where('last_author', 'person')
      .where((query) =>
        query.whereNull('helper_seen_at').orWhereColumn('helper_seen_at', '<', 'last_message_at')
      )
      .count('* as total')
    return Number(row.$extras.total)
  }

  private async append(
    conversation: HelpConversation,
    author: HelpAuthor,
    message: { kind: HelpMessage['kind']; body: string | null }
  ): Promise<void> {
    await db.transaction(async (trx) => {
      const now = DateTime.now()
      await HelpMessage.create(
        { conversationUuid: conversation.uuid, author, ...message, createdAt: now },
        { client: trx }
      )
      conversation.useTransaction(trx)
      conversation.lastAuthor = author
      conversation.lastMessageAt = now
      await conversation.save()
    })
  }

  private async forgetOld(): Promise<void> {
    await HelpConversation.query()
      .where('last_message_at', '<', DateTime.now().minus({ days: KEPT_DAYS }).toJSDate())
      .delete()
  }
}
