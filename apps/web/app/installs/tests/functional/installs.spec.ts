import { randomUUID } from 'node:crypto'
import testUtils from '@adonisjs/core/services/test_utils'
import { test } from '@japa/runner'

import Install from '#installs/models/install'
import { UserFactory } from '#users/database/factories/user'
import { assertForbiddenRedirect } from '#tests/helpers/http'
import { ensureBaseRoles, withRole, ROLES } from '#tests/helpers/rbac'

test.group('Installs', (group) => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())
  group.each.setup(() => ensureBaseRoles())

  test('opening the app twice counts one download, on its latest version', async ({
    client,
    assert,
  }) => {
    const installId = randomUUID()
    for (const appVersion of ['1.0.0', '1.1.0']) {
      const response = await client
        .post('/api/v1/installs')
        .json({ installId, platform: 'ios', appVersion })
      response.assertStatus(204)
    }

    const rows = await Install.query().where('uuid', installId)
    assert.lengthOf(rows, 1)
    assert.equal(rows[0].appVersion, '1.1.0')
  })

  test('refuses an unknown platform', async ({ client }) => {
    const response = await client
      .post('/api/v1/installs')
      .accept('json')
      .json({ installId: randomUUID(), platform: 'toaster', appVersion: '1.0.0' })
    response.assertStatus(422)
  })

  test('GET /stats is for the back office only', async ({ client }) => {
    const member = await UserFactory.create()
    await withRole(member, ROLES.USER)
    const refused = await client.get('/stats').loginAs(member).redirects(0)
    assertForbiddenRedirect(refused)

    const admin = await UserFactory.create()
    await withRole(admin, ROLES.ADMIN)
    const response = await client.get('/stats').loginAs(admin).withInertia()
    response.assertStatus(200)
    response.assertInertiaComponent('installs/stats')
  })

  test('GET /stats counts downloads and says nothing of sobriety', async ({ client, assert }) => {
    const before = await Install.query().count('* as total')
    await client
      .post('/api/v1/installs')
      .json({ installId: randomUUID(), platform: 'android', appVersion: '1.0.0' })
    const admin = await UserFactory.create()
    await withRole(admin, ROLES.ADMIN)

    const response = await client.get('/stats?period=7').loginAs(admin).withInertia()
    const { stats } = response.body().props
    assert.equal(stats.overview.downloads, Number(before[0].$extras.total) + 1)
    assert.lengthOf(stats.days, 7)
    assert.isAtLeast(stats.days.at(-1).downloads, 1)
    assert.notInclude(JSON.stringify(response.body().props), 'soberSince')
  })
})
