import type { HELP_RESOURCES, HelpAuthor, HelpMessageKind } from '#help/enums/help_message'

export type HelperMessageInput = {
  kind: HelpMessageKind
  /** With `text`. */
  body?: string
  /** With `resource`. */
  resource?: (typeof HELP_RESOURCES)[number]
}

export type HelpMessageView = {
  id: string
  author: HelpAuthor
  kind: HelpMessageKind
  body: string | null
  doneAt: string | null
  createdAt: string
}

export type HelpConversationSummary = {
  id: string
  unread: boolean
  lastMessageAt: string
  lastAuthor: HelpAuthor
  /** The last thing the person wrote. */
  preview: string | null
}
