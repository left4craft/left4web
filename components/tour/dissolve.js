import { FramebufferTexture, LinearFilter, RGBFormat, ShaderMaterial } from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { sight } from './camera.js';

// Capture the outgoing view once and reuse it through the dissolve.
export function createDissolve({ renderer, render, resources }) {
	let texture, active;
	const uniforms = { amount: { value: 0 }, image: { value: null }, ratio: { value: 1 } };
	const pass = new FullScreenQuad(
		new ShaderMaterial({
			depthTest: false,
			depthWrite: false,
			fragmentShader: `
      uniform sampler2D image;
      uniform float amount,ratio;
      varying vec2 p;
      void main(){
        vec2 cell=floor((p-.5)*vec2(ratio,1.)*52.);
        float rank=fract(52.982*fract(dot(cell,vec2(.06711056,.00583715))));
        float d=length((p-.5)*vec2(ratio,1.))/length(vec2(ratio,1.));
        float mask=smoothstep(.42*d+rank*.1,.42*d+rank*.1+.24,amount*.56);
        vec3 rgb=texture2D(image,(p-.5)*(1.-.06*amount)+.5).rgb;
        gl_FragColor=vec4(rgb,1.-mask);
      }
    `,
			transparent: true,
			uniforms,
			vertexShader: `
      varying vec2 p;
      void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}
    `
		})
	);
	resources.add(pass);
	resources.add(pass.material);
	return (pose, cut, time) => {
		if (cut) {
			const { width, height } = renderer.domElement;
			if (!texture || texture.image.width !== width || texture.image.height !== height) {
				if (texture) {
					resources.delete(texture);
					texture.dispose();
				}
				texture = new FramebufferTexture(width, height);
				resources.add(texture);
				// The canvas has alpha disabled. WebGL cannot copy its RGB
				// framebuffer into an RGBA texture for the outgoing image.
				texture.format = RGBFormat;
				texture.internalFormat = 'RGB8';
				texture.minFilter = texture.magFilter = LinearFilter;
				uniforms.image.value = texture;
				uniforms.ratio.value = width / height;
				active = null;
			}
			if (active !== cut.index) {
				render(...sight(cut.previous), time);
				renderer.copyFramebufferToTexture(texture);
				active = cut.index;
			}
		} else active = null;
		render(...sight(pose), time);
		if (cut) {
			uniforms.amount.value = cut.amount;
			const clear = renderer.autoClear;
			renderer.autoClear = false;
			pass.render(renderer);
			renderer.autoClear = clear;
		}
	};
}
