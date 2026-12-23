import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'

import InstallService from '#installs/services/install_service'
import { recordOpenValidator } from '#installs/validators/installs'

@inject()
export default class InstallsController {
  constructor(protected installs: InstallService) {}

  // Called at launch, signed in or not. Never ties the install to an account.
  async store({ request, response }: HttpContext) {
    await this.installs.recordOpen(await request.validateUsing(recordOpenValidator))

    return response.noContent()
  }
}
