import vine from '@vinejs/vine'

import { HELP_RESOURCES } from '#help/enums/help_message'

const body = () => vine.string().trim().minLength(1).maxLength(2000)

export const personMessageValidator = vine.create({ body: body() })

export const helperMessageValidator = vine.create({
  kind: vine.enum(['text', 'resource', 'reset'] as const),
  body: body().optional().requiredWhen('kind', '=', 'text'),
  resource: vine.enum(HELP_RESOURCES).optional().requiredWhen('kind', '=', 'resource'),
})

export const helpPushTokenValidator = vine.create({
  token: vine
    .string()
    .trim()
    .regex(/^Expo(nent)?PushToken\[.+\]$/),
})
