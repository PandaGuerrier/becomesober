import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'

import type HelpConversation from '#help/models/help_conversation'
import HelpService from '#help/services/help_service'
import { helpPushTokenValidator, personMessageValidator } from '#help/validators/help'

/** The person's side: no account, the X-Help-Token their phone keeps opens their conversation. */
@inject()
export default class HelpController {
  constructor(protected help: HelpService) {}

  async store({ request, response }: HttpContext) {
    const { body } = await request.validateUsing(personMessageValidator)
    const { token, conversation } = await this.help.open(body)

    return response.created({
      data: { token, messages: await this.help.read(conversation, 'person') },
    })
  }

  async show(ctx: HttpContext) {
    const conversation = await this.conversation(ctx)
    return { data: { messages: await this.help.read(conversation, 'person') } }
  }

  /** For the home screen: says a reply is waiting without marking it read. */
  async unread(ctx: HttpContext) {
    const conversation = await this.conversation(ctx)
    return { data: { unread: conversation.unreadBy('person') } }
  }

  async write(ctx: HttpContext) {
    const conversation = await this.conversation(ctx)
    const { body } = await ctx.request.validateUsing(personMessageValidator)
    await this.help.personWrites(conversation, body)

    return { data: { messages: await this.help.read(conversation, 'person') } }
  }

  async registerDevice(ctx: HttpContext) {
    const conversation = await this.conversation(ctx)
    const { token } = await ctx.request.validateUsing(helpPushTokenValidator)
    conversation.pushToken = token
    await conversation.save()

    return ctx.response.noContent()
  }

  async done(ctx: HttpContext) {
    await this.help.markDone(await this.conversation(ctx), ctx.params.id)

    return ctx.response.noContent()
  }

  async destroy(ctx: HttpContext) {
    const conversation = await this.conversation(ctx)
    await conversation.delete()

    return ctx.response.noContent()
  }

  private async conversation({ request, response }: HttpContext): Promise<HelpConversation> {
    const token = request.header('x-help-token')
    const conversation = token ? await this.help.findByToken(token) : null
    if (!conversation) {
      return response.abort({ message: "Cette conversation n'existe plus." }, 404) as never
    }
    return conversation
  }
}
