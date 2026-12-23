import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

import Install from '#installs/models/install'
import type { InstallStats, RecordOpenInput, StatsPeriod } from '#installs/types/install_service'
import User from '#users/models/user'

/** Days are counted where the users are, not in the server's UTC. */
const STATS_TIMEZONE = 'Europe/Paris'

/** Downloads and openings, the only figures the back office has. None is tied to a person. */
export default class InstallService {
  async recordOpen({ installId, platform, appVersion }: RecordOpenInput): Promise<void> {
    const now = new Date()
    // Not through the model: it would draw its own uuid.
    await db
      .table('installs')
      .insert({
        uuid: installId,
        platform,
        app_version: appVersion,
        last_opened_at: now,
        created_at: now,
        updated_at: now,
      })
      .onConflict('uuid')
      .merge(['platform', 'app_version', 'last_opened_at', 'updated_at'])
  }

  async stats(period: StatsPeriod): Promise<InstallStats> {
    const today = DateTime.now().setZone(STATS_TIMEZONE).startOf('day')
    const start = today.minus({ days: Number(period) - 1 })

    const count = async (query: { count: Function }) => {
      const [row] = await query.count('* as total')
      return Number(row.$extras.total)
    }
    const openedSince = (since: DateTime) =>
      count(Install.query().where('last_opened_at', '>=', since.toJSDate()))

    const [
      downloads,
      newDownloads,
      activeToday,
      active7,
      active30,
      accounts,
      newAccounts,
      downloadsPerDay,
      accountsPerDay,
      platforms,
      versions,
      latest,
    ] = await Promise.all([
      count(Install.query()),
      count(Install.query().where('created_at', '>=', start.toJSDate())),
      openedSince(today),
      openedSince(today.minus({ days: 6 })),
      openedSince(today.minus({ days: 29 })),
      count(User.query()),
      count(User.query().where('created_at', '>=', start.toJSDate())),
      this.perDay('installs', start),
      this.perDay('users', start),
      this.breakdown('platform'),
      this.breakdown('app_version'),
      Install.query().orderBy('created_at', 'desc').limit(20),
    ])

    return {
      period,
      overview: { downloads, newDownloads, activeToday, active7, active30, accounts, newAccounts },
      days: Array.from({ length: Number(period) }, (_, index) => {
        const day = start.plus({ days: index }).toISODate()!
        return {
          day,
          downloads: downloadsPerDay.get(day) ?? 0,
          accounts: accountsPerDay.get(day) ?? 0,
        }
      }),
      platforms,
      versions,
      latest: latest.map((install) => ({
        id: install.uuid,
        platform: install.platform,
        appVersion: install.appVersion,
        createdAt: install.createdAt.toISO()!,
        lastOpenedAt: install.lastOpenedAt.toISO()!,
      })),
    }
  }

  private async perDay(table: 'installs' | 'users', start: DateTime) {
    const { rows } = await db.rawQuery<{ rows: { day: string; total: string }[] }>(
      `select to_char(created_at at time zone ?, 'YYYY-MM-DD') as day, count(*) as total
       from ${table} where created_at >= ? group by 1`,
      [STATS_TIMEZONE, start.toJSDate()]
    )
    return new Map(rows.map((row) => [row.day, Number(row.total)]))
  }

  private async breakdown(column: 'platform' | 'app_version') {
    const rows = await db
      .from('installs')
      .select(`${column} as label`)
      .count('* as total')
      .groupBy(column)
      .orderBy('total', 'desc')
      .limit(8)
    return rows.map((row) => ({ label: String(row.label), count: Number(row.total) }))
  }
}
