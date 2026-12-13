import * as T from 'three';
import { atmosphere } from './atmosphere.js';
import { partition } from './chunks.js';
import { populate } from './details.js';
import { fireflies } from './fireflies.js';
import { loadGeometry } from './geometry.js';
import { lighting, texture } from './lighting.js';
import { loadBlocks } from './tiles.js';

const yieldTask = () => globalThis.scheduler?.yield?.() ?? new Promise((resolve) => setTimeout(resolve, 0));

// Bilinear filtering over a single screen pixel at texel edges. Preserve the
// flat interior of every enlarged texel and the original mip footprint.
const atlasFragment = `
  vec2 dim = vec2(textureSize(map, 0));
  vec2 pixel = vMapUv * dim;
  vec2 edge = floor(pixel + .5);
  vec2 footprint = clamp(fwidth(pixel), .001, 1.);
  vec2 uv = (edge + clamp((pixel-edge)/footprint, -.5, .5))/dim;
  vec4 sampledDiffuseColor = textureGrad(map, uv, dFdx(vMapUv), dFdy(vMapUv));
  diffuseColor *= sampledDiffuseColor;
`;

function filterAtlas(shader) {
	// On partially covered MSAA pixels the center can fall outside a
	// triangle. Keep lightmap sampling on a covered point of this face,
	// so grazing edges cannot pull irradiance from the next UV island.
	for (const stage of ['vertex', 'fragment']) {
		const key = `${stage}Shader`;
		const chunk = `uv_pars_${stage}`;
		shader[key] = shader[key].replace(
			`#include <${chunk}>`,
			T.ShaderChunk[chunk].replace('varying vec2 vLightMapUv', 'centroid varying vec2 vLightMapUv')
		);
	}
	shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', atlasFragment);
}

export async function world(canvas, { onProgress, signal, compact = false } = {}) {
	signal?.throwIfAborted();
	const renderer = new T.WebGLRenderer({ alpha: false, canvas });
	const scene = new T.Scene();
	const resources = new Set();
	const destroy = () => {
		scene.traverse(({ geometry, material }) => {
			if (!material) return;
			resources.add(geometry);
			resources.add(material);
			if (material.map) resources.add(material.map);
			if (material.lightMap) resources.add(material.lightMap);
		});
		for (const resource of resources) {
			resource.image?.close?.();
			resource.dispose();
		}
		scene.clear();
		resources.clear();
		renderer.dispose();
	};
	try {
		// Assign 88% by approximate transfer size, reserving the final tenth
		// of each file for decompression and decoding. Scene preparation and
		// the one-time shadow and reflection renders use the remaining 12%.
		let completed = 0;
		async function track(weight, load) {
			let last = 0;
			function advance(fraction) {
				if (signal?.aborted) return;
				completed += (fraction - last) * weight;
				last = fraction;
				onProgress?.(completed / 100);
			}
			const result = await load((downloaded) => advance(0.9 * downloaded));
			advance(1);
			return result;
		}
		onProgress?.(0);
		scene.background = new T.Color(0x8ccbf7);
		const camera = new T.PerspectiveCamera(55, 1, 0.15, 500);
		const ticks = [];
		const [model, blocks, sulfur, fluids, lightmaps] = await Promise.all([
			track(8, (report) => loadGeometry(report, signal)),
			track(5, (report) => loadBlocks(report, signal)),
			track(1, () => texture('sulfur.png', signal)),
			track(2, () => populate(scene, ticks, signal)),
			lighting(track, signal)
		]);
		signal?.throwIfAborted();
		sulfur.wrapS = sulfur.wrapT = T.RepeatWrapping;
		sulfur.anisotropy = blocks.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
		const hub = new T.Group();
		for (const { name, arrays, index } of model.parts) {
			const geo = new T.BufferGeometry();
			for (const [key, array] of Object.entries(arrays)) geo.setAttribute(key, new T.BufferAttribute(array, key.startsWith('uv') ? 2 : 3));
			geo.setIndex(new T.BufferAttribute(index, 1));
			const map = name === 'sulfur' ? sulfur : blocks;
			const params = { map: fluids[name] ?? map };
			if (lightmaps[name]) {
				params.lightMap = lightmaps[name];
				params.lightMapIntensity = Math.PI * 2;
			}
			if (name === 'cutout' || name === 'emissive') {
				params.side = T.DoubleSide;
				params.alphaTest = 0.5;
			}
			if (name === 'glass' || name.startsWith('water')) {
				params.side = T.DoubleSide;
				params.transparent = true;
				params.depthWrite = false;
			}
			// At a block junction, the back of a two-sided face must lose to the
			// neighboring solid, including when the adjoining face is only a slab.
			if (params.side === T.DoubleSide) {
				params.polygonOffset = true;
				params.polygonOffsetUnits = params.transparent ? 4 : name === 'cutout' ? 3 : 2;
			}
			if (name.startsWith('water')) {
				params.color = 0x40b8ed;
				params.opacity = 0.69;
			}
			if (name.startsWith('lava')) params.color = new T.Color().setScalar(3);
			const o = new T.Mesh(geo, new T.MeshBasicMaterial(params));
			o.quaternion.fromArray(model.rotation);
			// Sort entire hub-wide streams consistently through camera turns.
			if (params.transparent) o.renderOrder = name === 'glass' ? 3 : name === 'water' ? 2 : 1;
			hub.add(o);
			// Fluid animations have separate textures and UV transforms.
			if (!fluids[name]) o.material.onBeforeCompile = filterAtlas;
			if (name.startsWith('opaque'))
				o.material.onBeforeCompile = (s) => {
					filterAtlas(s);
					// The mine sign is silhouetted against the lava. A soft local bounce
					// on the rock and wood keeps its original dark lettering legible.
					s.vertexShader =
						'varying float bounce;\n' +
						s.vertexShader.replace(
							'#include <begin_vertex>',
							`
        #include <begin_vertex>
        vec3 offset=(modelMatrix*vec4(position,1.)).xyz-vec3(-14.5,10.83,-68.5);
        bounce=max(0.,1.-dot(offset,offset)*.64);
      `
						);
					s.fragmentShader =
						'varying float bounce;\n' +
						s.fragmentShader.replace(
							'#include <aomap_fragment>',
							`
        #include <aomap_fragment>
        reflectedLight.indirectDiffuse+=vec3(.97,.68,.45)*bounce;
      `
						);
				};
			if (name === 'emissive')
				o.material.onBeforeCompile = (s) => {
					s.fragmentShader = s.fragmentShader.replace(
						'#include <map_fragment>',
						`
        ${atlasFragment}
        float power=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b);
        diffuseColor.rgb*=.6+2.9*smoothstep(.25,.88,power);
      `
					);
				};
			o.material.name = name;
		}
		partition(hub);
		scene.add(hub);
		onProgress?.(0.92);
		// On browsers without worker rendering, yield between the largest GPU uploads.
		if (typeof window !== 'undefined') {
			for (const map of new Set([blocks, ...Object.values(lightmaps)])) {
				await yieldTask();
				signal?.throwIfAborted();
				renderer.initTexture(map);
			}
			await yieldTask();
			signal?.throwIfAborted();
		}
		const effects = atmosphere(renderer, scene, camera, ticks, compact, resources);
		fireflies(scene, ticks);
		// Only the camera, textures and shader uniforms animate.
		scene.updateMatrixWorld();
		scene.matrixWorldAutoUpdate = false;
		const resize = (width, height) => {
			camera.aspect = width / height;
			camera.updateProjectionMatrix();
			renderer.setSize(width, height, false);
			effects.resize(width, height);
		};
		const render = (eye, look, fov = 55, t = 0) => {
			camera.position.fromArray(eye);
			camera.lookAt(...look);
			camera.fov = fov;
			camera.updateProjectionMatrix();
			for (const tick of ticks) tick(t);
			effects.draw();
		};
		onProgress?.(1);
		return { camera, destroy, render, renderer, resize, resources, scene };
	} catch (error) {
		destroy();
		throw error;
	}
}
