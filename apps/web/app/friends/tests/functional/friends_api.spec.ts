import emitter from '@adonisjs/core/services/emitter'
import testUtils from '@adonisjs/core/services/test_utils'
import { test } from '@japa/runner'

import User from '#users/models/user'
import { UserFactory } from '#users/database/factories/user'

async function bearer(user: User) {
  const token = await User.accessTokens.create(user)
  return token.value!.release()
}

test.group('API /api/v1 friends (mobile)', (group) => {
  let events: ReturnType<typeof emitter.fake>
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())
  group.each.setup(() => {
    events = emitter.fake()
    return () => emitter.restore()
  })

  test('une demande puis son acceptation rend amis', async ({ client, assert }) => {
    const [ana, bob] = await UserFactory.createMany(2)

    const request = await client
      .post('/api/v1/friends')
      .json({ username: `@${bob.username}` })
      .bearerToken(await bearer(ana))
    request.assertStatus(200)
    assert.equal(request.body().data.status, 'pending')

    const pending = await client.get('/api/v1/friends').bearerToken(await bearer(bob))
    const [incoming] = pending.body().data.incoming
    assert.equal(incoming.id, ana.uuid)

    const accept = await client
      .post(`/api/v1/friends/${incoming.friendshipId}/accept`)
      .bearerToken(await bearer(bob))
    accept.assertStatus(204)
    events.assertEmitted('friends:request_accepted', ({ data }) => data.requesterUuid === ana.uuid)

    const friends = await client.get('/api/v1/friends').bearerToken(await bearer(ana))
    assert.lengthOf(friends.body().data.friends, 1)
    // A friend never sees the other's email.
    assert.notProperty(friends.body().data.friends[0], 'email')
  })

  test('un pseudo inconnu est refusé', async ({ client }) => {
    const ana = await UserFactory.create()

    const response = await client
      .post('/api/v1/friends')
      .json({ username: 'personne' })
      .bearerToken(await bearer(ana))

    response.assertStatus(422)
  })

  async function befriend(client: any, ana: User, bob: User) {
    await client
      .post('/api/v1/friends')
      .json({ username: bob.username })
      .bearerToken(await bearer(ana))
    const pending = await client.get('/api/v1/friends').bearerToken(await bearer(bob))
    await client
      .post(`/api/v1/friends/${pending.body().data.incoming[0].friendshipId}/accept`)
      .bearerToken(await bearer(bob))
  }

  test("seul un ami accepté voit la date d'arrêt", async ({ client, assert }) => {
    const [ana, bob] = await UserFactory.createMany(2)
    const since = '2026-12-01T08:30:00.000Z'
    const saved = await client
      .put('/api/v1/sobriety')
      .json({ since })
      .bearerToken(await bearer(ana))
    saved.assertStatus(204)

    await client
      .post('/api/v1/friends')
      .json({ username: bob.username })
      .bearerToken(await bearer(ana))
    const before = await client.get('/api/v1/friends').bearerToken(await bearer(bob))
    const [incoming] = before.body().data.incoming
    assert.notProperty(incoming, 'soberSince')

    await client
      .post(`/api/v1/friends/${incoming.friendshipId}/accept`)
      .bearerToken(await bearer(bob))
    const after = await client.get('/api/v1/friends').bearerToken(await bearer(bob))
    assert.equal(
      new Date(after.body().data.friends[0].soberSince).toISOString(),
      since,
      'the instant must survive the round trip'
    )
  })

  test('les amis ne sont prévenus que si la personne le demande', async ({ client }) => {
    const [ana, bob] = await UserFactory.createMany(2)
    await befriend(client, ana, bob)
    const since = new Date().toISOString()

    const silent = await client
      .put('/api/v1/sobriety')
      .json({ since })
      .bearerToken(await bearer(ana))
    silent.assertStatus(204)
    events.assertNotEmitted('friends:support_asked')

    const asked = await client
      .put('/api/v1/sobriety')
      .json({ since, askSupport: true })
      .bearerToken(await bearer(ana))
    asked.assertStatus(204)
    events.assertEmitted('friends:support_asked', ({ data }) => data.friendUuids[0] === bob.uuid)
  })

  test("on n'envoie du soutien qu'à ses amis, et pas en rafale", async ({ client }) => {
    const [ana, bob] = await UserFactory.createMany(2)
    const support = async () =>
      client.post(`/api/v1/friends/${bob.uuid}/support`).bearerToken(await bearer(ana))

    const refused = await support()
    refused.assertStatus(422)

    await befriend(client, ana, bob)
    // The refused try counted: two are left out of three.
    const first = await support()
    first.assertStatus(204)
    const second = await support()
    second.assertStatus(204)
    events.assertEmittedCount('friends:support_sent', 2)
    const tooMany = await support()
    tooMany.assertStatus(429)
  })
})
