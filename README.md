# Collab.ly Lab

Internal shader playground for Collab.ly experiments, previews, and React component references. This fork keeps the lightweight upstream WebGL shader engine and rebrands the demo site for Collab.ly Lab.

## Workspace

- `docs/`: Next.js demo app for browsing and tuning shaders.
- `packages/shaders`: zero-dependency vanilla WebGL shader engine.
- `packages/shaders-react`: React wrapper components used by the demo app.

## Development

```sh
bun install
bun run build
bun run dev:docs
```

The docs app imports the packages through Bun workspaces:

```tsx
import { MeshGradient, DotOrbit } from '@colabby-lab/shaders-react';
```

## Cloudflare Preview

The docs app is configured for Cloudflare Workers with OpenNext.

```sh
cd docs
bun run build
bun run preview
```

## License

The upstream shader library is Apache 2.0. Preserve `LICENSE` and `NOTICE` when redistributing this code.
