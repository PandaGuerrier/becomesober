import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'

import StatsPolicy from '#installs/policies/stats_policy'
import InstallService from '#installs/services/install_service'
import { STATS_PERIODS, type StatsPeriod } from '#installs/types/install_service'

@inject()
export default class StatsController {
  constructor(protected installs: InstallService) {}

  async index({ bouncer, inertia, request }: HttpContext) {
    await bouncer.with(StatsPolicy).authorize('view')

    const asked = String(request.input('period', '30'))
    const period: StatsPeriod = (STATS_PERIODS as readonly string[]).includes(asked)
      ? (asked as StatsPeriod)
      : '30'

    return inertia.render('installs/stats', { stats: await this.installs.stats(period) })
  }
}
