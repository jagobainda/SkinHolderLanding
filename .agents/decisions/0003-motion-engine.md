# Preserve velocity when switching versions

Use the critically damped branch of SkinHolderWeb’s spring (ζ = 1, ω = 28 rad/s) and its browser motion preference helpers. The indicator moves in percentages of one grid cell so the track can resize without a layout read.

In Chromium, we sampled a 100 px indicator on each animation frame. We retargeted near halfway and recovered velocity at the switch from the adjacent positions and timestamps using the critical spring equation on each side. Values below are in px/s.

| Targets (px)        | animejs 5.1.0 blend                 | SkinHolderWeb spring                    |
| ------------------- | ----------------------------------- | --------------------------------------- |
| 300 → 0             | 2627 → 19                           | 2474 → 2474                             |
| 300 → 0 → 200 → 100 | 2615 → −140, −1441 → 450, 980 → −52 | 2449 → 2449, −1664 → −1664, 1043 → 1043 |

Both held position at the switch and stopped exactly at 0 and 100 px. With blend, the first frame after reversal landed at 138.50 px instead of the predicted 165.79 px. The local spring stayed within 0.001 px of the prediction on every switch.
