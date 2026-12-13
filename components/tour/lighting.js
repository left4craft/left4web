import * as T from 'three';
import { asset } from './geometry.js';

// WebGL ignores UNPACK_FLIP_Y for ImageBitmaps. Flip the book and heads when decoding.
export async function loadImage(file, signal, flipY = false, report) {
	const blob = file instanceof Blob ? file : await (await asset(file, report, signal)).blob();
	if (typeof createImageBitmap === 'function') {
		try {
			return await createImageBitmap(blob, {
				imageOrientation: flipY ? 'flipY' : 'from-image',
				premultiplyAlpha: 'none'
			});
		} catch (error) {
			if (typeof Image === 'undefined') throw error;
		}
	}
	const url = URL.createObjectURL(blob);
	try {
		const image = new Image();
		image.src = url;
		await image.decode();
		return image;
	} finally {
		URL.revokeObjectURL(url);
	}
}

export async function texture(file, signal, flipY = false, report) {
	const map = new T.Texture(await loadImage(file, signal, flipY, report));
	map.colorSpace = T.SRGBColorSpace;
	map.flipY = flipY;
	map.needsUpdate = true;
	map.onUpdate = () => map.image.close?.();
	return map;
}

export async function lighting(track, signal) {
	const lightmap = (weight, id) =>
		track(weight, async (report) => {
			const map = await texture(`${id}.avif`, signal, false, report);
			map.channel = 1;
			map.minFilter = map.magFilter = T.LinearFilter;
			map.generateMipmaps = false;
			return map;
		});
	const [a, b, c, cut] = await Promise.all([lightmap(11, 'A'), lightmap(20, 'B'), lightmap(23, 'C'), lightmap(18, 'CUT')]);
	return { cutout: cut, opaque_a: a, opaque_b: b, opaque_c: c, sulfur: a };
}
