import router from '@adonisjs/core/services/router'

import { controllers } from '#generated/controllers'
import { middleware } from '#start/kernel'
import { helpOpenThrottle, helpThrottle } from '#start/limiter'

const { api } = controllers.help

router.post('/api/v1/help', [api.Help, 'store']).use(helpOpenThrottle).as('api.help.store')

router
  .group(() => {
    router.get('/', [api.Help, 'show']).as('show')
    router.delete('/', [api.Help, 'destroy']).as('destroy')
    router.get('/unread', [api.Help, 'unread']).as('unread')
    router.post('/messages', [api.Help, 'write']).as('write')
    router
      .post('/messages/:id/done', [api.Help, 'done'])
      .where('id', router.matchers.uuid())
      .as('done')
    router.put('/device', [api.Help, 'registerDevice']).as('device')
  })
  .prefix('/api/v1/help')
  .as('api.help')
  .use(helpThrottle)

router
  .group(() => {
    router.get('/', [api.Helper, 'status']).as('status')
    router.get('/conversations', [api.Helper, 'index']).as('index')
    router
      .get('/conversations/:id', [api.Helper, 'show'])
      .where('id', router.matchers.uuid())
      .as('show')
    router
      .post('/conversations/:id/messages', [api.Helper, 'write'])
      .where('id', router.matchers.uuid())
      .as('write')
    router
      .delete('/conversations/:id', [api.Helper, 'destroy'])
      .where('id', router.matchers.uuid())
      .as('destroy')
  })
  .prefix('/api/v1/helper')
  .as('api.helper')
  .use(middleware.auth({ guards: ['api'] }))
