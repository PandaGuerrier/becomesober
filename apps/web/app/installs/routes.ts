import router from '@adonisjs/core/services/router'

import { controllers } from '#generated/controllers'
import { middleware } from '#start/kernel'
import { trackingThrottle } from '#start/limiter'

const { Stats, api } = controllers.installs

router.get('/stats', [Stats, 'index']).middleware(middleware.auth()).as('stats.index')

router
  .post('/api/v1/installs', [api.Installs, 'store'])
  .use(trackingThrottle)
  .as('api.installs.store')
