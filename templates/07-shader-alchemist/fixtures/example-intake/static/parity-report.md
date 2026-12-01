# Synthetic cross-backend shader parity report

Synthetic example. Not a measurement of any real game.

- Build liveSha: `example-live-sha`
- Method: `flip-mean` (tolerance `0.05`, acceptedViewsMax `1`)
- Requested vs granted backends:
  - `webgpu` requested -> `webgpu` granted (adapter: Synthetic GPU Tier 2, features: timestamp-query)
  - `webgl2` requested -> `webgl2` granted (renderer: Synthetic GL2, features: EXT_color_buffer_float)
  - Silent fallbacks detected: `0`

| View | flip-mean diff | Accepted | Status |
|---|---:|---|---|
| synthetic_view_daylight | 0.012 | no | pass |
| synthetic_view_dusk | 0.018 | no | pass |
