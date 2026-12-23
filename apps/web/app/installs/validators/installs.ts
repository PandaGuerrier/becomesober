import vine from '@vinejs/vine'

export const recordOpenValidator = vine.create({
  installId: vine.string().uuid(),
  platform: vine.enum(['ios', 'android'] as const),
  appVersion: vine.string().trim().maxLength(32),
})
