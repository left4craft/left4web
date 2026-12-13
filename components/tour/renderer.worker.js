import { createDissolve } from './dissolve';
import { world } from './world';

let game;
let show;
const fail = () => self.postMessage({ error: true });

self.onmessage = async ({ data }) => {
	try {
		if (data.canvas) {
			const { canvas, compact } = data;
			canvas.addEventListener('webglcontextlost', fail);
			if (!canvas.getContext('webgl2', { alpha: false })) return fail();
			game = await world(canvas, { compact, onProgress: (progress) => self.postMessage({ progress }) });
			show = createDissolve(game);
			self.postMessage({ ready: true });
		} else {
			if (data.size) game.resize(...data.size);
			show(...data.frame);
			self.postMessage({ painted: true });
		}
	} catch {
		fail();
	}
};

// Check worker support before transferring ownership of the visible canvas.
self.postMessage(self.WebGL2RenderingContext && self.createImageBitmap ? { supported: true } : { unsupported: true });
