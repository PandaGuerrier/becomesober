import vine from '@vinejs/vine'
import { DateTime } from 'luxon'

export const shareSobrietyValidator = vine.create({
  since: vine
    .date({ formats: { utc: true } })
    .transform((date) => DateTime.fromJSDate(date))
    .nullable(),
  askSupport: vine.boolean().optional(),
})
