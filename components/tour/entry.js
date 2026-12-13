import { aliases, stops } from './tour';

// Select the view before first paint. Without this script the server renders Classic.
export const selectView = `(() => {
  const root = document.documentElement;
  const view = new URLSearchParams(location.search).get('view');
  const supported = window.WebGL2RenderingContext && window.HTMLDialogElement && CSS.supports('selector(:has(*))');
  function preload(href, type) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    if (type) link.type = type;
    link.href = href;
    link.fetchPriority = 'high';
    document.head.append(link);
  }
  if (supported) root.dataset.canTour = '';
  if (!supported || view === 'classic' || (view !== '3d' && (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData))) {
    preload('/images/panorama/3.avif','image/avif');
    return;
  }
  const hash = location.hash.slice(1);
  const id = ${JSON.stringify(aliases)}[hash] || hash;
  const chapter = ${JSON.stringify(stops.map((s) => s.id))}.includes(id) ? id : 'spawn';
  const portrait = !matchMedia('(horizontal-viewport-segments: 2)').matches && matchMedia('(max-width:800px), (max-aspect-ratio:1/1)').matches && !matchMedia('(max-height:540px) and (orientation:landscape)').matches;
  const poster = '/views/' + chapter + (portrait ? '-mobile' : '') + '.webp';
  root.style.setProperty('--poster', 'url("' + poster + '")');
  root.dataset.tour = chapter;
  preload(poster);
})();`;
