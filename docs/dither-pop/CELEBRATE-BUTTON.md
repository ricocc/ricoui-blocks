# Celebrate Button

Original Dither Pop SVG artwork with React / React DOM only.

`CelebrateButton` supports native button attributes, `size` (sm/md/lg), `baseColor`, `accentColor`, `palette` (dither/party/mono), `particleCount` (0–160; defaults to 112 for corners and 48 otherwise), `intensity` (low/medium/high), `mode` (local/corners/center), `animated`, `onCelebrate`, and `onAnimationComplete`.

`mode="local"` launches above the trigger. `corners` launches matching particle sets inward from all four corners, without a central wave or rays. `center` launches from the boundary center. Pass `getBounds={() => containerRef.current}` to constrain and clip effects to a display area; without it the viewport is used. The website passes its preview area. A new burst replaces the previous one; completion fires after the final particles clear. Reduced motion and animated=false skip particles. Preventing the consumer click cancels the built-in effect.

## Effect without the provided button

```tsx
import { useCelebrateBurst } from '@/components/ui/celebrate-button'

export function CustomTrigger() {
  const { fire, layer } = useCelebrateBurst({ mode: 'corners' })
  return <>
    <button onClick={event => fire(event.currentTarget)}>Launch</button>
    {layer}
  </>
}
```

Render `layer` once for each hook. `fire(element)` accepts a viewport anchor for local mode; without an element it defaults to screen center. No website styles or provided button are needed. Each hook owns its own bounded animation and cleans up on unmount.

The website Light/Dark control changes the preview background only. The component retains its own palette.

Corners use a wide stratified fan, fast launch, strong two-axis drag and 2.15–2.85s lifetimes with a 0.9s fade for compact bursts. Each new fire replaces the previous burst.

Accent color controls the sidewall, star and feedback rays. Sidewall/star shades and highlights derive from the accent; the face and ground dots use baseColor. Particle palettes keep their additional preset colors.
