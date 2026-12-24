import app from '@adonisjs/core/services/app'
import emitter from '@adonisjs/core/services/emitter'
import mail from '@adonisjs/mail/services/main'

import UserReportNotification from '#friends/mails/user_report_notification'
import PushTokenService from '#users/services/push_token_service'

emitter.on('friends:request_sent', async ({ requesterName, addresseeUuid }) => {
  const push = await app.container.make(PushTokenService)
  await push.notify(addresseeUuid, {
    title: 'BecomeSober',
    body: `${requesterName} veut être ton ami sur BecomeSober`,
    data: { url: 'becomesober://friends' },
  })
})

emitter.on('friends:request_accepted', async ({ accepterName, requesterUuid }) => {
  const push = await app.container.make(PushTokenService)
  await push.notify(requesterUuid, {
    title: 'BecomeSober',
    body: `${accepterName} a accepté ta demande d'ami`,
    data: { url: 'becomesober://friends' },
  })
})

// Lock screens are read by others: never say what the person is quitting, nor that they relapsed.
emitter.on('friends:support_asked', async ({ name, friendUuids }) => {
  const push = await app.container.make(PushTokenService)
  await Promise.all(
    friendUuids.map((uuid) =>
      push.notify(uuid, {
        title: name,
        body: `${name} aurait bien besoin d'un petit mot de ta part 💜`,
        data: { url: 'becomesober://friends' },
      })
    )
  )
})

emitter.on('friends:support_sent', async ({ senderName, recipientUuid }) => {
  const push = await app.container.make(PushTokenService)
  await push.notify(recipientUuid, {
    title: senderName,
    body: `${senderName} pense à toi 💜`,
    data: { url: 'becomesober://friends' },
  })
})

emitter.on('friends:user_reported', async ({ reporterName, reportedName, reportedUuid }) => {
  await mail.send(new UserReportNotification(reporterName, reportedName, reportedUuid))
})
