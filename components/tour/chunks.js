import { Box3, BufferAttribute, BufferGeometry, Mesh, Sphere, Vector3 } from 'three';

// The bake splits geometry by lightmap instead of position. Reorder indices
// once so the GPU can skip whole regions, sharing every vertex attribute.
// The packed vertices are Z-up before applying the root transform.
export function partition(root) {
	const solids = [];
	root.traverse((o) => {
		if (!o.isMesh) return;
		if (o.geometry.index && o.geometry.index.count > 100000) solids.push(o);
	});
	for (const mesh of solids) {
		const geo = mesh.geometry;
		const xyz = geo.attributes.position.array;
		const indices = geo.index.array;
		const bins = new Map();
		const keys = new Uint16Array(indices.length / 3);
		for (let j = 0; j < indices.length; j += 3) {
			const v = indices[j] * 3;
			const key = Math.floor((xyz[v] + 112) / 28) * 16 + Math.floor((xyz[v + 1] + 112) / 28);
			keys[j / 3] = key;
			if (!bins.has(key)) bins.set(key, { bounds: new Box3(), count: 0, size: 0 });
			bins.get(key).size += 3;
		}
		for (const bin of bins.values()) bin.index = new Uint32Array(bin.size);
		const point = new Vector3();
		for (let j = 0; j < indices.length; j += 3) {
			const bin = bins.get(keys[j / 3]);
			for (let k = j; k < j + 3; k++) {
				const index = indices[k];
				bin.index[bin.count++] = index;
				bin.bounds.expandByPoint(point.fromArray(xyz, index * 3));
			}
		}
		for (const { index, bounds } of bins.values()) {
			const region = new BufferGeometry();
			region.attributes = geo.attributes;
			region.setIndex(new BufferAttribute(index, 1));
			region.boundingBox = bounds;
			// Shared attributes span the entire world. Fit only the vertices in this cell.
			const sphere = new Sphere(bounds.getCenter(new Vector3()));
			let radiusSq = 0;
			for (let i = 0; i < index.length; i++) radiusSq = Math.max(radiusSq, point.fromArray(xyz, index[i] * 3).distanceToSquared(sphere.center));
			sphere.radius = Math.sqrt(radiusSq);
			region.boundingSphere = sphere;
			const part = new Mesh(region, mesh.material);
			part.position.copy(mesh.position);
			part.quaternion.copy(mesh.quaternion);
			part.scale.copy(mesh.scale);
			part.matrixAutoUpdate = false;
			part.updateMatrix();
			mesh.parent.add(part);
		}
		mesh.removeFromParent();
	}
}
