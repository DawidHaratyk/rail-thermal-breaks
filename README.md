# Rail Thermal Breaks

TypeScript utility for finding thermal break coordinates on continuous rail segments.

```bash
npm install
npm run build
npm test
```

## Usage

```ts
import { findThermalBreaks, type Segment } from './src/index.js';

const segments: Segment[] = [
  { x1: -1, x2: 167, y: 54.08, type: 'rail' },
  { x1: 167, x2: 335, y: 54.08, type: 'rail' },
  { x1: 335, x2: 503, y: 54.08, type: 'rail' },
  { x: 167, y: 54.08, type: 'other' },
];

const breaks = findThermalBreaks(segments);
// [{ x: 335, y: 54.08 }]
```

## API

```ts
type Rail = { x1: number; x2: number; y: number; type: 'rail' };
type OtherRailElement = { x: number; y: number; type: 'other' };
type Segment = Rail | OtherRailElement;

function findThermalBreaks(
  segments: readonly Segment[],
  options?: {
    maxContinuousLength?: number;
    tolerance?: number;
  },
): Array<{ x: number; y: number }>;
```

## Notes

- Ignores `other` items.
- Groups rails by `y`.
- Treats rails as continuous when `current.x1` equals `previous.x2` within `1e-6`.
- Places breaks only at rail ends, before the continuous length would exceed `500` inches.
- Optional settings: `maxContinuousLength` and `tolerance`.