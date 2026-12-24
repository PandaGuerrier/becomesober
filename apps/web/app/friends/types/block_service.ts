import type User from '#users/models/user'

export interface BlockInput {
  user: User
  targetUuid: string
  report: boolean
}
