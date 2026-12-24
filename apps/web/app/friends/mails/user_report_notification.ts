import { BaseMail } from '@adonisjs/mail'

import env from '#start/env'

/** For the team: someone reported an account. */
export default class UserReportNotification extends BaseMail {
  from = env.get('EMAIL_FROM')
  subject = 'BecomeSober : un compte a été signalé'

  constructor(
    private reporterName: string,
    private reportedName: string,
    private reportedUuid: string
  ) {
    super()
  }

  prepare() {
    this.message
      .to(env.get('EMAIL_FROM'))
      .text(
        [
          `${this.reporterName} a signalé et bloqué ${this.reportedName}.`,
          'Regarde son pseudo et sa photo, et supprime le compte si besoin :',
          `${env.get('APP_URL')}/users`,
          `Identifiant du compte signalé : ${this.reportedUuid}`,
        ].join('\n\n')
      )
  }
}
