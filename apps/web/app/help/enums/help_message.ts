export type HelpAuthor = 'person' | 'helper'

/** `resource`: a helpline, its key in the body. `reset`: offers to restart a timer. */
export type HelpMessageKind = 'text' | 'resource' | 'reset'

/** The numbers themselves are in the app, which draws them. */
export const HELP_RESOURCES = ['tobacco', 'drugs', 'suicide', 'emergency'] as const
