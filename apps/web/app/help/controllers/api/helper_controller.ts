import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'

import HelpConversation from '#help/models/help_conversation'
import HelpPolicy from '#help/policies/help_policy'
import HelpService from '#help/services/help_service'
import { helperMessageValidator } from '#help/validators/help'

/** The team's side, in the app too: whoever has the "help.answer" permission. */
@inject()
export default class HelperController {
  constructor(protected help: HelpService) {}

  /** Asked by every signed-in app: it only shows the inbox to those who may answer. */
  async status({ bouncer }: HttpContext) {
    const helper = await bouncer.with(HelpPolicy).allows('answer')
    return { data: { helper, unread: helper ? await this.help.unreadCount() : 0 } }
  }

  async index({ bouncer }: HttpContext) {
    await bouncer.with(HelpPolicy).authorize('answer')
    return { data: { conversations: await this.help.inbox() } }
  }

  async show({ bouncer, params }: HttpContext) {
    await bouncer.with(HelpPolicy).authorize('answer')
    const conversation = await HelpConversation.findOrFail(params.id)
    return { data: { messages: await this.help.read(conversation, 'helper') } }
  }

  async write({ bouncer, params, request }: HttpContext) {
    await bouncer.with(HelpPolicy).authorize('answer')
    const conversation = await HelpConversation.findOrFail(params.id)
    await this.help.helperWrites(conversation, await request.validateUsing(helperMessageValidator))
    return { data: { messages: await this.help.read(conversation, 'helper') } }
  }

  async destroy({ bouncer, params, response }: HttpContext) {
    await bouncer.with(HelpPolicy).authorize('answer')
    const conversation = await HelpConversation.findOrFail(params.id)
    await conversation.delete()
    return response.noContent()
  }
}
