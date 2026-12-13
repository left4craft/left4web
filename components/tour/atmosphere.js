import * as T from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { addClouds, cloudBase } from './clouds.js';

export const sunDirection = [-0.884394, 0.466742, 0];
export const reflectionEye = [6, 32, 7];
const sun = new T.Vector3(...sunDirection).normalize();
const vertexShader = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy,0.,1.); }
`;

const sky = `
    uniform vec3 sun;
    vec3 skyAt(vec3 ray) {
      float h = max(0.,ray.y);
      float cosine = max(0.,dot(sun,ray));
      float glow = pow(cosine,11.);
      vec3 horizon = mix(vec3(1.45,1.11,.78),vec3(3.,1.17,.32),glow);
      vec3 sky = mix(vec3(.028,.235,.76),horizon,exp(-7.*h));
      sky+= vec3(.87,.32,.075)*glow*.32;
      float extent = max(abs(ray.z), abs(dot(ray,vec3(sun.y,-sun.x,0.))));
      float disc = (1.-smoothstep(.061,.063,extent))*step(.94,cosine);
      sky += vec3(1.,.48,.09)*(pow(cosine,48.)*1.14+pow(cosine,135.)*2.4);
      return sky+vec3(10.,9.,5.)*disc;
    }`;

function dome(scene) {
	const material = new T.ShaderMaterial({
		depthWrite: false,
		fragmentShader: `
    varying vec3 dir;
    ${sky}
    void main(){
      gl_FragColor=vec4(skyAt(normalize(dir)),1.);
      #include <colorspace_fragment>
    }`,
		side: T.BackSide,
		uniforms: { sun: { value: sun } },
		vertexShader: `
    varying vec3 dir;
    void main(){
      dir = position;
      vec4 clip = projectionMatrix * vec4(mat3(viewMatrix)*position,1.);
      gl_Position=clip.xyww;
    }`
	});
	const mesh = new T.Mesh(new T.BoxGeometry(2, 2, 2), material);
	mesh.frustumCulled = false;
	mesh.renderOrder = 2;
	scene.add(mesh);
}

// The only shadow render happens at startup. This depth stays valid for
// the entire flight, including while looking back at the sun.
function visibility(renderer, scene, size) {
	const camera = new T.OrthographicCamera(-117, 117, 99, -99, 1, 312);
	const origin = new T.Vector3(0, 28, 0);
	camera.position.copy(origin).addScaledVector(sun, 155);
	camera.lookAt(origin);
	const map = new T.WebGLRenderTarget(size, size, {
		depthTexture: new T.DepthTexture(size, size),
		magFilter: T.NearestFilter,
		minFilter: T.NearestFilter
	});
	const hidden = [];
	scene.traverseVisible((obj) => {
		if (obj.isMesh && (obj.material.transparent || obj.material.depthWrite === false)) {
			hidden.push(obj);
			obj.visible = false;
		}
	});
	renderer.setRenderTarget(map);
	renderer.render(scene, camera);
	renderer.setRenderTarget(null);
	for (const o of hidden) o.visible = true;
	return {
		map,
		matrix: new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
	};
}

function reflections(renderer, scene, water) {
	const probe = new T.WebGLCubeRenderTarget(192, {
		generateMipmaps: true,
		minFilter: T.LinearMipmapLinearFilter,
		type: T.HalfFloatType
	});
	const capture = new T.CubeCamera(0.15, 190, probe);
	capture.position.set(...reflectionEye);
	for (const o of water) o.visible = false;
	capture.update(renderer, scene);
	scene.traverse((o) => {
		if (o.material?.name === 'glass') {
			o.material.envMap = probe.texture;
			o.material.combine = T.MixOperation;
			o.material.reflectivity = 0.125;
		}
	});
	water.forEach((o) => {
		o.visible = true;
		o.material.envMap = probe.texture;
		o.material.combine = T.MixOperation;
		o.material.reflectivity = 0.32;
		o.material.onBeforeCompile = (s) => {
			const vars = 'varying vec3 wPos, wNorm;\n';
			s.vertexShader =
				vars +
				s.vertexShader.replace('#include <envmap_vertex>', 'wPos=worldPosition.xyz; wNorm=inverseTransformDirection(transformedNormal,viewMatrix);');
			s.fragmentShader =
				vars +
				s.fragmentShader.replace(
					'#include <envmap_fragment>',
					`
        vec3 eye = normalize(wPos - cameraPosition);
        vec3 n = normalize(wNorm);
        n=normalize(n+(sampledDiffuseColor.r-.42)*vec3(.09,.04,.07));
        vec3 rv=reflect(eye,n);
        vec3 ref = textureCube(envMap,rv).rgb;
        float fresnel = pow(1.-abs(dot(n,eye)),3.);
        outgoingLight=mix(outgoingLight, ref, .16+.6*fresnel);
        outgoingLight+=vec3(2.,1.5,.8)*pow(max(dot(rv,vec3(-.8844,.4667,0.)),0.),96.);
      `
				);
		};
	});
	return probe;
}

const unproject = `
varying vec2 vUv;
uniform sampler2D depth;
uniform vec3 sun;
uniform mat4 invVP;
uniform vec3 eye;
vec3 rayAt(vec2 uv) {
  vec4 pos=invVP*vec4(uv*2.-1.,texture2D(depth,uv).r*2.-1.,1.);
  return pos.xyz/pos.w-eye;
}`;
const shafts =
	unproject +
	`
uniform sampler2D visibilityMap;
uniform mat4 fromSun;
void main(){
  vec3 ray=rayAt(vUv);
  float len=min(length(ray),85.);
  vec3 start=(fromSun*vec4(eye,1.)).xyz*.5+.5;
  vec3 delta=(fromSun*vec4(normalize(ray)*len,0.)).xyz*.5;
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float density=0.;
  for (int i=0;i<STEPS;i++){
    float f=(float(i)+noise)/float(STEPS);
    vec3 p=start+delta*f;
    float lit=step(p.z-.00028,texture2D(visibilityMap,p.xy).r);
    density+=lit*(1.-.42*f);
  }
  gl_FragColor=vec4(density/float(STEPS)*len/85.,0.,0.,1.);
}`;

const compose =
	unproject +
	`
uniform sampler2D hdr, scatter;
uniform vec2 texel;
vec3 halo(float level){
  vec2 d=exp2(level)*texel*.5;
  vec3 c=textureLod(hdr,vUv+vec2(d.x,d.y),level).rgb
        +textureLod(hdr,vUv+vec2(-d.x,d.y),level).rgb
        +textureLod(hdr,vUv+vec2(-d.x,-d.y),level).rgb
        +textureLod(hdr,vUv+vec2(d.x,-d.y),level).rgb;
  return c*.25;
}
void main(){
  vec3 ray=rayAt(vUv);
  // Use the sky's fog and shaft attenuation for the entire cloud layer.
  float dist=eye.y+ray.y > ${cloudBase - 1}. ? 500. : length(ray);
  float angle=max(0.,dot(normalize(ray),sun));
  vec3 c=textureLod(hdr,vUv,0.).rgb;
  vec3 b=halo(2.)*.23 + halo(3.)*.29 + halo(4.)*.28 + halo(5.)*.2;
  c+= max(b-.42,0.)*.24;
  float beam=texture2D(scatter,vUv).r;
  float scatterGain = .078 + .62*pow(angle,8.)+2.1*pow(angle,38.);
  float extinction = 1.-exp(-min(dist,90.)*.0026);
  vec3 fog=mix(vec3(.20,.32,.53),vec3(.96,.47,.13),pow(angle,4.));
  c=mix(c,fog,extinction*(1.-smoothstep(85.,160.,dist)));
  c+=vec3(1.,.46,.10)*scatterGain*beam*(dist>250.?.26:1.);
  c+=vec3(1.,.44,.15)*pow(angle,55.)*.105;
  // Filmic shoulder retains color in the sky and detail in stone.
  float shade=max(smoothstep(64.,83.,-eye.x),smoothstep(45.,54.,eye.x));
  c*=1.04+shade*.66;
  c+=vec3(.088,.085,.06)*sqrt(max(vec3(0.),c))*(1.-smoothstep(.1,.42,max(c.r,max(c.g,c.b))));
  c=mix(c*vec3(.84,.99,1.19),c*vec3(1.13,1.,.82),smoothstep(.0,.43,dot(c,vec3(.28,.6,.12))));
  c = c*(2.13*c+.084)/(c*(2.01*c+.69)+.179);
  c = mix(vec3(dot(c,vec3(.24,.66,.1))),c,1.11);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;

export function atmosphere(renderer, scene, camera, ticks, low, resources) {
	dome(scene);
	const water = [];
	scene.traverse((o) => {
		if (o.isMesh && o.material.name?.startsWith('water')) water.push(o);
	});
	const hdrAvailable = renderer.extensions.has('EXT_color_buffer_float');
	const shadows = hdrAvailable && visibility(renderer, scene, low ? 1024 : 2048);
	if (shadows) {
		resources.add(shadows.map);
		resources.add(reflections(renderer, scene, water));
	}
	// Drifting clouds should neither freeze in the probe nor block the static sun map.
	addClouds(scene, ticks, sun, sky);
	if (!hdrAvailable) {
		scene.fog = new T.FogExp2(0xffdcaf, 0.006);
		return { draw: () => renderer.render(scene, camera), resize() {} };
	}
	const { map, matrix } = shadows;
	const samples = low ? 0 : Math.min(renderer.capabilities.maxSamples, 4);
	// Only the final scene has multisample coverage. Keep an ordinary alpha
	// test for the single-sample light probe, shadow texture and mobile path.
	// Coverage keeps small leaf holes from switching entire pixels on/off.
	if (samples > 1) {
		const leaves = new Set();
		scene.traverse((o) => {
			if (o.isMesh && o.material.name === 'cutout') leaves.add(o.material);
		});
		for (const material of leaves) {
			material.alphaToCoverage = true;
			material.alphaTest = 0;
			material.needsUpdate = true;
		}
	}
	const frame = new T.WebGLRenderTarget(1, 1, {
		depthTexture: new T.DepthTexture(1, 1),
		generateMipmaps: true,
		minFilter: T.LinearMipmapLinearFilter,
		samples,
		type: T.HalfFloatType
	});
	const volume = new T.WebGLRenderTarget(1, 1, { depthBuffer: false, format: T.RedFormat });
	const invVP = new T.Matrix4();
	const texel = new T.Vector2();
	const uniforms = {
		depth: { value: frame.depthTexture },
		eye: { value: camera.position },
		fromSun: { value: matrix },
		hdr: { value: frame.texture },
		invVP: { value: invVP },
		scatter: { value: volume.texture },
		sun: { value: sun },
		texel: { value: texel },
		visibilityMap: { value: map.depthTexture }
	};
	const pass = (fragmentShader) =>
		new FullScreenQuad(
			new T.ShaderMaterial({
				defines: { STEPS: low ? 18 : 42 },
				depthTest: false,
				depthWrite: false,
				fragmentShader,
				uniforms,
				vertexShader
			})
		);
	const rays = pass(shafts);
	const final = pass(compose);
	for (const resource of [frame, volume, rays, final, rays.material, final.material]) resources.add(resource);
	return {
		draw() {
			renderer.setRenderTarget(frame);
			renderer.render(scene, camera);
			invVP.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
			renderer.setRenderTarget(volume);
			rays.render(renderer);
			renderer.setRenderTarget(null);
			final.render(renderer);
		},
		resize(w, h) {
			texel.set(1 / w, 1 / h);
			frame.setSize(w, h);
			volume.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
		}
	};
}
