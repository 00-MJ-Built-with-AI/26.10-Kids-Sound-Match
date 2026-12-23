/**
 * Pictures drawn in code, modelled as they are painted: each flat part gets a round edge, light from the upper left and a soft
 * shadow. An SVG filter has to be in the page to be used by name, so it goes in once, with the design's code.
 * `size` is how far the edge rounds, in the picture's own units: some are 100 wide, some as wide as the screen.
 */
const puff = (id: string, size: number, height: number) => `
  <filter id="${id}" x="-15%" y="-15%" width="140%" height="145%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="${size}" result="round" />
    <feDiffuseLighting in="round" surfaceScale="${height}" diffuseConstant="1" lighting-color="#fff" result="lamp"><feDistantLight azimuth="232" elevation="58" /></feDiffuseLighting>
    <feComposite in="SourceGraphic" in2="lamp" operator="arithmetic" k1="0.62" k2="0.475" result="lit" />
    <feComposite in="lit" in2="SourceAlpha" operator="in" result="body" />
    <feDropShadow in="SourceAlpha" dx="${size * 0.5}" dy="${size}" stdDeviation="${size * 0.8}" flood-color="#2a2350" flood-opacity="0.34" result="shadow" />
    <feMerge><feMergeNode in="shadow" /><feMergeNode in="body" /></feMerge>
  </filter>`;

export function addRelief() {
  if (typeof document === 'undefined' || document.getElementById('clay-relief')) return;
  const box = document.createElement('div');
  box.id = 'clay-relief';
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  box.innerHTML = `<svg width="0" height="0">${puff('clay-puff-s', 2.4, 4)}${puff('clay-puff-m', 6, 10)}</svg>`;
  document.body.append(box);
}
