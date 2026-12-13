import * as T from 'three';
import mask from './cloud-mask.json' with { type: 'json' };

// Each cloud texel becomes a 12 × 4 × 12 prism.
export const cloudBase = 124;
const size = 12;
const span = size * mask[0].length;
const height = 4;
const walls = [
	[1.22, 1.25, 1.52],
	[0.85, 0.97, 1.14],
	[1.22, 1.25, 1.52],
	[2.95, 2.12, 1.28]
];

// The camera stays below the clouds, so only the bottom and exposed walls are visible.
export function cloudGeometry() {
	const points = [],
		colors = [],
		centers = [],
		indices = [];
	const occupied = (x, z) => mask[z]?.[(x + mask[0].length) % mask[0].length] === '#';
	for (let z = 0; z < mask.length; z++) {
		for (let x = 0; x < mask[z].length; x++) {
			if (!occupied(x, z)) continue;
			const left = (x - mask[0].length * 0.5) * size;
			const back = (z - mask.length * 0.5) * size;
			const corners = [
				[0, 0],
				[1, 0],
				[1, 1],
				[0, 1]
			].map(([u, v]) => [left + u * size, back + v * size]);
			const sides = [occupied(x, z - 1), occupied(x + 1, z), occupied(x, z + 1), occupied(x - 1, z)];
			const add = (j, h, c, light = 1) => {
				points.push(corners[j][0], cloudBase + h, corners[j][1]);
				centers.push(left + size / 2);
				for (const channel of c) colors.push(channel * light);
			};
			// Soften the shade toward the edge of the formation.
			for (let j = 0; j < 4; j++) {
				const u = x + (j === 1 || j === 2 ? 1 : -1);
				const v = z + (j >= 2 ? 1 : -1);
				const neighbors = Number(sides[j]) + Number(sides[(j + 3) % 4]) + Number(occupied(u, v));
				add(j, 0, [0.32, 0.44, 0.7], 1.47 - neighbors * 0.16);
			}
			for (let j = 0; j < 4; j++) {
				if (sides[j]) continue;
				const k = (j + 1) % 4;
				add(j, 0, walls[j], 0.83);
				add(j, height, walls[j]);
				add(k, height, walls[j]);
				add(k, 0, walls[j], 0.83);
			}
		}
	}
	for (let v = 0; v < points.length / 3; v += 4) indices.push(v, v + 1, v + 2, v, v + 2, v + 3);
	const geometry = new T.BufferGeometry();
	geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3));
	geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
	geometry.setAttribute('centerX', new T.Float32BufferAttribute(centers, 1));
	geometry.setIndex(indices);
	return geometry;
}

export function addClouds(scene, ticks, sun, sky) {
	const wind = { value: 0 };
	const material = new T.ShaderMaterial({
		defines: { SPAN: span.toFixed(1) },
		fragmentShader: `
    varying vec3 dir,light;
    ${sky}
    void main(){
      vec3 ray=normalize(dir);
      float glow=pow(max(0.,dot(sun,ray)),7.);
      vec3 lit=light*mix(vec3(1.),vec3(1.81,1.2,.9),glow);
      float alpha=1.-smoothstep(190.,390.,length(dir));
      // Leave a warm, square sun visible through passing cloud banks.
      float transmission=.05+.21*pow(glow,9.);
      gl_FragColor=vec4(mix(skyAt(ray),lit,(1.-transmission)*alpha),1.);
      #include <colorspace_fragment>
    }`,
		uniforms: { sun: { value: sun }, wind },
		vertexColors: true,
		vertexShader: `
    attribute float centerX;
    uniform float wind;
    varying vec3 dir,light;
    void main(){
      vec3 world=position;
      // Shift whole columns at once, beyond the horizon fade. Repeating
      // the footprint never stretches a face across the sky.
      world.x+=(centerX-wind < -SPAN*.5 ? SPAN : 0.)-wind;
      light=color;
      dir=world-cameraPosition;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`
	});
	const mesh = new T.Mesh(cloudGeometry(), material);
	mesh.name = 'clouds';
	mesh.renderOrder = 1;
	scene.add(mesh);
	ticks.push((t) => {
		wind.value = (t * 0.34) % span;
	});
}
