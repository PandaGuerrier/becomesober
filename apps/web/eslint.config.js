import { configApp } from '@adonisjs/eslint-config'

export default configApp({ ignores: ['.adonisjs/**', 'build/**', 'app/core/database/schema.ts'] })
