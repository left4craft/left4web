async function inWorker(canvas, { signal, compact, onProgress, onPaint, fallback }) {
	const worker = new Worker(new URL('./renderer.worker.js', import.meta.url), { type: 'module' });
	signal.addEventListener('abort', () => worker.terminate(), { once: true });
	return new Promise((resolve, reject) => {
		signal.addEventListener('abort', () => reject(signal.reason), { once: true });
		worker.onerror = fallback;
		worker.onmessage = ({ data }) => {
			if (signal.aborted) return;
			if (data.unsupported) {
				worker.terminate();
				resolve(null);
			} else if (data.supported) {
				try {
					const surface = canvas.transferControlToOffscreen();
					worker.postMessage({ canvas: surface, compact }, [surface]);
				} catch (error) {
					reject(error);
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
