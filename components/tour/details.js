import * as THREE from 'three';
import { lecternBook } from './book.js';
import DETAILS from './details.json';
import { loadImage, texture } from './lighting.js';
import signs from './signs.json' with { type: 'json' };
import SKINS from './skins.json';

function sheet(width, height) {
	if (typeof OffscreenCanvas === 'function') return new OffscreenCanvas(width, height);
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	return canvas;
}

export async function populate(scene, tickFns, signal) {
	async function pixelTexture(source, flipY = true) {
		const tex = await texture(source, signal, flipY);
		tex.magFilter = THREE.NearestFilter;
		tex.minFilter = THREE.NearestFilter;
		tex.generateMipmaps = false;
		return tex;
	}

	async function fluid([id, meta]) {
		const tex = await pixelTexture(`${id}.png`, false);
		if (id === 'water_still') {
			tex.generateMipmaps = true;
			tex.minFilter = THREE.LinearMipmapLinearFilter;
		}
		tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
		const frames = Math.max(1, Math.round(tex.image.height / tex.image.width));
		const flow = id.endsWith('_flow');
		const repeat = flow ? 0.5 : 1;
		tex.repeat.set(repeat, repeat / frames);
		tickFns.push((t) => {
			const i = Math.floor(t * (20 / meta.frametime));
			const frame = meta.frames ? meta.frames[i % meta.frames.length] : i % frames;
			tex.offset.y = (flow ? frames - 1 - frame : frame) / frames;
		});
		return [id.replace(/_still$/, ''), tex];
	}

	async function skin([file, data]) {
		const png = Uint8Array.from(atob(data), (byte) => byte.charCodeAt(0));
		const tex = await pixelTexture(new Blob([png], { type: 'image/png' }));
		if (tex.image.height * 2 === tex.image.width) {
			tex.repeat.set(1, 2);
			tex.offset.y = -1;
		}
		return [file, tex];
	}
	const [fontImg, book, fluids, skins] = await Promise.all([
		loadImage('mc_font.png', signal),
		pixelTexture('book.png'),
		Promise.all(Object.entries(DETAILS.fluids).map(fluid)),
		Promise.all(Object.entries(SKINS).map(skin))
	]);
	const heads = Object.fromEntries(skins);
	const DIRS = { east: [1, 0, 0], north: [0, 0, -1], south: [0, 0, 1], west: [-1, 0, 0] };
	function headGeom(off) {
		// off = 0 base layer, 32 hat layer
		const rects = {
			nx: [0 + off, 8, 8 + off, 16],
			ny: [16 + off, 0, 24 + off, 8],
			nz: [24 + off, 8, 32 + off, 16],
			px: [16 + off, 8, 24 + off, 16],
			py: [8 + off, 0, 16 + off, 8],
			pz: [8 + off, 8, 16 + off, 16]
		};
		const g = new THREE.BoxGeometry(1, 1, 1);
		const uv = g.attributes.uv;
		['px', 'nx', 'py', 'ny', 'pz', 'nz'].forEach((k, f) => {
			const [x0, y0, x1, y1] = rects[k];
			const u0 = x0 / 64,
				u1 = x1 / 64,
				vt = 1 - y0 / 64,
				vb = 1 - y1 / 64;
			uv.setXY(f * 4 + 0, u0, vt);
			uv.setXY(f * 4 + 1, u1, vt);
			uv.setXY(f * 4 + 2, u0, vb);
			uv.setXY(f * 4 + 3, u1, vb);
		});
		uv.needsUpdate = true;
		return g;
	}
	const GEO_BASE = headGeom(0),
		GEO_HAT = headGeom(32);

	const fontCanvas = sheet(128, 128);
	const fc = fontCanvas.getContext('2d');
	fc.drawImage(fontImg, 0, 0);
	fontImg.close?.();
	// Pixel widths in mc_font.png, starting with ASCII space. Using the atlas
	// metrics directly keeps signs legible when canvas readback is disabled.
	const glyphWidths = '32355552333525255555555555224545655555555355555555555555555353552555554552542555555535555553236';
	const glyphWidth = (code) => Number(glyphWidths[code - 32] ?? 6);
	const tintCache = {};
	function tintedFont(color) {
		if (!tintCache[color]) {
			const c = sheet(128, 128);
			const x = c.getContext('2d');
			x.drawImage(fontCanvas, 0, 0);
			x.globalCompositeOperation = 'source-in';
			x.fillStyle = color;
			x.fillRect(0, 0, 128, 128);
			tintCache[color] = c;
		}
		return tintCache[color];
	}
	function mcTextWidth(s) {
		let w = 0;
		for (const ch of s) w += glyphWidth(ch.charCodeAt(0)) + 1;
		return w - 1;
	}
	function drawMCText(ctx, s, cx, cy, scale, color, glow) {
		const w = mcTextWidth(s);
		let x = cx - (w * scale) / 2;
		const y = cy - 4 * scale;
		ctx.imageSmoothingEnabled = false;
		const passes = glow
			? [
					[
						tintedFont(shade(color, 0.25)),
						[
							[-scale, 0],
							[scale, 0],
							[0, -scale],
							[0, scale]
						]
					],
					[tintedFont(color), [[0, 0]]]
				]
			: [[tintedFont(color), [[0, 0]]]];
		for (const ch of s) {
			const code = ch.charCodeAt(0);
			const gx = (code % 16) * 8,
				gy = (code >> 4) * 8;
			const gw = glyphWidth(code);
			for (const [fc, offs] of passes) for (const [ox, oy] of offs) ctx.drawImage(fc, gx, gy, gw, 8, x + ox, y + oy, gw * scale, 8 * scale);
			x += (gw + 1) * scale;
		}
	}
	function shade(hex, f) {
		const n = parseInt(hex.slice(1), 16);
		const r = Math.round(((n >> 16) & 255) * f),
			g = Math.round(((n >> 8) & 255) * f),
			b = Math.round((n & 255) * f);
		return `rgb(${r},${g},${b})`;
	}

	const SIGN_COLORS = {
		black: '#1c1c1c',
		blue: '#6b8cff',
		brown: '#b07a4a',
		cyan: '#54e8e8',
		gray: '#666',
		green: '#54fc54',
		light_blue: '#8fd8ff',
		light_gray: '#aaa',
		lime: '#8dff5c',
		magenta: '#f572f5',
		orange: '#ffb04d',
		pink: '#ff9ad5',
		purple: '#c77dff',
		red: '#ff6b6b',
		white: '#f0f0f0',
		yellow: '#ffe95c'
	};

	function signTexture(lines, color, glow) {
		const c = sheet(256, 128);
		const ctx = c.getContext('2d');
		const col = SIGN_COLORS[color] || '#1c1c1c';
		const tex = new THREE.CanvasTexture(c);
		tex.colorSpace = THREE.SRGBColorSpace;
		tex.magFilter = THREE.LinearFilter;
		tex.minFilter = THREE.LinearMipmapLinearFilter;
		tex.anisotropy = 8;
		lines.forEach((line, i) => {
			if (line.trim()) drawMCText(ctx, line, 128, 18 + i * 31, 3, col, glow);
		});
		return tex;
	}

	for (const h of DETAILS.heads) {
		const file = h.file;
		if (!file || !heads[file]) continue;
		const mat = new THREE.MeshBasicMaterial({ map: heads[file] });
		mat.color.setScalar(0.85);
		const matHat = new THREE.MeshBasicMaterial({
			alphaTest: 0.1,
			map: heads[file],
			side: THREE.DoubleSide
		});
		matHat.color.setScalar(0.85);
		const grp = new THREE.Group();
		grp.add(new THREE.Mesh(GEO_BASE, mat));
		const hat = new THREE.Mesh(GEO_HAT, matHat);
		hat.scale.setScalar(1.12);
		grp.add(hat);
		grp.scale.setScalar(0.5);
		const [cx, cy, cz] = h.pos;
		if (h.kind === 'floor') {
			grp.position.set(cx + 0.5, cy + 0.25, cz + 0.5);
			grp.rotation.y = -((h.rotation * Math.PI) / 8) + Math.PI;
		} else {
			const f = DIRS[h.facing];
			grp.position.set(cx + 0.5 - f[0] * 0.25, cy + 0.5, cz + 0.5 - f[2] * 0.25);
			grp.rotation.y = Math.atan2(f[0], f[2]);
		}
		scene.add(grp);
	}

	for (const s of signs) {
		if (!s.lines?.some((l) => l.trim())) continue;
		const m = new THREE.MeshBasicMaterial({
			depthWrite: false,
			map: signTexture(s.lines, s.color, s.glow),
			transparent: true
		});
		const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.445), m);
		plane.renderOrder = 5;
		const [cx, cy, cz] = s.pos;
		if (s.facing) {
			const f = DIRS[s.facing];
			plane.position.set(cx + 0.5 - f[0] * 0.39, cy + 0.53125, cz + 0.5 - f[2] * 0.39);
			plane.rotation.y = Math.atan2(f[0], f[2]);
		} else {
			const th = ((s.rotation || 0) * Math.PI) / 8;
			const dir = [-Math.sin(th), 0, Math.cos(th)];
			plane.position.set(cx + 0.5 + dir[0] * 0.048, cy + 5 / 6, cz + 0.5 + dir[2] * 0.048);
			plane.rotation.y = Math.atan2(dir[0], dir[2]);
		}
		scene.add(plane);
	}

	scene.add(lecternBook(DETAILS.lectern.pos, book));
	return Object.fromEntries(fluids);
}
