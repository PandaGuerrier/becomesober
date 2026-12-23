import db from '@adonisjs/lucid/services/db'
import emitter from '@adonisjs/core/services/emitter'
import testUtils from '@adonisjs/core/services/test_utils'
import type { ApiClient } from '@japa/api-client'
import { test } from '@japa/runner'
import { DateTime } from 'luxon'

import HelpConversation from '#help/models/help_conversation'
import { ensureBaseRoles, ROLES, withRole } from '#tests/helpers/rbac'
import { UserFactory } from '#users/database/factories/user'
import User from '#users/models/user'

async function bearer(role: 'admin' | 'user') {
  const user = await UserFactory.create()
  await withRole(user, role === 'admin' ? ROLES.ADMIN : ROLES.USER)
  const token = await User.accessTokens.create(user)
  return token.value!.release()
}

async function ask(client: ApiClient, body = "J'ai une grosse envie, là.") {
  const response = await client.post('/api/v1/help').json({ body })
  response.assertStatus(201)
  const { uuid } = await HelpConversation.query().orderBy('created_at', 'desc').firstOrFail()
  return { token: response.body().data.token as string, id: uuid }
}

test.group('API /api/v1 help', (group) => {
  let events: ReturnType<typeof emitter.fake>
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())
  group.each.setup(() => ensureBaseRoles())
  group.each.setup(() => {
    events = emitter.fake()
    return () => emitter.restore()
  })

  test('la personne écrit sans compte, un admin répond', async ({ client, assert }) => {
    const { token, id } = await ask(client)
    events.assertEmitted('help:person_wrote')
    const admin = await bearer('admin')

    const status = await client.get('/api/v1/helper').bearerToken(admin)
    assert.deepEqual(status.body().data, { helper: true, unread: 1 })

    const inbox = await client.get('/api/v1/helper/conversations').bearerToken(admin)
    const [first] = inbox.body().data.conversations
    assert.equal(first.id, id)
    assert.equal(first.preview, "J'ai une grosse envie, là.")

    const answer = await client
      .post(`/api/v1/helper/conversations/${id}/messages`)
      .json({ kind: 'text', body: 'Je suis là.' })
      .bearerToken(admin)
    answer.assertStatus(200)
    events.assertEmitted('help:helper_wrote')

    const waiting = await client.get('/api/v1/help/unread').header('x-help-token', token)
    assert.isTrue(waiting.body().data.unread)
    const read = await client.get('/api/v1/help').header('x-help-token', token)
    assert.deepEqual(
      read.body().data.messages.map((message: any) => [message.author, message.body]),
      [
        ['person', "J'ai une grosse envie, là."],
        ['helper', 'Je suis là.'],
      ]
    )
    const seen = await client.get('/api/v1/help/unread').header('x-help-token', token)
    assert.isFalse(seen.body().data.unread)
    const after = await client.get('/api/v1/helper').bearerToken(admin)
    assert.equal(after.body().data.unread, 0)
  })

  test('les messages sont chiffrés en base', async ({ client, assert }) => {
    const { id } = await ask(client, 'secret')
    const row = await db.from('help_messages').where('conversation_uuid', id).firstOrFail()
    assert.notInclude(row.body, 'secret')
  })

  test('sans le bon jeton ou sans la permission, rien', async ({ client, assert }) => {
    const { id } = await ask(client)
    const guess = await client.get('/api/v1/help').header('x-help-token', 'autre')
    guess.assertStatus(404)
    const none = await client.get('/api/v1/help')
    none.assertStatus(404)

    const member = await bearer('user')
    const status = await client.get('/api/v1/helper').bearerToken(member)
    assert.deepEqual(status.body().data, { helper: false, unread: 0 })
    for (const response of [
      await client.get('/api/v1/helper/conversations').bearerToken(member).accept('json'),
      await client.get(`/api/v1/helper/conversations/${id}`).bearerToken(member).accept('json'),
      await client
        .post(`/api/v1/helper/conversations/${id}/messages`)
        .json({ kind: 'reset' })
        .bearerToken(member)
        .accept('json'),
      await client.delete(`/api/v1/helper/conversations/${id}`).bearerToken(member).accept('json'),
    ]) {
      response.assertStatus(403)
    }
  })

  test('la réinitialisation est proposée, la personne la confirme', async ({ client, assert }) => {
    const { token, id } = await ask(client)
    const admin = await bearer('admin')
    const url = `/api/v1/helper/conversations/${id}/messages`
    const offered = await client.post(url).json({ kind: 'reset' }).bearerToken(admin)
    const reset = offered.body().data.messages.at(-1)
    assert.equal(reset.kind, 'reset')
    assert.isNull(reset.doneAt)

    const done = await client
      .post(`/api/v1/help/messages/${reset.id}/done`)
      .header('x-help-token', token)
    done.assertStatus(204)
    const read = await client.get(`/api/v1/helper/conversations/${id}`).bearerToken(admin)
    assert.isNotNull(read.body().data.messages.at(-1).doneAt)
  })

  test("seuls les numéros d'aide connus partent", async ({ client, assert }) => {
    const { id } = await ask(client)
    const admin = await bearer('admin')
    const url = `/api/v1/helper/conversations/${id}/messages`
    const sent = await client
      .post(url)
      .json({ kind: 'resource', resource: 'tobacco' })
      .bearerToken(admin)
    assert.equal(sent.body().data.messages.at(-1).body, 'tobacco')
    const unknown = await client
      .post(url)
      .json({ kind: 'resource', resource: 'pizza' })
      .bearerToken(admin)
      .accept('json')
    unknown.assertStatus(422)
  })

  test("la personne efface tout, et l'ancien s'efface seul", async ({ client, assert }) => {
    const mine = await ask(client)
    const gone = await client.delete('/api/v1/help').header('x-help-token', mine.token)
    gone.assertStatus(204)
    assert.isNull(await HelpConversation.find(mine.id))
    assert.isNull(await db.from('help_messages').where('conversation_uuid', mine.id).first())

    const old = await ask(client)
    await HelpConversation.query()
      .where('uuid', old.id)
      .update({ last_message_at: DateTime.now().minus({ days: 91 }).toJSDate() })
    await ask(client)
    assert.isNull(await HelpConversation.find(old.id))
  })
})
