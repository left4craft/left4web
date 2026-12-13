import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three';

// The supplied 64 × 32 atlas has the binding across the top and two
// 5 × 8 printed pages below it. Model in sixteenths of a block.
export function lecternBook([x, y, z], map) {
	const xyz = [],
		uv = [],
		rgb = [],
		indices = [];
	function quad(a, b, c, d, [u, v, w, h], light, other = light) {
		// Inset atlas edges so a partially covered pixel cannot sample a neighboring tile.
		const du = Math.sign(w) * 0.08;
		const left = u + du,
			right = u + w - du,
			top = v + 0.08,
			bottom = v + h - 0.08;
		const i = xyz.length / 3;
		xyz.push(...a, ...b, ...c, ...d);
		indices.push(i, i + 2, i + 1, i + 1, i + 2, i + 3);
		for (const s of [light, other, light, other]) rgb.push(s, s * 0.92, s * 0.77);
		for (const [tx, ty] of [
			[left, top],
			[right, top],
			[left, bottom],
			[right, bottom]
		])
			uv.push(tx / 64, 1 - ty / 32);
	}

	// Extrude the profile from the head of the book to the foot. Shade
	// the gutter and the exposed ends of the paper inside the same mesh.
	function section([a, ha], [b, hb], base, depth, top, edge, l, r) {
		quad([a, ha, -depth], [b, hb, -depth], [a, ha, depth], [b, hb, depth], top, l, r);
		for (const d of [-depth, depth]) {
			quad([a, ha, d], [b, hb, d], [a, base, d], [b, base, d], edge, l * 0.56, r * 0.56);
		}
	}

	// Sink the rim slightly into the wood to cover position quantization in the export.
	const base = -0.04,
		cover = 0.62;
	section([-0.5, cover], [0.5, cover], base, 5, [24, 0, 1, 10], [24, 4, 1, 1], 0.16, 0.16);
	for (const side of [-1, 1]) {
		const hinge = side * 0.5,
			outer = side * 6.5;
		section([outer, cover], [hinge, cover], base, 5, [0, 0, 6, 10], [0, 1, 6, 1], 0.225, 0.19);
		quad([outer, cover, -5], [outer, cover, 5], [outer, base, -5], [outer, base, 5], [2, 2, 1, 1], 0.34);

		const u = side < 0 ? 6 : 7;
		const ridge = [side * 0.84, 2.03],
			end = [side * 5.5, 1.78];
		section([0, 1.24], ridge, cover, 4, [1, 11, 1, 1], [1, 10, 1, 1], 0.13, 0.63);
		section(ridge, end, cover, 4, [u, 11, side * 5, 8], [1, 10, 5, 1], 0.63, 0.69);
		quad([...end, -4], [...end, 4], [end[0], cover, -4], [end[0], cover, 4], [0, 11, 1, 1], 0.44);
	}

	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new Float32BufferAttribute(xyz, 3));
	geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
	geometry.setAttribute('color', new Float32BufferAttribute(rgb, 3));
	geometry.setIndex(indices);
	const book = new Mesh(geometry, new MeshBasicMaterial({ map, side: DoubleSide, vertexColors: true }));
	book.name = 'lectern-book';

	book.rotation.set(Math.PI / 8, -Math.PI / 2, 0, 'YXZ');
	book.scale.setScalar(1 / 16);
	book.position.set(x + 0.39526, y + 0.99785, z + 0.4375);
	return book;
}
