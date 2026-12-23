export const STATS_PERIODS = ['7', '30', '90'] as const
export type StatsPeriod = (typeof STATS_PERIODS)[number]

export interface RecordOpenInput {
  installId: string
  platform: 'ios' | 'android'
  appVersion: string
}

export type InstallStats = {
  period: StatsPeriod
  overview: {
    downloads: number
    newDownloads: number
    activeToday: number
    active7: number
    active30: number
    accounts: number
    newAccounts: number
  }
  days: { day: string; downloads: number; accounts: number }[]
  platforms: { label: string; count: number }[]
  versions: { label: string; count: number }[]
  latest: {
    id: string
    platform: string
    appVersion: string
    createdAt: string
    lastOpenedAt: string
  }[]
}
