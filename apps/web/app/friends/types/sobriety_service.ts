import type { DateTime } from 'luxon'

import type User from '#users/models/user'

export interface ShareSobrietyInput {
  user: User
  since: DateTime | null
  /** Tell friends this person would welcome a word. Always their choice, never automatic. */
  askSupport: boolean
}

export interface SendSupportInput {
  sender: User
  recipientUuid: string
}
