# BugDex Frontend 🐛

Angular frontend microservice for the BugDex insect knowledge API.

## Architecture

```
src/app/
├── core/               # Singleton services and interceptors
│   ├── services/       # BugdexApiService (typed HTTP client)
│   └── interceptors/   # Global error handling
├── shared/             # Shared models, pipes, directives
│   └── models/         # TypeScript interfaces matching the API
├── features/           # Feature modules (lazy-loaded)
│   ├── specimens/      # List, Add, Smart Add
│   └── query/          # Ask BugDex
├── app.component.ts    # Root shell + navigation
├── app.routes.ts       # Route definitions (lazy loading)
└── app.config.ts       # Angular providers
```

## Prerequisites

- Node.js 18+ (LTS recommended)
- Angular CLI 19+: `npm install -g @angular/cli`
- BugDex backend running on `http://localhost:8000`

## Quick Start

```bash
# Navigate to frontend folder
cd bugdex-frontend

# Install dependencies
npm install

# Start dev server (proxies API calls to localhost:8000)
ng serve
```

Then open [http://localhost:4200](http://localhost:4200).

> **Important:** The backend must be running first:
> ```bash
> # From the project root
> uvicorn app.main:app --reload
> ```

## Pages

| Route | Description |
|-------|-------------|
| `/specimens` | Browse all specimens with pagination |
| `/specimens/add` | Manual form to add a specimen |
| `/specimens/smart-add` | AI-powered: just type a name |
| `/query` | Ask natural-language questions |

## Proxy Configuration

During development, API calls are proxied to the backend via `proxy.conf.json`:

```json
{
  "/api": { "target": "http://localhost:8000" },
  "/health": { "target": "http://localhost:8000" }
}
```

This avoids CORS issues during local development.

## Build for Production

```bash
ng build --configuration production
```

Output goes to `dist/bugdex-frontend/`.

## Best Practices Used

- **Standalone components** (no NgModules)
- **Signals** for reactive state (Angular 19+)
- **Lazy-loaded routes** for code splitting
- **Typed API service** matching backend schemas exactly
- **Reactive Forms** with validation
- **Functional HTTP interceptor** for error handling
- **Environment files** for config separation
- **Proxy config** for seamless local dev
- **CSS custom properties** for theming
- **Strict TypeScript** with all Angular strict flags

