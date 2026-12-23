/*
|--------------------------------------------------------------------------
| Define HTTP limiters
|--------------------------------------------------------------------------
|
| The "limiter.define" method creates an HTTP middleware to apply rate
| limits on a route or a group of routes. Feel free to define as many
| throttle middleware as needed.
|
*/

import { createHash } from 'node:crypto'

import limiter from '@adonisjs/limiter/services/main'

export const throttle = limiter.define('global', () => {
  return limiter
    .allowRequests(10)
    .every('1 minute')
    .blockFor('10 mins')
    .limitExceeded((error) => {
      error.t('errors.rate_limited', {
        limit: error.response.limit,
        remaining: error.response.remaining,
      })
    })
})

// The questionnaire reports each step it shows, so a single visit sends a burst of requests.
export const trackingThrottle = limiter.define('tracking', () => {
  return limiter.allowRequests(120).every('1 minute')
})

// Behind a craving there may be several tries: only bursts are stopped.
export const helpOpenThrottle = limiter.define('help_open', () => {
  return limiter.allowRequests(20).every('1 hour')
})

// The open chat asks for news every few seconds. Counted per conversation, not per network.
export const helpThrottle = limiter.define('help', ({ request }) => {
  const token = request.header('x-help-token')
  const limit = limiter.allowRequests(120).every('1 minute')
  return token ? limit.usingKey(createHash('sha256').update(token).digest('hex')) : limit
})
