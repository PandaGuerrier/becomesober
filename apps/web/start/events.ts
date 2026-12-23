import emitter from '@adonisjs/core/services/emitter'
import logger from '@adonisjs/core/services/logger'

// A listener that throws (mail or push provider down) would otherwise take the whole server
// with it. Message only: the error of a refused mail carries the sign-in link.
emitter.onError((event, error) => {
  const message = error instanceof Error ? error.message : String(error)
  logger.error(
    { event: typeof event === 'string' ? event : event.name, message },
    'Listener failed'
  )
})
