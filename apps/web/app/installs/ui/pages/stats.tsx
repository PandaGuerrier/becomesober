import { router } from '@inertiajs/react'

import { Button } from '@workspace/ui/components/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@workspace/ui/components/card'
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@workspace/ui/components/chart'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from '@workspace/ui/components/recharts'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@workspace/ui/components/table'

import AdminLayout from '#common/ui/components/admin_layout'
import Heading from '#common/ui/components/heading'
import { Main } from '#common/ui/components/main'

import type { InertiaProps } from '#core/ui/types'
import type { InstallStats, StatsPeriod } from '#installs/types/install_service'

type PageProps = InertiaProps<{ stats: InstallStats }>

const PERIODS: { value: StatsPeriod; label: string }[] = [
  { value: '7', label: '7 jours' },
  { value: '30', label: '30 jours' },
  { value: '90', label: '90 jours' },
]

const CHART: ChartConfig = { downloads: { label: 'Téléchargements', color: '#8B5CF6' } }

const fmt = (value: number) => value.toLocaleString('fr-FR')
const shortDay = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
const platformName = (platform: string) => (platform === 'ios' ? 'iOS' : 'Android')

function Figure({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-3xl font-semibold tabular-nums">{fmt(value)}</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">{hint}</CardContent>
    </Card>
  )
}

function Breakdown({ title, rows }: { title: string; rows: { label: string; count: number }[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        {rows.length === 0 && <p className="text-muted-foreground">Rien pour l’instant.</p>}
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between">
            <span>{row.label}</span>
            <span className="font-medium tabular-nums">{fmt(row.count)}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export default function StatsPage({ stats }: PageProps) {
  const { overview, days, period } = stats

  return (
    <AdminLayout breadcrumbs={[{ label: 'Statistiques' }]}>
      <Main>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <Heading
            title="Statistiques"
            description="Téléchargements et utilisation de l’app, de façon anonyme. Rien ici sur ce que vivent les utilisateurs."
          />
          <div className="flex gap-2">
            {PERIODS.map((item) => (
              <Button
                key={item.value}
                size="sm"
                variant={item.value === period ? 'default' : 'outline'}
                onClick={() =>
                  router.get('/stats', { period: item.value }, { preserveScroll: true })
                }
              >
                {item.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Figure
            label="Téléchargements"
            value={overview.downloads}
            hint={`+${fmt(overview.newDownloads)} sur ${period} jours`}
          />
          <Figure
            label="Actifs aujourd’hui"
            value={overview.activeToday}
            hint="Appareils ayant ouvert l’app"
          />
          <Figure
            label="Actifs sur 7 jours"
            value={overview.active7}
            hint={`${fmt(overview.active30)} sur 30 jours`}
          />
          <Figure
            label="Comptes créés"
            value={overview.accounts}
            hint={`+${fmt(overview.newAccounts)} sur ${period} jours`}
          />
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Téléchargements par jour</CardTitle>
            <CardDescription>Compté à la première ouverture de l’app.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={CHART} className="h-64 w-full">
              <BarChart data={days}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="day"
                  tickFormatter={shortDay}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={24}
                />
                <YAxis allowDecimals={false} width={32} tickLine={false} axisLine={false} />
                <ChartTooltip
                  content={<ChartTooltipContent labelFormatter={(day) => shortDay(String(day))} />}
                />
                <Bar dataKey="downloads" fill="var(--color-downloads)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
          <Card>
            <CardHeader>
              <CardTitle>Derniers téléchargements</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Téléchargé</TableHead>
                    <TableHead>Appareil</TableHead>
                    <TableHead>Version</TableHead>
                    <TableHead>Dernière ouverture</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.latest.map((install) => (
                    <TableRow key={install.id}>
                      <TableCell>{dateTime(install.createdAt)}</TableCell>
                      <TableCell>{platformName(install.platform)}</TableCell>
                      <TableCell>{install.appVersion}</TableCell>
                      <TableCell>{dateTime(install.lastOpenedAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {stats.latest.length === 0 && (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Aucun téléchargement pour l’instant.
                </p>
              )}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Breakdown
              title="Appareils"
              rows={stats.platforms.map((row) => ({ ...row, label: platformName(row.label) }))}
            />
            <Breakdown title="Versions" rows={stats.versions} />
          </div>
        </div>
      </Main>
    </AdminLayout>
  )
}
