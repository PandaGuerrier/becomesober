# BecomeSober

Une app mobile pour arrêter (puff, cigarette, cigarette électronique, drogue) avec ses propres mots, à son rythme.

- `apps/mobile` : l'app (Expo). Le parcours reste sur le téléphone.
- `apps/web` : l'API (comptes, amis, soutien), la page de présentation et le backoffice (AdonisJS + Inertia).

## Développement

```bash
cp apps/web/.env.example apps/web/.env
pnpm install
pnpm ace generate:key
pnpm infra:up
pnpm ace migration:run
pnpm ace db:seed
pnpm dev
```

L'app : `cd apps/mobile`, puis `EXPO_PUBLIC_API_URL=http://localhost:3390 npx expo run:ios`.

Les conventions sont dans [AGENTS.md](./AGENTS.md).
