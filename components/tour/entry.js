import { aliases, stops } from './tour.js';

// Select the view before first paint. Without this script the server renders Classic.
export const selectView = `(() => {
  // A picture won't retry its fallback if the selected format fails to decode.
  document.addEventListener('error', ({ target: image }) => {
    if (!(image instanceof HTMLImageElement) || !image.matches('.panorama-camera img')) return;
    image.style.visibility = 'hidden';
    image.addEventListener('load', () => { image.style.visibility = ''; }, { once: true });
    image.previousElementSibling?.removeAttribute('srcset');
  }, true);

  const root = document.documentElement;
  const view = new URLSearchParams(location.search).get('view');
  if (!window.WebGL2RenderingContext || !window.HTMLDialogElement || !CSS.supports('selector(:has(*))')) return;
  // Some browsers expose WebGL even when context creation is blocked.
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const gl = canvas.getContext('webgl2', { alpha: false });
    if (!gl) return;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    return;
  }
  root.dataset.canTour = '';
  const image = new Image();
  image.fetchPriority = 'high';
  if (view === 'classic' || (view !== '3d' && (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData))) {
    image.src = '/images/panorama/3.avif';
    return;
  }
  const hash = location.hash.slice(1);
  const id = ${JSON.stringify(aliases)}[hash] || hash;
  const chapter = ${JSON.stringify(stops.map((s) => s.id))}.includes(id) ? id : 'spawn';
  const portrait = !matchMedia('(horizontal-viewport-segments: 2)').matches && matchMedia('(max-width:800px), (max-aspect-ratio:1/1)').matches && !matchMedia('(max-height:540px) and (orientation:landscape)').matches;
  const poster = '/views/' + chapter + (portrait ? '-mobile' : '') + '.webp';
  root.style.setProperty('--poster', 'url("' + poster + '")');
  root.dataset.tour = chapter;
  image.src = poster;
})();`;
