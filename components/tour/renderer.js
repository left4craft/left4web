function inWorker(canvas, { signal, compact, onProgress, onPaint, fallback }) {
	let worker;
	try {
		worker = new Worker(new URL('./renderer.worker.js', import.meta.url), { type: 'module' });
	} catch {
		return null;
	}
	signal.addEventListener('abort', () => worker.terminate(), { once: true });
	return new Promise((resolve, reject) => {
		signal.addEventListener('abort', () => reject(signal.reason), { once: true });
		function retryOnMainThread() {
			worker.terminate();
			resolve(null);
		}
		worker.onerror = retryOnMainThread;
		worker.onmessage = ({ data }) => {
			if (signal.aborted) return;
			if (data.unsupported) return retryOnMainThread();
			if (data.supported) {
				let surface;
				try {
					surface = canvas.transferControlToOffscreen();
					// Once transferred, the page can no longer render to this canvas.
					worker.onerror = fallback;
					worker.postMessage({ canvas: surface, compact }, [surface]);
				} catch (error) {
					if (surface) reject(error);
					else retryOnMainThread();
				}
			} else if (data.error) fallback();
			else if (data.ready) resolve({ show: (frame, size) => worker.postMessage({ frame, size }) });
			else if (data.painted) onPaint();
			else onProgress(data.progress);
		};
	});
}

export async function createRenderer(canvas, options) {
	const { signal, compact, onProgress, onPaint } = options;
	if (canvas.transferControlToOffscreen && window.OffscreenCanvas && window.Worker && window.createImageBitmap) {
		const renderer = await inWorker(canvas, options);
		if (renderer) return renderer;
	}
	if (!canvas.getContext('webgl2', { alpha: false })) throw Error('WebGL2 unavailable');
	const [{ world }, { createDissolve }] = await Promise.all([import('./world'), import('./dissolve')]);
	const game = await world(canvas, { compact, onProgress, signal });
	signal.addEventListener('abort', game.destroy, { once: true });
	const draw = createDissolve(game);
	return {
		show(frame, size) {
			if (size) game.resize(...size);
			draw(...frame);
			onPaint();
		}
	};
}
