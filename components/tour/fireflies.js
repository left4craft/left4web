import * as T from 'three';

// A single batch of lights over the flowerbeds. Depth testing lets the leaves
// and lanterns hide them as the camera passes the hedges.
export function fireflies(scene, ticks) {
	let seed = 300;
	function rand() {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	}
	const coords = [];
	for (const side of [-1, 1])
		for (let i = 0; i < 64; i++) {
			const along = 10 + rand() * 13;
			const across = side * (2 + rand() * 7);
			const y = 29.8 + rand() ** 1.5 * 6.8;
			coords.push(along, y, 2.5 + across);
			coords.push(0.5 + across, y, 2.5 + side * along);
		}
	const geometry = new T.BufferGeometry();
	geometry.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
	const material = new T.ShaderMaterial({
		blending: T.AdditiveBlending,
		depthWrite: false,
		fragmentShader: `
      varying float intensity;
      void main(){
        vec2 p=abs(gl_PointCoord-.5)*2.;
        float glow=pow(max(0.,1.-length(p)),3.);
        float core=1.-smoothstep(.10,.16,max(p.x,p.y));
        gl_FragColor=vec4(vec3(1.,.62,.12)*(core*2.8+glow*.55),intensity);
      }`,
		transparent: true,
		uniforms: { resolution: { value: 1 }, time: { value: 0 } },
		vertexShader: `
      uniform float time, resolution;
      varying float intensity;
      void main(){
        float id=position.z*8.32+position.x*3.75;
        float t=time*.53+id;
        vec3 p=position+vec3(cos(t)*.43,sin(t*.7)*.35,sin(t)*.36);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        float d=-mv.z;
        intensity=pow(.54+.46*sin(id*4.+t*1.54),2.)*smoothstep(1.,4.,d)*(1.-smoothstep(12.,25.,d));
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(resolution*.18/max(1.,d),5.,42.);
      }`
	});
	ticks.push((t) => {
		material.uniforms.time.value = t;
	});
	const batch = new T.Points(geometry, material);
	batch.onBeforeRender = (r) => {
		material.uniforms.resolution.value = r.domElement.height;
	};
	scene.add(batch);
}
