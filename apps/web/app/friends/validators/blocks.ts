import vine from '@vinejs/vine'

export const blockUserValidator = vine.create({
  report: vine.boolean().optional(),
})
