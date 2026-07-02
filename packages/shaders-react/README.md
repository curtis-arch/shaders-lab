# @colabby-lab/shaders-react

React shader components for Collab.ly Lab.

```tsx
import { MeshGradient, DotOrbit } from '@colabby-lab/shaders-react';

<MeshGradient
  colors={['#5100ff', '#00ff80', '#ffcc00', '#ea00ff']}
  distortion={1}
  swirl={0.8}
  speed={0.2}
  style={{ width: 200, height: 200 }}
/>

<DotOrbit
  colors={['#d2822d', '#0c3b7e', '#b31a57', '#37a066']}
  colorBack="#000000"
  scale={0.3}
  style={{ width: 200, height: 200 }}
/>
```
