import app from '@adonisjs/core/services/app'
import emitter from '@adonisjs/core/services/emitter'

import HelpConversation from '#help/models/help_conversation'
import { PERMISSIONS } from '#users/enums/permission'
import User from '#users/models/user'
import PushTokenService from '#users/services/push_token_service'

// What was written never shows in a notification: lock screens are read by others.
emitter.on('help:person_wrote', async ({ conversationUuid }) => {
  const push = await app.container.make(PushTokenService)
  const users = await User.query()
    .whereHas('roles', () => {})
    .preload('roles')
  for (const user of users) {
    if (!(await user.hasPermission(PERMISSIONS.helpAnswer))) continue
    await push.notify(user.uuid, {
      title: 'BecomeSober',
      body: "Quelqu'un a envoyé un message",
      data: { url: `becomesober://inbox/${conversationUuid}` },
    })
  }
})

emitter.on('help:helper_wrote', async ({ conversationUuid, pushToken }) => {
  if (!pushToken) return
  const push = await app.container.make(PushTokenService)
  const gone = await push.notifyDevice(pushToken, {
    title: 'BecomeSober',
    body: "L'équipe a envoyé un message",
    data: { url: 'becomesober://talk' },
  })
  if (gone) {
    await HelpConversation.query()
      .where('uuid', conversationUuid)
      .where('push_token', pushToken)
      .update({ push_token: null })
  }
})
