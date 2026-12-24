import router from '@adonisjs/core/services/router'

import { controllers } from '#generated/controllers'
import { middleware } from '#start/kernel'

const { api } = controllers.friends

router
  .group(() => {
    router.put('/sobriety', [api.Sobriety, 'update']).as('sobriety.update')
    router.get('/friends', [api.Friends, 'index']).as('friends.index')
    router.post('/friends', [api.Friends, 'store']).as('friends.store')
    router
      .post('/friends/:id/accept', [api.Friends, 'accept'])
      .where('id', router.matchers.uuid())
      .as('friends.accept')
    // Here :id is the friend's account, not the friendship.
    router
      .post('/friends/:id/support', [api.Sobriety, 'support'])
      .where('id', router.matchers.uuid())
      .as('friends.support')
    router
      .delete('/friends/:id', [api.Friends, 'destroy'])
      .where('id', router.matchers.uuid())
      .as('friends.destroy')
    // Here too, :id is the other person's account.
    router
      .post('/friends/:id/block', [api.Blocks, 'store'])
      .where('id', router.matchers.uuid())
      .as('blocks.store')
    router.get('/blocks', [api.Blocks, 'index']).as('blocks.index')
    router
      .delete('/blocks/:id', [api.Blocks, 'destroy'])
      .where('id', router.matchers.uuid())
      .as('blocks.destroy')
  })
  .prefix('/api/v1')
  .as('api')
  .use(middleware.auth({ guards: ['api'] }))
