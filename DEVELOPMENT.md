# Development

This is a [Next.js](https://nextjs.org) app. The badge endpoints live under `app/api/`, the website (examples/homepage) lives in `app/components/` and `app/page.tsx`, and shared logic lives in `app/lib/`.

`app/api/code-stats/badge/route.ts` only re-exports the handler from `app/api/code-stats/route.ts`, so that older badge URLs keep working. Make changes to the XP badge in the main route.

## Requirements

- Node.js 24 (matches the version used in CI)

## 1. Install dependencies

```bash
npm install
```

## 2. Run the dev server

```bash
npm run dev
```

Then open:

```
http://localhost:3000/api/code-stats?user=yourusername
```

This uses Next.js's dev server with hot reload, including the API routes.

## 3. Build and run a production build locally

```bash
npm run build
npm run start
```

`npm run start` serves the production build (`next start`) — run `npm run build` first, or it will fail.

## Linting and formatting

This project uses [Biome](https://biomejs.dev) (not ESLint/Prettier).

```bash
npm run lint    # check for lint errors
npm run format  # format and fix in place
npm run ci      # the check biome runs in CI (no writes)
```

## Testing

Tests run on [Vitest](https://vitest.dev).

```bash
npm run test           # run the test suite
npm run test:coverage  # run with coverage
```

## Example badges

The example SVGs in `public/badges/` (used by the website and the README) are generated from the real badge generators in `app/lib/svg.ts`, using the sample data in `app/lib/tests/fixtures.ts`. After changing a badge design, regenerate them and commit the result:

```bash
npm run badges:generate
```

The test suite checks these files against the generators, so CI fails if they are out of date.

## Before opening a PR

CI (`.github/workflows/ci.yml`) runs `npm run ci` (Biome) and `npm run test:coverage`. Run both locally before pushing to avoid surprises:

```bash
npm run ci
npm run test:coverage
```

# Deployment

This project is a standard Next.js app, so it works on any Next.js-compatible host:

- [Vercel](https://vercel.com) (recommended)
- Any Node.js host that can run `next build` + `next start`
