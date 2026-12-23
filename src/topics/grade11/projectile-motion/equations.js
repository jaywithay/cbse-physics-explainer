/*
 * Equations shown on the Projectile Motion page (CBSE Grade 11 level, no air
 * resistance). `tex` is LaTeX. The ids match the "This shot" stat keys in
 * presets.js, so a preset can highlight both the number and its equation.
 *
 * From the ground (h = 0) we show the textbook forms. When the ball is launched
 * from a height h, the forms that change are swapped for their general versions.
 */

export function getEquations(height) {
  const fromGround = height === 0;
  return [
    { id: 'x', label: 'Sideways position', tex: String.raw`x = u\cos\theta \cdot t` },
    {
      id: 'y',
      label: 'Height',
      tex: fromGround
        ? String.raw`y = u\sin\theta \cdot t - \tfrac{1}{2} g t^{2}`
        : String.raw`y = h + u\sin\theta \cdot t - \tfrac{1}{2} g t^{2}`,
    },
    {
      id: 'timeOfFlight',
      label: 'Time of flight',
      tex: fromGround
        ? String.raw`T = \dfrac{2u\sin\theta}{g}`
        : String.raw`T = \dfrac{u\sin\theta + \sqrt{u^{2}\sin^{2}\theta + 2gh}}{g}`,
    },
    {
      id: 'maxHeight',
      label: 'Maximum height',
      tex: fromGround
        ? String.raw`H = \dfrac{u^{2}\sin^{2}\theta}{2g}`
        : String.raw`H = h + \dfrac{u^{2}\sin^{2}\theta}{2g}`,
    },
    {
      id: 'range',
      label: 'Range',
      tex: fromGround ? String.raw`R = \dfrac{u^{2}\sin 2\theta}{g}` : String.raw`R = u\cos\theta \cdot T`,
    },
  ];
}

export const equationLegend = 'u = launch speed, θ = launch angle, h = launch height, g = 9.8 m/s²';
