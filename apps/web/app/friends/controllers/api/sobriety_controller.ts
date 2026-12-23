import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import type { Limiter } from '@adonisjs/limiter'
import limiter from '@adonisjs/limiter/services/main'

import FriendshipException from '#friends/exceptions/friendship_exception'
import SobrietyService from '#friends/services/sobriety_service'
import { shareSobrietyValidator } from '#friends/validators/sobriety'

@inject()
export default class SobrietyController {
  private askLimiter: Limiter
  private supportLimiter: Limiter

  constructor(protected sobriety: SobrietyService) {
    this.askLimiter = limiter.use({ requests: 5, duration: '1 day' })
    this.supportLimiter = limiter.use({ requests: 3, duration: '1 hour' })
  }

  async update({ auth, request, response }: HttpContext) {
    const { since, askSupport } = await request.validateUsing(shareSobrietyValidator)
    const user = auth.user!

    // Past the limit the date is still saved: only the pushes to friends are held back.
    const allowed =
      !!askSupport && !!(await this.askLimiter.attempt(`ask_support_${user.uuid}`, () => true))
    await this.sobriety.share({ user, since, askSupport: allowed })

    return response.noContent()
  }

  async support({ auth, i18n, params, response }: HttpContext) {
    const sender = auth.user!
    try {
      const sent = await this.supportLimiter.attempt(
        `support_${sender.uuid}_${params.id}`,
        async () => {
          await this.sobriety.support({ sender, recipientUuid: params.id })
          return true
        }
      )
      if (!sent) {
        return response.tooManyRequests({ message: i18n.t('friends.errors.support_limit') })
      }
      return response.noContent()
    } catch (error) {
      if (!(error instanceof FriendshipException)) throw error
      return response.unprocessableEntity({ message: i18n.t(error.message) })
    }
  }
}
