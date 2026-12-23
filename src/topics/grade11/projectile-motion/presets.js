/*
 * Presets for the Projectile Motion page.
 *
 * A preset is a one-click setup that makes one idea obvious. Each one says:
 *   apply(params)    - the new settings (it leaves the launch speed alone)
 *   isActive(params) - whether the current settings ARE this preset. The page
 *                      works this out from the numbers, so it can never get
 *                      out of step with the sliders.
 *   highlight        - which "This shot" stats get the highlighter swipe
 *   note             - the sticky-note text
 */

export const presets = [
  {
    id: 'max-range',
    label: 'Max range',
    hint: '45°',
    apply: (params) => ({ ...params, angle: 45, height: 0 }),
    isActive: (params) => params.angle === 45 && params.height === 0,
    highlight: ['range'],
    note: '45° is the sweet spot: lower throws land early, higher ones go up but not far. Angles that add up to 90° (30° and 60°) land together.',
  },
  {
    id: 'max-height',
    label: 'Max height',
    hint: '90°',
    apply: (params) => ({ ...params, angle: 90 }),
    isActive: (params) => params.angle === 90,
    highlight: ['maxHeight'],
    note: 'Straight up: all the speed goes into climbing, so it rises the highest, but it comes straight back down. Range = 0!',
  },
  {
    id: 'flat-shot',
    label: 'Flat shot',
    hint: '0°, from a height',
    apply: (params) => ({ ...params, angle: 0, height: params.height > 0 ? params.height : 20 }),
    isActive: (params) => params.angle === 0 && params.height > 0,
    highlight: ['timeOfFlight'],
    note: 'Thrown sideways, it still falls like a dropped ball. Time in the air depends only on the height, not on how hard you throw.',
  },
];

/** Sticky-note text when the settings match no preset. */
export const customNote =
  'Drag a slider or pick a preset. Notice: the sideways speed never changes, only the up-and-down speed does.';

/** The preset that matches the current settings, or null. */
export function findActivePreset(params) {
  return presets.find((preset) => preset.isActive(params)) ?? null;
}
