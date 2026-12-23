import router from '@adonisjs/core/services/router'

import { controllers } from '#generated/controllers'

// Read by the mobile app at launch, before sign-in: the minimum version and the store pages.
router.get('/api/v1/app-config', [controllers.core.api.AppConfig, 'show']).as('api.core.app_config')
