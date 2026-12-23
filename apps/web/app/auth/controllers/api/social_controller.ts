import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'

import { accessTokenResponse } from '#auth/controllers/api/magic_link_controller'
import AuthService from '#auth/services/auth_service'
import { appleSignInValidator } from '#auth/validators/auth'

@inject()
export default class SocialController {
  constructor(protected authService: AuthService) {}

  async apple({ i18n, request, response }: HttpContext) {
    const payload = await request.validateUsing(appleSignInValidator)
    const user = await this.authService.authenticateWithApple(payload)

    if (!user) {
      return response.unauthorized({ message: i18n.t('auth.social.error.apple') })
    }

    return accessTokenResponse(user, request)
  }
}
