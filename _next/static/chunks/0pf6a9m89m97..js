(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,36975,e=>{"use strict";var t=e.i(90072),i=e.i(8560);let a={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var r=e.i(38671);class o extends r.Pass{constructor(e,i="tDiffuse"){super(),this.textureID=i,this.uniforms=null,this.material=null,e instanceof t.ShaderMaterial?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=t.UniformsUtils.clone(e.uniforms),this.material=new t.ShaderMaterial({name:void 0!==e.name?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new r.FullScreenQuad(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?e.setRenderTarget(null):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)),this._fsQuad.render(e)}dispose(){this.material.dispose(),this._fsQuad.dispose()}}var s=r;class n extends s.Pass{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){let a,r,o=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0),this.inverse?(a=0,r=1):(a=1,r=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(o.REPLACE,o.REPLACE,o.REPLACE),s.buffers.stencil.setFunc(o.ALWAYS,a,0xffffffff),s.buffers.stencil.setClear(r),s.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(o.EQUAL,1,0xffffffff),s.buffers.stencil.setOp(o.KEEP,o.KEEP,o.KEEP),s.buffers.stencil.setLocked(!0)}}class l extends s.Pass{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class h{constructor(e,i){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),void 0===i){const a=e.getSize(new t.Vector2);this._width=a.width,this._height=a.height,(i=new t.WebGLRenderTarget(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:t.HalfFloatType})).texture.name="EffectComposer.rt1"}else this._width=i.width,this._height=i.height;this.renderTarget1=i,this.renderTarget2=i.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new o(a),this.copyPass.material.blending=t.NoBlending,this.timer=new t.Timer}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);-1!==t&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),void 0===e&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),i=!1;for(let t=0,a=this.passes.length;t<a;t++){let a=this.passes[t];if(!1!==a.enabled){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),a.needsSwap){if(i){let t=this.renderer.getContext(),i=this.renderer.state.buffers.stencil;i.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),i.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}void 0!==n&&(a instanceof n?i=!0:a instanceof l&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(void 0===e){let i=this.renderer.getSize(new t.Vector2);this._pixelRatio=this.renderer.getPixelRatio(),this._width=i.width,this._height=i.height,(e=this.renderTarget1.clone()).setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let i=this._width*this._pixelRatio,a=this._height*this._pixelRatio;this.renderTarget1.setSize(i,a),this.renderTarget2.setSize(i,a);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(i,a)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}var d=r;let u={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:"x",SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new t.Vector2},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new t.Matrix4},cameraProjectionMatrixInverse:{value:new t.Matrix4},cameraWorldMatrix:{value:new t.Matrix4},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new t.Vector3(-1,-1,-1)},sceneBoxMax:{value:new t.Vector3(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif

		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).DEPTH_SWIZZLING;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).DEPTH_SWIZZLING;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}

		void main() {
			float depth = getDepth(vUv.xy);

			#ifdef USE_REVERSED_DEPTH_BUFFER
				if (depth <= 0.0) {
					discard;
					return;
				}
			#else
				if (depth >= 1.0) {
					discard;
					return;
				}
			#endif
			
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {

				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w);
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				vec3 viewDir = normalize(-viewPos.xyz);
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));

				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));

				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},c={name:"GTAODepthShader",defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},f={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`},p={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:m(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new t.Vector2},cameraProjectionMatrixInverse:{value:new t.Matrix4},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;

		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
		#if DEPTH_VALUE_SOURCE == 1
			return textureLod(tDepth, uv.xy, 0.0).a;
		#else
			return textureLod(tDepth, uv.xy, 0.0).r;
		#endif
		}

		float fetchDepth(const ivec2 uv) {
			#if DEPTH_VALUE_SOURCE == 1
				return texelFetch(tDepth, uv.xy, 0).a;
			#else
				return texelFetch(tDepth, uv.xy, 0).r;
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);

			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;

			denoised += w * neighborColor;
			totalWeight += w;
		}

		void main() {
			float depth = getDepth(vUv.xy);
			vec3 viewNormal = getViewNormal(vUv);
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);

			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}

			if (totalWeight > 0.) {
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function m(e,i,a){let r=function(e,i,a){let r=[];for(let o=0;o<e;o++){let s=2*Math.PI*i*o/e,n=Math.pow(o/(e-1),a);r.push(new t.Vector3(Math.cos(s),Math.sin(s),n))}return r}(e,i,a),o="vec3[SAMPLES](";for(let t=0;t<e;t++){let i=r[t];o+=`vec3(${i.x}, ${i.y}, ${i.z})${t<e-1?",":")"}`}return o}class v{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(256*e.random());this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[255&e];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let i,a,r,o,s,n=.5*(Math.sqrt(3)-1)*(e+t),l=Math.floor(e+n),h=Math.floor(t+n),d=(3-Math.sqrt(3))/6,u=(l+h)*d,c=e-(l-u),f=t-(h-u);c>f?(o=1,s=0):(o=0,s=1);let p=c-o+d,m=f-s+d,v=c-1+2*d,g=f-1+2*d,w=255&l,x=255&h,M=this.perm[w+this.perm[x]]%12,y=this.perm[w+o+this.perm[x+s]]%12,S=this.perm[w+1+this.perm[x+1]]%12,T=.5-c*c-f*f;T<0?i=0:(T*=T,i=T*T*this._dot(this.grad3[M],c,f));let b=.5-p*p-m*m;b<0?a=0:(b*=b,a=b*b*this._dot(this.grad3[y],p,m));let P=.5-v*v-g*g;return P<0?r=0:(P*=P,r=P*P*this._dot(this.grad3[S],v,g)),70*(i+a+r)}noise3d(e,t,i){let a,r,o,s,n,l,h,d,u,c,f=1/3*(e+t+i),p=Math.floor(e+f),m=Math.floor(t+f),v=Math.floor(i+f),g=1/6*(p+m+v),w=e-(p-g),x=t-(m-g),M=i-(v-g);w>=x?x>=M?(n=1,l=0,h=0,d=1,u=1,c=0):(w>=M?(n=1,l=0,h=0):(n=0,l=0,h=1),d=1,u=0,c=1):x<M?(n=0,l=0,h=1,d=0,u=1,c=1):w<M?(n=0,l=1,h=0,d=0,u=1,c=1):(n=0,l=1,h=0,d=1,u=1,c=0);let y=w-n+1/6,S=x-l+1/6,T=M-h+1/6,b=w-d+1/6*2,P=x-u+1/6*2,C=M-c+1/6*2,E=w-1+1/6*3,_=x-1+1/6*3,A=M-1+1/6*3,D=255&p,R=255&m,U=255&v,I=this.perm[D+this.perm[R+this.perm[U]]]%12,N=this.perm[D+n+this.perm[R+l+this.perm[U+h]]]%12,z=this.perm[D+d+this.perm[R+u+this.perm[U+c]]]%12,L=this.perm[D+1+this.perm[R+1+this.perm[U+1]]]%12,G=.6-w*w-x*x-M*M;G<0?a=0:(G*=G,a=G*G*this._dot3(this.grad3[I],w,x,M));let F=.6-y*y-S*S-T*T;F<0?r=0:(F*=F,r=F*F*this._dot3(this.grad3[N],y,S,T));let B=.6-b*b-P*P-C*C;B<0?o=0:(B*=B,o=B*B*this._dot3(this.grad3[z],b,P,C));let V=.6-E*E-_*_-A*A;return V<0?s=0:(V*=V,s=V*V*this._dot3(this.grad3[L],E,_,A)),32*(a+r+o+s)}noise4d(e,t,i,a){let r,o,s,n,l,h=this.grad4,d=this.simplex,u=this.perm,c=(5-Math.sqrt(5))/20,f=(Math.sqrt(5)-1)/4*(e+t+i+a),p=Math.floor(e+f),m=Math.floor(t+f),v=Math.floor(i+f),g=Math.floor(a+f),w=(p+m+v+g)*c,x=e-(p-w),M=t-(m-w),y=i-(v-w),S=a-(g-w),T=32*(x>M)+16*(x>y)+8*(M>y)+4*(x>S)+2*(M>S)+ +(y>S),b=+(d[T][0]>=3),P=+(d[T][1]>=3),C=+(d[T][2]>=3),E=+(d[T][3]>=3),_=+(d[T][0]>=2),A=+(d[T][1]>=2),D=+(d[T][2]>=2),R=+(d[T][3]>=2),U=+(d[T][0]>=1),I=+(d[T][1]>=1),N=+(d[T][2]>=1),z=+(d[T][3]>=1),L=x-b+c,G=M-P+c,F=y-C+c,B=S-E+c,V=x-_+2*c,O=M-A+2*c,k=y-D+2*c,H=S-R+2*c,j=x-U+3*c,W=M-I+3*c,X=y-N+3*c,Z=S-z+3*c,Y=x-1+4*c,q=M-1+4*c,K=y-1+4*c,Q=S-1+4*c,$=255&p,J=255&m,ee=255&v,et=255&g,ei=u[$+u[J+u[ee+u[et]]]]%32,ea=u[$+b+u[J+P+u[ee+C+u[et+E]]]]%32,er=u[$+_+u[J+A+u[ee+D+u[et+R]]]]%32,eo=u[$+U+u[J+I+u[ee+N+u[et+z]]]]%32,es=u[$+1+u[J+1+u[ee+1+u[et+1]]]]%32,en=.6-x*x-M*M-y*y-S*S;en<0?r=0:(en*=en,r=en*en*this._dot4(h[ei],x,M,y,S));let el=.6-L*L-G*G-F*F-B*B;el<0?o=0:(el*=el,o=el*el*this._dot4(h[ea],L,G,F,B));let eh=.6-V*V-O*O-k*k-H*H;eh<0?s=0:(eh*=eh,s=eh*eh*this._dot4(h[er],V,O,k,H));let ed=.6-j*j-W*W-X*X-Z*Z;ed<0?n=0:(ed*=ed,n=ed*ed*this._dot4(h[eo],j,W,X,Z));let eu=.6-Y*Y-q*q-K*K-Q*Q;return eu<0?l=0:(eu*=eu,l=eu*eu*this._dot4(h[es],Y,q,K,Q)),27*(r+o+s+n+l)}_dot(e,t,i){return e[0]*t+e[1]*i}_dot3(e,t,i,a){return e[0]*t+e[1]*i+e[2]*a}_dot4(e,t,i,a,r){return e[0]*t+e[1]*i+e[2]*a+e[3]*r}}class g extends d.Pass{constructor(e,i,r=512,o=512,s,n,l){super(),this.width=r,this.height=o,this.clear=!0,this.camera=i,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=function(e=5){let i=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),a=function(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),i=t*t,a=Array(i).fill(0),r=Math.floor(t/2),o=t-1;for(let e=1;e<=i;){if(-1===r&&o===t?(o=t-2,r=0):(o===t&&(o=0),r<0&&(r=t-1)),0!==a[r*t+o]){o-=2,r++;continue}a[r*t+o]=e++,o++,r--}return a}(i),r=a.length,o=new Uint8Array(4*r);for(let e=0;e<r;++e){let i=2*Math.PI*a[e]/r,s=new t.Vector3(Math.cos(i),Math.sin(i),0).normalize();o[4*e]=(.5*s.x+.5)*255,o[4*e+1]=(.5*s.y+.5)*255,o[4*e+2]=127,o[4*e+3]=255}let s=new t.DataTexture(o,i,i);return s.wrapS=t.RepeatWrapping,s.wrapT=t.RepeatWrapping,s.needsUpdate=!0,s}(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new t.WebGLRenderTarget(this.width,this.height,{type:t.HalfFloatType}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new t.ShaderMaterial({defines:Object.assign({},u.defines),uniforms:t.UniformsUtils.clone(u.uniforms),vertexShader:u.vertexShader,fragmentShader:u.fragmentShader,blending:t.NoBlending,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new t.MeshNormalMaterial,this.normalMaterial.blending=t.NoBlending,this.pdMaterial=new t.ShaderMaterial({defines:Object.assign({},p.defines),uniforms:t.UniformsUtils.clone(p.uniforms),vertexShader:p.vertexShader,fragmentShader:p.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new t.ShaderMaterial({defines:Object.assign({},c.defines),uniforms:t.UniformsUtils.clone(c.uniforms),vertexShader:c.vertexShader,fragmentShader:c.fragmentShader,blending:t.NoBlending}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new t.ShaderMaterial({uniforms:t.UniformsUtils.clone(a.uniforms),vertexShader:a.vertexShader,fragmentShader:a.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:t.DstColorFactor,blendDst:t.ZeroFactor,blendEquation:t.AddEquation,blendSrcAlpha:t.DstAlphaFactor,blendDstAlpha:t.ZeroFactor,blendEquationAlpha:t.AddEquation}),this.blendMaterial=new t.ShaderMaterial({uniforms:t.UniformsUtils.clone(f.uniforms),vertexShader:f.vertexShader,fragmentShader:f.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:t.CustomBlending,blendSrc:t.DstColorFactor,blendDst:t.ZeroFactor,blendEquation:t.AddEquation,blendSrcAlpha:t.DstAlphaFactor,blendDstAlpha:t.ZeroFactor,blendEquationAlpha:t.AddEquation}),this._fsQuad=new d.FullScreenQuad(null),this._originalClearColor=new t.Color,this.setGBuffer(s?s.depthTexture:void 0,s?s.normalTexture:void 0),void 0!==n&&this.updateGtaoMaterial(n),void 0!==l&&this.updatePdMaterial(l)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,i){void 0!==e?(this.depthTexture=e,this.normalTexture=i,this._renderGBuffer=!1):(this.depthTexture=new t.DepthTexture,this.depthTexture.format=t.DepthStencilFormat,this.depthTexture.type=t.UnsignedInt248Type,this.normalRenderTarget=new t.WebGLRenderTarget(this.width,this.height,{minFilter:t.NearestFilter,magFilter:t.NearestFilter,type:t.HalfFloatType,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0);let a=+!!this.normalTexture,r=this.depthTexture===this.normalTexture?"w":"x";this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=a,this.gtaoMaterial.defines.DEPTH_SWIZZLING=r,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=a,this.pdMaterial.defines.DEPTH_SWIZZLING=r,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=1!==this.gtaoMaterial.defines.SCENE_CLIP_BOX,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=0===this.gtaoMaterial.defines.SCENE_CLIP_BOX,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){void 0!==e.radius&&(this.gtaoMaterial.uniforms.radius.value=e.radius),void 0!==e.distanceExponent&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),void 0!==e.thickness&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),void 0!==e.distanceFallOff&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),void 0!==e.scale&&(this.gtaoMaterial.uniforms.scale.value=e.scale),void 0!==e.samples&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),void 0!==e.screenSpaceRadius&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;void 0!==e.lumaPhi&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),void 0!==e.depthPhi&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),void 0!==e.normalPhi&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),void 0!==e.radius&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),void 0!==e.radiusExponent&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),void 0!==e.rings&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),void 0!==e.samples&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=m(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,i,a){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,0xffffff,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,0xffffff,1),this.output){case g.OUTPUT.Off:break;case g.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=a.texture,this.copyMaterial.blending=t.NoBlending,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:i);break;case g.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=t.NoBlending,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:i);break;case g.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=t.NoBlending,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:i);break;case g.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:i);break;case g.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=t.NoBlending,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:i);break;case g.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=a.texture,this.copyMaterial.blending=t.NoBlending,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:i),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:i);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}_renderPass(e,t,i,a,r){e.getClearColor(this._originalClearColor);let o=e.getClearAlpha(),s=e.autoClear;e.setRenderTarget(i),e.autoClear=!1,null!=a&&(e.setClearColor(a),e.setClearAlpha(r||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=s,e.setClearColor(this._originalClearColor),e.setClearAlpha(o)}_renderOverride(e,t,i,a,r){e.getClearColor(this._originalClearColor);let o=e.getClearAlpha(),s=e.autoClear;e.setRenderTarget(i),e.autoClear=!1,a=t.clearColor||a,r=t.clearAlpha||r,null!=a&&(e.setClearColor(a),e.setClearAlpha(r||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=s,e.setClearColor(this._originalClearColor),e.setClearAlpha(o)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let i=new v,a=new Uint8Array(e*e*4);for(let t=0;t<e;t++)for(let r=0;r<e;r++){let o=t,s=r;a[(t*e+r)*4]=(.5*i.noise(o,s)+.5)*255,a[(t*e+r)*4+1]=(.5*i.noise(o+e,s)+.5)*255,a[(t*e+r)*4+2]=(.5*i.noise(o,s+e)+.5)*255,a[(t*e+r)*4+3]=(.5*i.noise(o+e,s+e)+.5)*255}let r=new t.DataTexture(a,e,e,t.RGBAFormat,t.UnsignedByteType);return r.wrapS=t.RepeatWrapping,r.wrapT=t.RepeatWrapping,r.needsUpdate=!0,r}}g.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var w=r;let x={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class M extends w.Pass{constructor(){super(),this.isOutputPass=!0,this.uniforms=t.UniformsUtils.clone(x.uniforms),this.material=new t.RawShaderMaterial({name:x.name,uniforms:this.uniforms,vertexShader:x.vertexShader,fragmentShader:x.fragmentShader}),this._fsQuad=new w.FullScreenQuad(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,i,a){this.uniforms.tDiffuse.value=a.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},t.ColorManagement.getTransfer(this._outputColorSpace)===t.SRGBTransfer&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===t.LinearToneMapping?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===t.ReinhardToneMapping?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===t.CineonToneMapping?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===t.ACESFilmicToneMapping?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===t.AgXToneMapping?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===t.NeutralToneMapping?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===t.CustomToneMapping&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),!0===this.renderToScreen?e.setRenderTarget(null):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)),this._fsQuad.render(e)}dispose(){this.material.dispose(),this._fsQuad.dispose()}}var y=r;class S extends y.Pass{constructor(e,i,a=null,r=null,o=null){super(),this.scene=e,this.camera=i,this.overrideMaterial=a,this.clearColor=r,this.clearAlpha=o,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new t.Color}render(e,t,i){let a,r,o=e.autoClear;e.autoClear=!1,null!==this.overrideMaterial&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),null!==this.clearColor&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),null!==this.clearAlpha&&(a=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),!0==this.clearDepth&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),!0===this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),null!==this.clearColor&&e.setClearColor(this._oldClearColor),null!==this.clearAlpha&&e.setClearAlpha(a),null!==this.overrideMaterial&&(this.scene.overrideMaterial=r),e.autoClear=o}}var T=t;let b=new T.Vector3;function P(e,t,i,a,r,o){let s=2*Math.PI*r/4,n=Math.max(o-2*r,0),l=Math.PI/4;b.copy(t),b[a]=0,b.normalize();let h=.5*s/(s+n),d=1-b.angleTo(e)/l;return 1===Math.sign(b[i])?d*h:n/(s+n)+h+h*(1-d)}class C extends T.BoxGeometry{constructor(e=1,t=1,i=1,a=2,r=.1){const o=2*a+1;if(r=Math.min(e/2,t/2,i/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:i,segments:a,radius:r},1===o)return;const s=this.toNonIndexed();this.index=null,this.attributes.position=s.attributes.position,this.attributes.normal=s.attributes.normal,this.attributes.uv=s.attributes.uv;const n=new T.Vector3,l=new T.Vector3,h=new T.Vector3(e,t,i).divideScalar(2).subScalar(r),d=this.attributes.position.array,u=this.attributes.normal.array,c=this.attributes.uv.array,f=d.length/6,p=new T.Vector3,m=.5/o;for(let a=0,o=0;a<d.length;a+=3,o+=2)switch(n.fromArray(d,a),l.copy(n),l.x-=Math.sign(l.x)*m,l.y-=Math.sign(l.y)*m,l.z-=Math.sign(l.z)*m,l.normalize(),d[a+0]=h.x*Math.sign(n.x)+l.x*r,d[a+1]=h.y*Math.sign(n.y)+l.y*r,d[a+2]=h.z*Math.sign(n.z)+l.z*r,u[a+0]=l.x,u[a+1]=l.y,u[a+2]=l.z,Math.floor(a/f)){case 0:p.set(1,0,0),c[o+0]=P(p,l,"z","y",r,i),c[o+1]=1-P(p,l,"y","z",r,t);break;case 1:p.set(-1,0,0),c[o+0]=1-P(p,l,"z","y",r,i),c[o+1]=1-P(p,l,"y","z",r,t);break;case 2:p.set(0,1,0),c[o+0]=1-P(p,l,"x","z",r,e),c[o+1]=P(p,l,"z","x",r,i);break;case 3:p.set(0,-1,0),c[o+0]=1-P(p,l,"x","z",r,e),c[o+1]=1-P(p,l,"z","x",r,i);break;case 4:p.set(0,0,1),c[o+0]=1-P(p,l,"x","y",r,e),c[o+1]=1-P(p,l,"y","x",r,t);break;case 5:p.set(0,0,-1),c[o+0]=P(p,l,"x","y",r,e),c[o+1]=1-P(p,l,"y","x",r,t)}}static fromJSON(e){return new C(e.width,e.height,e.depth,e.segments,e.radius)}}function E(e,i=!1){let a=null!==e[0].index,r=new Set(Object.keys(e[0].attributes)),o=new Set(Object.keys(e[0].morphAttributes)),s={},n={},l=e[0].morphTargetsRelative,h=new t.BufferGeometry,d=0;for(let t=0;t<e.length;++t){let u=e[t],c=0;if(a!==(null!==u.index))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let e in u.attributes){if(!r.has(e))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+'. All geometries must have compatible attributes; make sure "'+e+'" attribute exists among all geometries, or in none of them.'),null;void 0===s[e]&&(s[e]=[]),s[e].push(u.attributes[e]),c++}if(c!==r.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". Make sure all geometries have the same number of attributes."),null;if(l!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let e in u.morphAttributes){if(!o.has(e))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+".  .morphAttributes must be consistent throughout all geometries."),null;void 0===n[e]&&(n[e]=[]),n[e].push(u.morphAttributes[e])}if(i){let e;if(a)e=u.index.count;else{if(void 0===u.attributes.position)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". The geometry must have either an index or a position attribute"),null;e=u.attributes.position.count}h.addGroup(d,e,t),d+=e}}if(a){let t=0,i=[];for(let a=0;a<e.length;++a){let r=e[a].index;for(let e=0;e<r.count;++e)i.push(r.getX(e)+t);t+=e[a].attributes.position.count}h.setIndex(i)}for(let e in s){let t=_(s[e]);if(!t)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+e+" attribute."),null;h.setAttribute(e,t)}for(let e in n){let t=n[e][0].length;if(0!==t){h.morphAttributes=h.morphAttributes||{},h.morphAttributes[e]=[];for(let i=0;i<t;++i){let t=[];for(let a=0;a<n[e].length;++a)t.push(n[e][a][i]);let a=_(t);if(!a)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+e+" morphAttribute."),null;h.morphAttributes[e].push(a)}}}return h}function _(e){let i,a,r,o=-1,s=0;for(let t=0;t<e.length;++t){let n=e[t];if(void 0===i&&(i=n.array.constructor),i!==n.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(void 0===a&&(a=n.itemSize),a!==n.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(void 0===r&&(r=n.normalized),r!==n.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(-1===o&&(o=n.gpuType),o!==n.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=n.count*a}let n=new i(s),l=new t.BufferAttribute(n,a,r),h=0;for(let t=0;t<e.length;++t){let i=e[t];if(i.isInterleavedBufferAttribute){let e=h/a;for(let t=0,r=i.count;t<r;t++)for(let r=0;r<a;r++){let a=i.getComponent(t,r);l.setComponent(t+e,r,a)}}else n.set(i.array,h);h+=i.count*a}return void 0!==o&&(l.gpuType=o),l}var A=e.i(11694);let D="#14213D",R="#F5C518",U=(e,t,i,a=0,r=0,o=0,s=.012)=>new C(e,t,i,2,Math.min(s,e/2.1,t/2.1,i/2.1)).translate(a,r,o),I=(e,i,a,r,o,s)=>new t.BoxGeometry(e,i,a).toNonIndexed().translate(r,o,s);function N(e){let i=function(){let e=document.createElement("canvas");e.width=e.height=128;let i=e.getContext("2d"),a=i.createImageData(128,128),r=(0,A.mulberry32)(5);for(let e=0;e<a.data.length;e+=4){let t=118+40*r();a.data.set([t,t,t,255],e)}i.putImageData(a,0,0);let o=new t.CanvasTexture(e);return o.wrapS=o.wrapT=t.RepeatWrapping,o.repeat.set(3,3),o}();return{paint:(e,a=.88)=>new t.MeshStandardMaterial({color:e,roughness:a,bumpMap:i,bumpScale:.7}),add:(i,a,r=e)=>{let o=new t.Mesh(i,a);return o.castShadow=o.receiveShadow=!0,r.add(o),o}}}function z(e,i=[]){let a=[];for(let r of(e.traverse(e=>{e instanceof t.Mesh||a.push(e)}),a)){let e=new Map;for(let a of r.children){if(!(a instanceof t.Mesh)||a instanceof t.InstancedMesh||a.children.length||i.includes(a))continue;let r=`${a.material.uuid} ${a.castShadow}`;e.set(r,[...e.get(r)??[],a])}for(let t of e.values()){if(t.length<2)continue;let e=E(t.map(e=>(e.updateMatrix(),(e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(e.matrix)))),[i]=t;r.remove(...t),i.geometry=e,i.position.set(0,0,0),i.rotation.set(0,0,0),r.add(i)}}}function L(e,i,a){let r=document.createElement("canvas");r.width=e,r.height=i,a(r.getContext("2d"));let o=new t.CanvasTexture(r);return o.colorSpace=t.SRGBColorSpace,o.anisotropy=8,o}let G=(e,i=.2)=>new t.MeshStandardMaterial({map:e,emissive:"#ffffff",emissiveMap:e,emissiveIntensity:i,roughness:.95});var F=e.i(95870),B=e.i(11173);function V(e){let i=(0,A.mulberry32)(4),a=(e,i,a)=>new t.Vector3(e,i,a),r=[{from:a(0,.1,0),via:a(.004,.16,0),to:a(0,.215,0),width:.0125,kind:0,steps:5},{from:a(0,.21,0),via:a(.008,.46,.004),to:a(0,.74,0),width:.0017,kind:1,steps:4}];for(let t=0;t<e;t++){let o=t/e*Math.PI*2+.25*i(),s=.55+.62*i(),n=.185+.05*i(),l=Math.cos(o)*Math.sin(s),h=Math.sin(o)*Math.sin(s),d=Math.cos(s);r.push({from:a(0,.74,0),via:a(l*n*.5,.74+d*n*.36,h*n*.5),to:a(l*n,.74+d*n,h*n),width:.0011,kind:2,steps:3})}return function(e){let i=[],a=[],r=[],o=[],s=new t.Vector3,n=new t.Vector3;for(let l of e){let e=new t.QuadraticBezierCurve3(l.from,l.via,l.to),h=i.length/3;for(let t=0;t<=l.steps;t++){let d=t/l.steps;for(let t of(e.getPoint(d,s),e.getTangent(d,n),[-1,1]))i.push(s.x,s.y,s.z),a.push(n.x,n.y,n.z),r.push(t,l.width,d,l.kind);if(t<l.steps){let e=h+2*t;o.push(e,e+1,e+2,e+1,e+3,e+2)}}}let l=new t.InstancedBufferGeometry;return l.setAttribute("position",new t.Float32BufferAttribute(i,3)),l.setAttribute("aDir",new t.Float32BufferAttribute(a,3)),l.setAttribute("aInfo",new t.Float32BufferAttribute(r,4)),l.setIndex(o),l}(r)}var O=t;let k=(e,t,i,a=new O.Vector3)=>{let r=2*t,o=Math.PI*i,s=(e%1+1)%1*(2*r+2*o);return s<r?a.set(-t+s,0,i):(s-=r)<o?a.set(t+Math.sin(s/i)*i,0,Math.cos(s/i)*i):(s-=o)<r?a.set(t-s,0,-i):(s-=r,a.set(-t-Math.sin(s/i)*i,0,-Math.cos(s/i)*i))},H=(e,t)=>{let i=new O.Shape;return i.moveTo(-e,-t),i.lineTo(e,-t),i.absarc(e,0,t,-Math.PI/2,Math.PI/2,!1),i.lineTo(-e,t),i.absarc(-e,0,t,Math.PI/2,1.5*Math.PI,!1),i},j={hero:0,wind:.08,harbour:.32,track:.56,clinic:.82,experience:1,contact:1},W=Object.keys(j),X=t.MathUtils.clamp,Z=t.MathUtils.lerp,Y=t.MathUtils.smoothstep;e.s(["createStage",0,function(e,{root:a,papers:r,days:o,still:s,onLost:n}){let l,d,u,c=new i.WebGLRenderer({canvas:e,antialias:!0,powerPreference:"high-performance"});c.toneMapping=t.NoToneMapping,c.shadowMap.enabled=!0,c.shadowMap.type=t.PCFShadowMap,c.shadowMap.autoUpdate=!1,c.autoClear=!1;let f=window.innerWidth<768,p=getComputedStyle(a).getPropertyValue("--j-text")||"sans-serif",m=new t.Scene,v=new t.Scene,w=new t.Scene,x=new t.PerspectiveCamera(30,1,.1,60),y=new t.PerspectiveCamera(26,1,1,60),T=(l={uDawn:{value:0},uAspect:{value:1},uTime:{value:0},uHills:{value:1},uLift:{value:0},uLinear:{value:0},uSun:{value:new t.Vector2(.74,.3)}},d=new t.ShaderMaterial({uniforms:l,depthTest:!1,depthWrite:!1,vertexShader:`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }
    `,fragmentShader:`
      varying vec2 vUv;
      uniform float uDawn, uAspect, uTime, uHills, uLift, uLinear;
      uniform vec2 uSun;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.28 + noise(p * 4.3 + 3.0) * 0.17; }
      void main() {
        vec2 at = vec2(vUv.x, vUv.y - uLift);
        vec2 p = vec2(at.x * uAspect, at.y);
        vec3 top = mix(vec3(0.030, 0.052, 0.115), vec3(0.62, 0.77, 0.93), uDawn);
        vec3 mid = mix(vec3(0.062, 0.110, 0.225), vec3(0.79, 0.88, 0.97), uDawn);
        vec3 low = mix(vec3(0.200, 0.310, 0.480), vec3(0.94, 0.97, 0.99), uDawn);
        vec3 c = mix(low, mid, smoothstep(0.16, 0.52, at.y));
        c = mix(c, top, smoothstep(0.45, 1.05, at.y));

        // Light gathers where the sun will come up.
        vec2 d = vec2((at.x - uSun.x) * uAspect * 0.62, (at.y - uSun.y) * 1.25);
        float glow = exp(-dot(d, d) * 7.0);
        c += mix(vec3(0.36, 0.32, 0.27), vec3(0.24, 0.16, 0.05), uDawn) * glow;
        c += vec3(0.05, 0.07, 0.10) * (fbm(p * vec2(1.6, 5.0) + uTime * 0.006) - 0.45) * smoothstep(0.2, 0.6, at.y);

        // Three ridges, each closer one darker, with mist lying between them.
        for (int i = 0; i < 3; i++) {
          float f = float(i);
          float ridge = 0.285 - f * 0.062 + (fbm(vec2(p.x * (1.1 + f * 0.7) + f * 9.0, f)) - 0.5) * (0.13 - f * 0.02);
          float inside = smoothstep(0.004, -0.004, at.y - ridge) * uHills;
          vec3 near = mix(vec3(0.030, 0.058, 0.110), vec3(0.24, 0.42, 0.36), uDawn);
          vec3 far = mix(low * 0.62, low * 0.88, uDawn);
          vec3 hill = mix(far, near, 0.25 + f * 0.33);
          hill += low * smoothstep(0.10, 0.0, abs(at.y - ridge + 0.09)) * 0.22;
          hill += vec3(0.30, 0.28, 0.24) * glow * (0.55 - f * 0.2);
          c = mix(c, hill, inside);
        }
        c += (hash(gl_FragCoord.xy) - 0.5) / 160.0; // hides banding
        gl_FragColor = vec4(mix(c, pow(max(c, 0.0), vec3(2.2)), uLinear), 1.0);
      }
    `}),(u=new t.Mesh(new t.PlaneGeometry(2,2),d)).frustumCulled=!1,u.renderOrder=-10,{mesh:u,uniforms:l}),b=function(e,i){let a=V(i),r=(0,A.mulberry32)(61),o=new Float32Array(4*e),s=new Float32Array(4*e);for(let t=0;t<e;t++)o.set([r(),r()-.5,r(),t%3],4*t),s.set([r(),r(),r(),r()],4*t);a.setAttribute("aAt",new t.InstancedBufferAttribute(o,4)),a.setAttribute("aRand",new t.InstancedBufferAttribute(s,4)),a.instanceCount=e;let n={uTravel:{value:0},uAmount:{value:0},uTime:{value:0},uPixel:{value:.001},uAspect:{value:1},uDawn:{value:0},uLinear:{value:0},uWords:{value:.3}},l=new t.Mesh(a,new t.ShaderMaterial({uniforms:n,transparent:!0,depthWrite:!1,depthTest:!1,side:t.DoubleSide,vertexShader:`
      attribute vec3 aDir; attribute vec4 aInfo, aAt, aRand;
      uniform float uTravel, uAmount, uTime, uPixel, uAspect, uWords;
      varying float vAlpha, vKind, vT, vNear;
      void main() {
        // A tube of air in front of the lens: x runs with the scroll, depth sets the speed.
        float depth = 2.2 + aAt.z * 7.0;
        float span = depth * 0.62 * uAspect + 1.5;
        float x = fract(aAt.x - uTravel * (3.4 / depth) - uTime * 0.012) * 2.0 - 1.0;
        float lane = (aAt.w - 1.0) * 0.52;
        float y = lane + aAt.y * 0.5 + sin(x * 2.6 + aAt.w * 2.1 + uTime * 0.25) * 0.14;
        vec3 c = vec3(-x * span, y * depth * 0.42, -depth);

        float tilt = 0.7 + (aRand.x - 0.5) * 1.3 + sin(uTime * 0.7 + aRand.y * 6.28) * 0.18;
        float turn = aRand.z * 6.28 + uTime * 0.2;
        mat3 Z = mat3(cos(tilt), -sin(tilt), 0.0, sin(tilt), cos(tilt), 0.0, 0.0, 0.0, 1.0);
        mat3 Y = mat3(cos(turn), 0.0, sin(turn), 0.0, 1.0, 0.0, -sin(turn), 0.0, cos(turn));
        mat3 X = mat3(1.0, 0.0, 0.0, 0.0, 0.92, 0.39, 0.0, -0.39, 0.92);
        mat3 B = X * Z * Y;
        float scale = 0.5 + aRand.w * 0.35;
        vec3 p = c + B * (position - vec3(0.0, 0.5, 0.0)) * scale;
        vec3 side = normalize(cross(B * aDir, normalize(-p)));
        float w = aInfo.y * scale * (aInfo.w < 0.5 ? pow(sin(clamp(aInfo.z, 0.04, 0.97) * 3.14159), 0.7) : 1.0);
        float drawn = max(w, uPixel * -p.z * 0.62);
        p += side * aInfo.x * drawn;
        gl_Position = projectionMatrix * vec4(p, 1.0);
        float shown = step(aRand.y, uAmount * 1.05) * smoothstep(0.0, 0.35, uAmount);
        vAlpha = (w / drawn) * shown * smoothstep(1.0, 0.86, abs(x)) * smoothstep(9.2, 6.0, depth);
        vAlpha *= mix(0.26, 1.0, smoothstep(uWords - 0.25, uWords + 0.25, gl_Position.x / gl_Position.w));
        vKind = aInfo.w; vT = aInfo.z; vNear = 1.0 - aAt.z;
      }
    `,fragmentShader:`
      uniform float uDawn, uLinear;
      varying float vAlpha, vKind, vT, vNear;
      void main() {
        vec3 hair = mix(vec3(0.82, 0.88, 0.98), vec3(1.0, 0.98, 0.93), vNear);
        vec3 col = vKind < 0.5 ? vec3(0.42, 0.30, 0.20) : hair;
        gl_FragColor = vec4(mix(col, pow(col, vec3(2.2)), uLinear), vAlpha * (vKind > 1.5 ? 0.95 - vT * 0.3 : 0.9));
      }
    `}));return l.frustumCulled=!1,l.renderOrder=6,{mesh:l,uniforms:n}}(f?70:190,f?16:24);m.add(T.mesh),w.add(b.mesh);let P=new t.DirectionalLight("#ffd2a0",3);P.castShadow=!0,P.shadow.mapSize.setScalar(f?1024:2048),P.shadow.radius=5,P.shadow.normalBias=.03,Object.assign(P.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:30});let C=new t.HemisphereLight("#a9c6f2","#3b4c6d",1);v.add(P,P.target,C);let _=new t.Color("#ffd2a0"),q=new t.Color("#fff3df"),K=function({seeds:e,hairs:i}){let a=new t.Group,r=(0,A.mulberry32)(21),o={uTime:{value:0},uRelease:{value:0},uPointer:{value:new t.Vector3(99,99,0)},uPixel:{value:.001},uLight:{value:new t.Vector3(.45,.12,-1).normalize()},uShade:{value:new t.Color("#6f8fc4")},uLit:{value:new t.Color("#fff4dc")}},s=V(i),n=new Float32Array(3*e),l=new Float32Array(4*e);for(let t=0;t<e;t++){let i=1-(t+.5)/e*1.93,a=2.399963*t+(r()-.5)*.12,o=Math.sqrt(Math.max(0,1-i*i));n.set([Math.cos(a)*o,i,Math.sin(a)*o],3*t),l.set([r(),r(),r(),r()],4*t)}s.setAttribute("aN",new t.InstancedBufferAttribute(n,3)),s.setAttribute("aRand",new t.InstancedBufferAttribute(l,4)),s.instanceCount=e;let h=new t.ShaderMaterial({uniforms:o,transparent:!0,depthWrite:!1,side:t.DoubleSide,vertexShader:`
      attribute vec3 aDir, aN;
      attribute vec4 aInfo, aRand;
      uniform float uTime, uRelease, uPixel;
      uniform vec3 uPointer, uLight;
      varying float vAlpha, vKind, vT, vLit;
      varying vec2 vSide;

      void main() {
        // Which seeds have let go, and how far the wind has taken them.
        float order = aRand.x * 0.6 + (0.5 - aN.x * 0.5) * 0.4;
        float gone = clamp((uRelease * 1.25 - order) / 0.25, 0.0, 1.0);
        // Two or three seeds are always leaving, even before the scroll starts.
        float restless = step(0.982, aRand.w);
        float loop = fract(uTime * 0.03 + aRand.y);
        float fly = max(gone * gone * 5.0, restless * loop * 4.2);

        // Breath: the whole head stirs, and seeds bend away from the pointer.
        vec3 n = aN;
        n += 0.028 * vec3(sin(uTime * 0.9 + aRand.y * 6.28), sin(uTime * 0.7 + aRand.z * 6.28), cos(uTime * 0.8 + aRand.w * 6.28));
        vec3 away = aN * 0.85 - uPointer;
        n += normalize(away + 1e-4) * smoothstep(0.75, 0.0, length(away)) * 0.55;
        n = normalize(n);

        vec3 up = abs(n.y) < 0.98 ? vec3(0, 1, 0) : vec3(1, 0, 0);
        vec3 t1 = normalize(cross(up, n)), t2 = cross(n, t1);
        float roll = aRand.z * 6.28, c = cos(roll), s = sin(roll);
        mat3 B = mat3(t1 * c + t2 * s, n, t2 * c - t1 * s);
        float scale = 0.93 + aRand.y * 0.12;
        vec3 p = B * position * scale;
        vec3 wind = vec3(1.0, 0.34 + 0.4 * (aRand.y - 0.4), 0.5 * (aRand.z - 0.35));
        p += wind * fly + vec3(0.0, sin(fly * 2.2 + aRand.y * 9.0) * 0.16, 0.0) * min(fly, 1.0);

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vec3 tangent = normalize(mat3(modelViewMatrix) * (B * aDir));
        vec3 side = normalize(cross(tangent, normalize(-mv.xyz)));
        // Taper the achene at both ends; keep hairs at least about a pixel wide and fade them instead.
        float w = aInfo.y * (aInfo.w < 0.5 ? pow(sin(clamp(aInfo.z, 0.04, 0.97) * 3.14159), 0.7) : 1.0 - aInfo.z * 0.35 * step(1.5, aInfo.w));
        float least = uPixel * -mv.z * 0.62;
        float drawn = max(w, least);
        mv.xyz += side * aInfo.x * drawn;
        gl_Position = projectionMatrix * mv;

        vec3 view = normalize(mv.xyz);
        vec3 L = normalize(mat3(viewMatrix) * uLight);
        vec3 nv = normalize(mat3(modelViewMatrix) * n);
        float through = pow(max(dot(view, L), 0.0), 3.0);
        float facing = smoothstep(-0.55, 0.95, dot(nv, L));
        float rim = pow(1.0 - abs(nv.z), 2.0);
        vLit = clamp(facing * 0.62 + rim * 0.34 + through * 0.18, 0.0, 1.0);
        vAlpha = (w / drawn) * mix(1.0, 1.0 - smoothstep(2.8, 4.2, fly), step(0.001, fly));
        vKind = aInfo.w;
        vT = aInfo.z;
        vSide = vec2(aInfo.x, 0.0);
      }
    `,fragmentShader:`
      uniform vec3 uShade, uLit;
      varying float vAlpha, vKind, vT, vLit;
      varying vec2 vSide;
      void main() {
        vec3 hair = mix(uShade, uLit, vLit) * (0.72 + vLit * 0.55);
        vec3 col = hair;
        float a = vAlpha;
        if (vKind < 0.5) { col = mix(vec3(0.09, 0.055, 0.035), vec3(0.25, 0.155, 0.085), vLit * 0.7 + 0.3 * (1.0 - abs(vSide.x))); }
        else if (vKind < 1.5) { col = mix(vec3(0.30, 0.36, 0.38), hair, 0.35 + vT * 0.65); a *= 0.85; }
        else { a *= 0.92 - vT * 0.32; col += uLit * smoothstep(0.12, 0.0, vT) * 0.5; }
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }
    `}),d=new t.Mesh(s,h);d.frustumCulled=!1,d.renderOrder=3,a.add(d);let u=new t.Mesh(new t.SphereGeometry(.11200000000000002,32,24),new t.MeshStandardMaterial({color:"#8d8464",roughness:1}));u.scale.y=.86,a.add(u);let c=new t.MeshStandardMaterial({color:"#5c7a4c",roughness:.85,side:t.DoubleSide}),f=new t.PlaneGeometry(.052,.34,2,10),p=f.attributes.position;for(let e=0;e<p.count;e++){let t=.5-p.getY(e)/.34,i=p.getX(e)*Math.pow(Math.max(0,1-t),.6)*1.1;p.setXYZ(e,i,-.055-.17*Math.sin(1.75*t)-.06*t,.045+.105*Math.sin(2.6*t)+.35*Math.abs(i))}f.computeVertexNormals();let m=new t.InstancedMesh(f,c,17),v=new t.Matrix4,g=new t.Euler;for(let e=0;e<17;e++){let i=.85+.35*r();v.makeRotationFromEuler(g.set(0,e/17*Math.PI*2+.2*r(),0)).scale(new t.Vector3(1,i,i)),m.setMatrixAt(e,v)}a.add(m);let w=new t.CatmullRomCurve3([new t.Vector3(0,-.06,0),new t.Vector3(.03,-.9,.02),new t.Vector3(-.05,-2,.02),new t.Vector3(-.26,-3.4,0)]),x=new t.TubeGeometry(w,48,.034,14),M=new Float32Array(3*x.attributes.position.count),y=new t.Color("#8fa678"),S=new t.Color("#7a5a55"),T=new t.Color;for(let e=0;e<M.length/3;e++)T.lerpColors(y,S,t.MathUtils.clamp(-x.attributes.position.getY(e)/3,0,1)).toArray(M,3*e);x.setAttribute("color",new t.BufferAttribute(M,3));let b=new t.Mesh(x,new t.MeshStandardMaterial({vertexColors:!0,roughness:.7}));return a.add(b),{group:a,stem:b,uniforms:o}}({seeds:f?170:290,hairs:f?26:38}),Q=function(e,i){let a,r,o,s,n,l,h=new t.Group,d=(0,A.mulberry32)(77),u={value:0},c={value:0},f=new t.PlaneGeometry(.03,1,1,6);f.translate(0,.5,0);let p=new t.InstancedBufferGeometry;p.index=f.index,p.setAttribute("position",f.attributes.position);let m=new Float32Array(4*e),v=new Float32Array(3*e);for(let t=0;t<e;t++){let e=-3.2+4.6*d();m.set([(d()-.5)*(9-e),-2+.1*d(),e,.35+d()*d()*.85],4*t),v.set([(d()-.5)*1.1,d(),6.28*d()],3*t)}p.setAttribute("aAt",new t.InstancedBufferAttribute(m,4)),p.setAttribute("aLook",new t.InstancedBufferAttribute(v,3)),p.instanceCount=e;let g=new t.Mesh(p,new t.ShaderMaterial({uniforms:{uTime:u,uDawn:c},side:t.DoubleSide,vertexShader:`
      attribute vec4 aAt; attribute vec3 aLook;
      uniform float uTime; varying float vT; varying float vDepth; varying float vTone;
      void main() {
        float t = position.y;
        vec3 p = vec3(position.x * (1.0 - t * 0.92), t * aAt.w, 0.0);
        float bend = aLook.x * t * t * aAt.w + sin(uTime * 0.8 + aAt.x * 1.3 + aLook.z) * 0.05 * t * t;
        p.x += bend; p.y -= abs(bend) * 0.35 * t;
        vec4 mv = modelViewMatrix * vec4(p + aAt.xyz, 1.0);
        vT = t; vDepth = smoothstep(2.0, 8.5, -mv.z); vTone = aLook.y;
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      varying float vT, vDepth, vTone;
      uniform float uDawn;
      void main() {
        vec3 near = mix(vec3(0.012, 0.026, 0.040), vec3(0.070, 0.145, 0.130), vT * (0.4 + vTone * 0.6));
        vec3 c = mix(near, vec3(0.115, 0.190, 0.300), vDepth * 0.75);
        c += vec3(0.34, 0.36, 0.33) * pow(vT, 4.0) * vTone * 0.38;
        vec3 day = mix(mix(vec3(0.13, 0.33, 0.20), vec3(0.48, 0.68, 0.33), vT * (0.45 + vTone * 0.55)), vec3(0.66, 0.79, 0.78), vDepth * 0.72);
        gl_FragColor = vec4(mix(c, day, uDawn), 1.0);
      }
    `}));g.frustumCulled=!1,h.add(g);let w=new t.ShaderMaterial({transparent:!0,depthWrite:!1,vertexShader:"varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
      varying vec2 vUv;
      void main() {
        float d = length(vUv - vec2(0.0, 0.35)) / 0.62;
        float head = smoothstep(1.0, 0.62, d) * (0.34 + 0.3 * smoothstep(0.2, 0.9, d));
        float stem = smoothstep(0.05, 0.0, abs(vUv.x)) * step(vUv.y, 0.0) * 0.22 * smoothstep(-1.0, -0.6, vUv.y);
        gl_FragColor = vec4(mix(vec3(0.42, 0.55, 0.78), vec3(0.98, 0.95, 0.88), smoothstep(-0.5, 0.9, vUv.x)), max(head, stem) * 0.8);
      }
    `});for(let[e,a,r,o]of i?[[.55,-1.2,-3.2,.22],[3.7,-.95,-2.2,.34],[3.05,-1.3,-3,.18]]:[]){let i=new t.Mesh(new t.PlaneGeometry(2,2),w);i.position.set(e,a,r),i.scale.setScalar(o),i.renderOrder=1,h.add(i)}let x=new t.Group,M=new t.InstancedMesh((a=[],r=[],o=new t.Color("#c98a06"),s=new t.Color("#F5C518"),n=new t.Color("#ffdc4d"),[[26,.125,.1],[22,.105,.5],[16,.075,.95],[9,.04,1.3]].forEach(([e,t,i],l)=>{for(let h=0;h<e;h++){let d=(h+.37*l)/e*Math.PI*2,u=Math.cos(d),c=Math.sin(d),f=Math.cos(i)*t,p=Math.sin(i)*t+.012*l,m=(e,t,i)=>[u*e-c*i,t,c*e+u*i],[v,g,w,x]=[m(.012,.004*l,-.0065),m(.012,.004*l,.0065),m(f,p,-.013),m(f,p,.013)];a.push(...v,...w,...g,...g,...w,...x);let M=l>1?n:s;for(let e of[o,M,o,o,M,M])r.push(e.r,e.g,e.b)}}),(l=new t.BufferGeometry).setAttribute("position",new t.Float32BufferAttribute(a,3)),l.setAttribute("color",new t.Float32BufferAttribute(r,3)),l),new t.MeshBasicMaterial({vertexColors:!0,side:t.DoubleSide}),70),y=new t.InstancedMesh(new t.CylinderGeometry(.008,.011,1,6).translate(0,-.5,0),new t.MeshStandardMaterial({color:"#6f9a4e",roughness:.9}),70),S=new t.Matrix4,T=new t.Quaternion,b=new t.Euler;for(let e=0;e<70;e++){let i=-3.4+3.9*d(),a=(d()-.5)*(8.5-i),r=-1.55+.42*d(),o=.6+.5*d();T.setFromEuler(b.set(.55+.5*d(),.8*d(),-.35+.7*d())),M.setMatrixAt(e,S.compose(new t.Vector3(a,r,i),T,new t.Vector3(o,o,o))),y.setMatrixAt(e,S.compose(new t.Vector3(a,r,i),T.identity(),new t.Vector3(1,r+2.2,1)))}return x.add(M,y),x.visible=!1,h.add(x),{group:h,flowers:x,uTime:u,uDawn:c}}(f?500:1500,!f),$=new t.Group;$.add(K.group),v.add($,Q.group);let J=new t.Color("#6f8fc4"),ee=new t.Color("#7f9cc9"),et=new t.Mesh(new t.PlaneGeometry(17,13).rotateX(-Math.PI/2),new t.ShaderMaterial({transparent:!0,depthWrite:!1,vertexShader:"varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:"varying vec2 vUv; void main() { vec2 q = max(abs(vUv) - vec2(0.36, 0.34), 0.0); gl_FragColor = vec4(0.004, 0.009, 0.025, 0.5 * exp(-dot(q, q) * 26.0)); }"}));et.position.y=-.52;let ei=(e,i)=>{i.group.add(et.clone()),"track"===e&&i.group.scale.setScalar(.92),v.add(i.group);let a=i.grown.map(e=>e.scale.x),r=function(e,i,a){let r=V(a),o=e.length*i,s=(0,A.mulberry32)(83),n=new Float32Array(4*o),l=new Float32Array(4*o);for(let t=0;t<o;t++){let a=Math.floor(t/i),r=e[a];n.set([r.x+(s()-.5)*.5,r.y+.5*s(),r.z+(s()-.5)*.3,a/e.length],4*t),l.set([s(),s(),s(),s()],4*t)}r.setAttribute("aTo",new t.InstancedBufferAttribute(n,4)),r.setAttribute("aRand",new t.InstancedBufferAttribute(l,4)),r.instanceCount=o;let h={uArrive:{value:0},uTime:{value:0},uPixel:{value:.001},uLinear:{value:0}},d=new t.Mesh(r,new t.ShaderMaterial({uniforms:h,transparent:!0,depthWrite:!1,depthTest:!1,side:t.DoubleSide,vertexShader:`
      attribute vec3 aDir; attribute vec4 aInfo, aTo, aRand;
      uniform float uArrive, uTime, uPixel;
      varying float vAlpha, vKind, vT;
      void main() {
        // Same order as growth() below: a seed is home just before its object stands up.
        float t = clamp((uArrive - aTo.w * 0.45 - aRand.x * 0.08) / 0.4, 0.0, 1.0);
        float left = 1.0 - t; left *= left;
        vec3 c = aTo.xyz + left * vec3(-5.5 - aRand.y * 4.0, 5.0 + aRand.z * 3.5, 1.5 + (aRand.w - 0.5) * 5.0);
        c.y += sin(t * 7.0 + aRand.y * 6.28) * 0.35 * left;
        float tilt = 0.9 * left + sin(uTime + aRand.y * 6.28) * 0.12, turn = aRand.z * 6.28 + t * 3.0;
        mat3 Z = mat3(cos(tilt), -sin(tilt), 0.0, sin(tilt), cos(tilt), 0.0, 0.0, 0.0, 1.0);
        mat3 Y = mat3(cos(turn), 0.0, sin(turn), 0.0, 1.0, 0.0, -sin(turn), 0.0, cos(turn));
        mat3 B = Z * Y;
        float scale = 1.1 + aRand.w * 0.5;
        vec4 mv = modelViewMatrix * vec4(c + B * position * scale, 1.0);
        vec3 side = normalize(cross(mat3(modelViewMatrix) * (B * aDir), normalize(-mv.xyz)));
        float w = aInfo.y * scale * (aInfo.w < 0.5 ? pow(sin(clamp(aInfo.z, 0.04, 0.97) * 3.14159), 0.7) : 1.0);
        float drawn = max(w, uPixel * -mv.z * 0.62);
        mv.xyz += side * aInfo.x * drawn;
        gl_Position = projectionMatrix * mv;
        vAlpha = (w / drawn) * smoothstep(0.0, 0.18, t) * smoothstep(1.0, 0.86, t);
        vKind = aInfo.w; vT = aInfo.z;
      }
    `,fragmentShader:`
      uniform float uLinear;
      varying float vAlpha, vKind, vT;
      void main() {
        vec3 col = vKind < 0.5 ? vec3(0.42, 0.30, 0.20) : vec3(1.0, 0.98, 0.93);
        gl_FragColor = vec4(mix(col, pow(col, vec3(2.2)), uLinear), vAlpha * (vKind > 1.5 ? 0.95 - vT * 0.3 : 0.9));
      }
    `}));return d.frustumCulled=!1,d.renderOrder=7,{mesh:d,uniforms:h}}(i.grown.map(e=>{let a=new t.Vector3;for(let t=e;t&&t!==i.group;t=t.parent)a.add(t.position);return a}),f?3:5,f?16:24);return w.add(r.mesh),{name:e,...i,size:a,landing:r,shift:1}},ea=[ei("harbour",function(e,i){let a=new t.Group,{paint:r,add:o}=N(a),s=r("#dfe8f3"),n=r("#2c4474"),l=r("#c3cfde"),h=r("#c7a27a"),d=r("#2F6B4F");o(U(8.6,.34,6.2,0,-.33,0,.05),h),o(U(5.6,.36,5.8,1.3,-.02,0,.03),l);let u=new t.PlaneGeometry(2.72,5.8,26,52).rotateX(-Math.PI/2),c=u.attributes.position;for(let e=0;e<c.count;e++){let t=c.getX(e),i=c.getZ(e);c.setY(e,.018*Math.sin(5*t+2.2*i)+.016*Math.sin(6.5*i-2*t)+.006*Math.sin(11*t+9*i))}let f=u.toNonIndexed();f.computeVertexNormals(),o(f,new t.MeshStandardMaterial({color:"#3a639c",roughness:.42,flatShading:!0})).position.set(-2.86,-.06,0),o(U(.12,.08,5.8,-1.46,.19,0),n);for(let e=0;e<6;e++)o(new t.CylinderGeometry(.05,.062,.13,16).translate(-1.27,.23,-2.4+.95*e),n);for(let e=0;e<7;e++)o(U(.36,.006,.045,-.85+.72*e,.163,.98,.002),s);let p=[[.55,0,-2.2,"#33598f"],[1.87,0,-2.2,"#dbe5f1"],[3.19,0,-2.2,"#2F6B4F"],[.55,1,-2.2,"#dbe5f1"],[1.87,1,-2.2,"#33598f"],[3.19,1,-2.2,"#8fabd0"],[1.9,2,-2.2,"#a4604b"],[3.19,2,-2.2,"#33598f"],[.55,0,-1.62,"#a4604b"],[1.87,0,-1.62,"#2F6B4F"],[3.19,0,-1.62,"#33598f"],[3.17,1,-1.62,"#dbe5f1"],[1.87,0,-1.04,"#8fabd0"],[3.19,0,-1.04,"#a4604b"]],m=function(){let e=[U(1.21,.47,.48-.03)];for(let t=0;t<17;t++){let i=-1.24/2+.085+.066875*t;for(let t of[-1,1])e.push(I(.034,.5-.09,.018,i,0,t*(.24-.011)));e.push(I(.03,.012,.48-.08,i,.238,0))}for(let t of[-1,1]){for(let i of[-1,1])e.push(U(.045,.5,.045,.598*t,0,.218*i)),e.push(I(.014,.4,.014,.616*t,0,.07*i),I(.014,.4,.014,.616*t,0,.16*i)),e.push(U(1.24,.04,.04,0,.23*t,.22*i));for(let i of[-1,1])e.push(U(.04,.04,.48,.6*t,.23*i,0))}return E(e)}(),v=new t.InstancedMesh(m,r("#ffffff"),p.length+5);v.castShadow=v.receiveShadow=!0;let g=new t.Matrix4,w=new t.Quaternion,x=new t.Euler,M=new t.Vector3(1,1,1),y=(0,A.mulberry32)(3),S=(e,i,a,r,o,s)=>{v.setMatrixAt(e,g.compose(new t.Vector3(i,a,r),w.setFromEuler(x.set(0,o,0)),M)),v.setColorAt(e,new t.Color(s))};p.forEach(([e,t,i,a],r)=>S(r,e+(y()-.5)*.03,.16+.25+.506*t,i,(y()-.5)*.02,a));let T=new t.Group,b=new t.Shape;b.moveTo(-.52,-2),b.lineTo(.52,-2),b.lineTo(.52,1.1),b.quadraticCurveTo(.46,1.95,0,2.35),b.quadraticCurveTo(-.46,1.95,-.52,1.1);let P=(e,i)=>new t.ExtrudeGeometry(b,{depth:e,bevelEnabled:!0,bevelSize:i,bevelThickness:i,bevelSegments:2,curveSegments:20}).rotateX(-Math.PI/2);o(P(.2,.02),r("#a4604b"),T).position.y=-.08,o(P(.34,.03),n,T).position.y=.14,o(U(.92,.62,.42,0,.82,1.62,.03),s,T),o(U(1.02,.17,.46,0,1.2,1.62,.03),s,T),o(U(.94,.09,.02,0,1.2,1.38,.005),n,T),o(new t.CylinderGeometry(.1,.12,.36,20).translate(.22,1.42,1.7),d,T),T.position.set(-2.55,0,-.35),a.add(T);let C=p.length;S(C,-2.55,.76,-1.55,Math.PI/2+Math.PI/2,"#dbe5f1"),S(C+1,-2.55,.76,-1.02,Math.PI,"#33598f"),S(C+2,-2.55,.76,-.49,0,"#2F6B4F"),S(C+3,-2.55,1.27,-1.02,0,"#8fabd0");let _=new t.Group,F=r("#eef3f9");for(let e of[-.95,.35])for(let t of[-.62,.62])o(U(.12,3.1,.12,e,1.7,t),F,_),o(U(.26,.16,.2,e,.24,t),n,_);for(let e of[-.62,.62]){o(U(1.42,.11,.1,-.3,1.5,e),F,_),o(U(4.1,.15,.12,-1,3.24,e),F,_);let t=o(U(.07,1.95,.07,0,0,0),F,_);t.position.set(-.3,2.36,e),t.rotation.z=.72}for(let e of[-3,-2.1,-.95,.35,.98])o(U(.1,.1,1.24,e,3.24,0),F,_);for(let e of(o(U(.42,.18,1.4,-1.6,3.4,0),n,_),[-.13,.13]))for(let i of[-.16,.16])o(new t.CylinderGeometry(.008,.008,1,6).translate(-1.6+e,2.82,i),n,_);o(U(.5,.06,.4,-1.6,2.33,0),n,_),_.position.set(-.75,0,-.95),a.add(_),S(C+4,-2.35,2.05,-.95,0,"#a4604b"),v.instanceMatrix.needsUpdate=!0,a.add(v);let V=new t.Group;for(let e of[-.72,.72])o(U(.17,1.42,.17,0,.87,e),s,V);o(U(.62,.15,1.95,0,1.63,0,.03),n,V),o(U(.5,.78,.44,.04,.55,-1,.02),s,V),o(U(.52,.26,.3,.04,.66,-1,.01),n,V),V.position.set(2.85,0,.45),a.add(V);let O=new t.Group;o(U(1.36,.07,.42,0,.33,0),n,O);let k=new t.Mesh(m,r("#33598f"));for(let e of(k.castShadow=k.receiveShadow=!0,k.position.set(0,.62,0),O.add(k),o(U(.38,.5,.44,.92,.53,0,.05),s,O),o(U(.03,.18,.36,1.105,.63,0,.01),n,O),[-.48,-.26,.9]))for(let i of[-.2,.2])o(new t.CylinderGeometry(.105,.105,.09,24).rotateX(Math.PI/2).translate(e,.265,i),n,O);O.position.set(.95,0,.45),a.add(O);let H=new t.Group;o(new t.CylinderGeometry(.045,.055,1.75,18).translate(0,1,0),n,H),o(new t.CylinderGeometry(.17,.2,.1,24).translate(0,.2,0),l,H),o(U(.34,.78,.26,0,2.1,0,.06),n,H);let j=(e,i)=>{let a=new t.MeshStandardMaterial({color:"#0b1424",emissive:i,emissiveIntensity:0,roughness:.5});return o(new t.SphereGeometry(.115,28,20).scale(1,1,.55).translate(0,e,.13),a,H).castShadow=!1,o(new t.CylinderGeometry(.14,.14,.16,28,1,!0,Math.PI/2,Math.PI).rotateX(Math.PI/2).translate(0,e,.19),new t.MeshStandardMaterial({color:"#22355c",side:t.DoubleSide,roughness:.9}),H),a},W=j(2.29,"#ff9d00"),X=j(1.92,"#3fbf86"),Z=new t.PointLight("#ffc238",0,4,1.8);Z.position.set(0,2,1.1),H.add(Z),H.position.set(3.35,0,2.2),H.rotation.y=.35,a.add(H);let Y=e.map((e,r)=>{let s=new t.Group;o(U(.96,.1,.26,0,.21,0,.02),h,s);let n=new t.PlaneGeometry(.88,1.21,10,14),l=n.attributes.position;for(let e=0;e<l.count;e++)l.setZ(e,-.09*Math.pow((l.getY(e)+.6)/1.21,2)+.03*Math.cos(2.4*l.getX(e)));n.computeVertexNormals();let d=o(n,G(L(512,704,t=>{t.fillStyle="#fbfcff",t.fillRect(0,0,512,704),t.fillStyle=D,t.font=`600 ${e.length>13?66:74}px ${i}`;let a=e.split(" "),o=e.length>9?Math.ceil(a.length/2):a.length;t.fillText(a.slice(0,o).join(" "),44,108),t.fillText(a.slice(o).join(" "),44,184),t.fillStyle="#5B7DB1",t.fillRect(44,226,424,6);let s=(0,A.mulberry32)(r+2);for(let e=0;e<9;e++){let i=276+44*e,a=60+60*s();t.fillStyle="#b9c8de",t.fillRect(44,i,90+130*s(),13),t.fillStyle="#8ca4c8",t.fillRect(468-a,i,a,13)}}),.22),s);d.position.set(0,.85,0);let u=new t.Group,c=new t.MeshStandardMaterial({color:R,roughness:.7});for(let[e,t,i,a]of[[.88,.022,0,1.45],[.022,1.2,-.43,.85],[.022,1.2,.43,.85]])o(U(e,t,.022,i,a,0,.008),c,u);return s.add(u),s.scale.setScalar(1.28),s.position.set(-.6+1.32*r,0,2.4),s.rotation.y=.1-.03*r,a.add(s),{holder:s,sheet:d,wire:u}}),q=Y.map(()=>({y:.85,z:0})),K=()=>{let e=B.signals.shipment,t="clear"===e;W.emissiveIntensity=t?.03:2.6,X.emissiveIntensity=t?1.6:.03,Z.color.set(t?"#5fd6a0":"#ffc238"),Z.intensity=2.4,Y.forEach(({sheet:t,wire:i},a)=>{let r=2!==a||"missing"!==e;r&&!t.visible&&(t.position.y=2.6),t.visible=r,i.visible=!r||1===a&&("review"===e||"open"===e),q[a].z=.5*(1===a&&"open"===e)})};return Y[2].sheet.visible=!1,K(),z(a),{group:a,grown:Y.map(e=>e.holder),sync:K,update:(e,t)=>{let i=1-Math.exp(-(7*t));Y.forEach(({sheet:e},t)=>{e.position.y+=(q[t].y-e.position.y)*i,e.position.z+=(q[t].z-e.position.z)*i}),T.position.y=.012*Math.sin(.9*e),"clear"!==B.signals.shipment&&(Z.intensity=2.1+.5*Math.sin(2.4*e))}}}(r,p)),ei("track",function(e,t){let i=new O.Group,{paint:a,add:r}=N(i),o=a("#c7a27a"),s=a("#4b8a68"),n=a("#b0654e"),l=a("#eef3f9"),h=a("#2c4474");r(U(8.8,.34,6,0,-.33,0,.05),o),r(U(8.4,.2,5.6,0,-.08,0,.04),s);let d=H(1.65,2.32);for(let e of(d.holes.push(H(1.65,1.02)),r(new O.ExtrudeGeometry(d,{depth:.05,bevelEnabled:!0,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:40}).rotateX(-Math.PI/2),n).position.y=.03,[1.07,1.47,1.88,2.27])){let t=new O.CatmullRomCurve3(Array.from({length:80},(t,i)=>k(i/80,1.65,e)),!0);r(new O.TubeGeometry(t,160,.012,5,!0).scale(1,.5,1),l).position.y=.105}r(U(.07,.01,1.2999999999999998-.1,-1.55,.108,1.67,.003),l);let u=e.map((e,i)=>{let a=new O.Group;k(.02+.088*i,1.77,2.52,a.position),r(new O.CylinderGeometry(.035,.045,1,14).translate(0,.5,0),h,a),r(new O.CylinderGeometry(.12,.14,.07,20).translate(0,.07,0),l,a);let o=i=>L(256,256,a=>{a.fillStyle=i?R:"#d5e0ef",a.fillRect(0,0,256,256),a.fillStyle=D,a.font=`600 ${e.length>2?92:112}px ${t}`,a.textAlign="center",a.textBaseline="middle",a.fillText(e,128,136)});r(new O.CylinderGeometry(.33,.33,.07,40).rotateX(Math.PI/2).translate(0,1.22,0),h,a);let s=r(new O.CircleGeometry(.29,40).translate(0,1.22,.042),G(o(!1),.12),a);return s.castShadow=!1,{post:a,material:s.material,on:o(!0),off:s.material.map,glow:0}}),c=new O.Group,f=[[0,0],[.5,0],[.56,.06],[.56,.86],[.46,1],[.46,1.1],[.5,1.12]].map(([e,t])=>new O.Vector2(e,t)),p=new O.MeshStandardMaterial({color:"#dcecff",roughness:.25,transparent:!0,opacity:.3,side:O.DoubleSide,depthWrite:!1});r(new O.LatheGeometry(f,48),p,c).castShadow=!1,r(new O.TorusGeometry(.48,.03,10,48).rotateX(Math.PI/2).translate(0,1.11,0),l,c),r(new O.CylinderGeometry(.72,.76,.1,40).translate(0,-.05,0),o,c);let m=a("#d9a514",.55),v=new O.CylinderGeometry(.2,.2,.05,32);[[-.16,.05,.12,.1],[.2,.06,.05,-.12],[-.02,.12,-.18,.16],[.05,.17,.1,-.08]].forEach(([e,t,i,a])=>{let o=r(v,m,c);o.position.set(e,t,i),o.rotation.set(a,0,a)});let g=r(v,m,c);c.position.set(0,.14,0),c.scale.setScalar(1.15),i.add(c);let w=new O.Group;r(new O.CapsuleGeometry(.12,.26,6,16).translate(0,.32,0),h,w),r(new O.SphereGeometry(.115,24,18).translate(0,.72,0),o,w),r(new O.TorusGeometry(.113,.022,8,24).rotateX(Math.PI/2-.15).translate(0,.76,0),l,w),i.add(w);let x=0,M=2.6,y=!1,S=new O.Vector3,T=()=>{u.forEach((e,t)=>{let i=B.signals.counted[t];e.material.map=e.material.emissiveMap=i?e.on:e.off,e.glow=i?.5:.1}),y=!B.signals.pass};return i.userData.faceCamera=u.map(e=>e.post),u.forEach(e=>i.add(e.post)),T(),z(i,[g]),{group:i,grown:u.map(e=>e.post),sync:T,update:(e,t)=>{let a=1-Math.exp(-(5*t));for(let e of u)e.material.emissiveIntensity+=(e.glow-e.material.emissiveIntensity)*a;let r=B.signals.counted.filter(Boolean).length;k(x=B.signals.pass&&t<1?x+.055*t:x+(Math.round(x)+.02+.088*r-x)*(1-Math.exp(-(2*t))),1.65,1.67,w.position),k(x+.01,1.65,1.67,S),w.lookAt(i.localToWorld(S.setY(0))),w.position.y=.1+Math.abs(Math.sin(9*e))*(B.signals.pass?.07:.012),M+=((y?.24:2.2)-M)*(1-Math.exp(-t*(y?6:3))),g.position.set(-.05,M,.02),g.rotation.set(M>.4?2*e:.1,0,.06),g.visible=M<2.1}}}(o,p)),ei("clinic",function(e){let i=new t.Group,{paint:a,add:r}=N(i),o=a("#c7a27a"),s=a("#e9f0f8"),n=a("#f8fbff"),l=a("#2c4474"),h=a("#b8cbe2"),d=a("#2F6B4F");r(U(8,.34,5,0,-.33,.3,.05),o),r(U(7.6,.2,4.6,0,-.08,.3,.03),h);for(let e=-3;e<=3;e++)r(U(.02,.012,4.5,.95*e,.02,.3,.004),s);let u=new t.Group;r(U(5.4799999999999995,2.7600000000000002,.1,0,1.3,-.5,.02),s,u);for(let e=0;e<=4;e++)r(U(.12,2.6,.55,-5.319999999999999/2+.06+e*(1.18+.12),1.3,-.24,.015),s,u);for(let e=0;e<=2;e++)r(U(5.319999999999999,.12,.55,0,.06+e*(1.12+.12),-.24,.015),s,u);r(U(5.619999999999999,.12,.72,0,2.65,-.22,.03),l,u),u.position.set(-.25,.03,-.75),i.add(u);let c=F.SLOTS.map(({time:i,kind:a},s)=>{let h=1-Math.floor(s/4),d=-5.319999999999999/2+.12+s%4*(1.18+.12),c=.12+h*(1.12+.12),f=new t.Group;f.position.set(d,c,.03);let p=L(320,300,t=>{t.fillStyle="taken"===a?"#8fa3bf":"own"===a?R:"#fbfdff",t.fillRect(0,0,320,300),t.fillStyle=D,t.font=`600 92px ${e}`,t.textAlign="center",t.fillText(i,160,180),"taken"===a&&t.fillRect(34,146,252,8)});r(U(1.15,1.09,.06,.59,.56,0,.02),"taken"===a?l:"own"===a?o:n,f),r(new t.PlaneGeometry(1.06,1).translate(.59,.56,.034),G(p,.16),f).castShadow=!1,r(new t.SphereGeometry(.045,16,12).translate(1.06,.56-.3,.07),l,f),"taken"===a&&r(U(1.2,.1,.05,.59,.2,.075,.015),l,f);let m=new t.MeshStandardMaterial({color:"#fff3d2",emissive:"#ffd98a",emissiveIntensity:0,roughness:1});return r(new t.PlaneGeometry(1.16,1.1).translate(d+.59,c+.56,-.44),m,u).castShadow=!1,u.add(f),{hinge:f,light:m,kind:a,shake:0}}),f=new t.Group;r(new t.CylinderGeometry(.42,.48,.12,40).translate(0,.08,0),l,f),r(new t.CylinderGeometry(.05,.05,.75,16).translate(0,.5,0),l,f),r(new t.CylinderGeometry(.2,.13,.5,32).translate(0,1.05,0),n,f),r(new t.TorusGeometry(.29,.045,12,48).rotateX(Math.PI/2).translate(0,1.36,0),new t.MeshStandardMaterial({color:R,roughness:.7}),f),r(new t.SphereGeometry(.31,40,30).scale(1,1.12,1).translate(0,1.6,0),l,f);let p=new t.LineSegments(new t.WireframeGeometry(new t.SphereGeometry(.317,22,16).scale(1,1.12,1).translate(0,1.6,0)),new t.LineBasicMaterial({color:"#c5d6ec",transparent:!0,opacity:.55}));f.add(p),f.rotation.set(.05,0,-.12),f.position.set(2.75,.02,1.35),i.add(f);let m=[0,1,2].map(e=>{let a=new t.MeshBasicMaterial({color:"#fff1c4",transparent:!0,opacity:0,depthWrite:!1}),r=new t.Mesh(new t.TorusGeometry(.5,.012,8,64),a);return r.position.set(2.6,1.62,1.5),r.userData.offset=e/3,i.add(r),{wave:r,material:a}});for(let e of(r(U(2.1,.12,.5,-1.75,.5,1.55,.04),o),r(U(2.1,.42,.09,-1.75,.82,1.32,.03),o),[-2.6,-.9]))r(U(.1,.48,.42,e,.25,1.55,.02),l);r(new t.CylinderGeometry(.22,.16,.34,28).translate(-3.3,.2,1.4),n);for(let e=0;e<9;e++){let i=r(new t.SphereGeometry(.1,12,10).scale(.5,3.2,.9).translate(0,.3,0),d);i.position.set(-3.3,.36,1.4),i.rotation.set(.6*Math.sin(2.4*e),e,.6*Math.cos(2.4*e))}let v=new t.Group;for(let[e,t,i,a]of[[5.2,1.6,0,4],[5.2,.7,0,0],[.16,4,0,2],[5.2,.14,0,1.9],[.9,5,-2.8,2],[.9,5,2.8,2]])r(U(e,t,.08,i,a,0,.01),s,v);let g=new t.MeshBasicMaterial({colorWrite:!1,depthWrite:!1});v.traverse(e=>{e instanceof t.Mesh&&(e.material=g)}),v.position.set(-3.6,1.6,6.2),v.rotation.y=-.5,i.add(v),i.userData.shadowOnly=[v];let w=null,x=()=>{B.signals.slot!==w&&null!==B.signals.slot&&(c[B.signals.slot].shake=1),w=B.signals.slot};return x(),z(i),{group:i,grown:c.map(e=>e.hinge),sync:x,update:(e,t)=>{let i=1-Math.exp(-(6*t));for(let{wave:a,material:r}of(c.forEach((e,a)=>{let r=B.signals.slot===a;e.shake=Math.max(0,e.shake-2.2*t);let o=r&&"free"===e.kind?-1.95:r&&"own"===e.kind?-.16:0;e.hinge.rotation.y+=(o-e.hinge.rotation.y)*i,e.hinge.position.z=.03+("free"===e.kind?0:Math.sin(32*e.shake)*e.shake*.05),e.light.emissiveIntensity+=((r&&"free"===e.kind?.9:0)-e.light.emissiveIntensity)*i}),m)){let i=(.7*e+a.userData.offset)%1;a.scale.setScalar(.7+1.5*i),r.opacity+=((B.signals.speaking?(1-i)*.8:0)-r.opacity)*(1-Math.exp(-(13*t))),a.visible=r.opacity>.01}}}}(p))],er=null;if(!f){er=new h(c,new t.WebGLRenderTarget(1,1,{type:t.HalfFloatType,samples:4}));let e=new g(v,y,1,1);e.updateGtaoMaterial({radius:.45,distanceExponent:1.2,thickness:1.2,scale:1.25,samples:16}),e.blendIntensity=.95;let i=ea.flatMap(e=>e.group.userData.shadowOnly??[]),a=e.render.bind(e);e.render=(...e)=>{for(let e of i)e.visible=!1;for(let t of(a(...e),i))t.visible=!0};let r=new S(v,y),o=new S(w,y);r.clear=o.clear=!1,er.addPass(new S(m,y)),er.addPass(r),er.addPass(e),er.addPass(o),er.addPass(new M)}let eo=Object.fromEntries(W.map(e=>[e,{top:0,height:1}])),es=1,en=!1,el=1,eh=1,ed=1,eu=new t.Vector3,ec=window.matchMedia("(max-width: 767px), (max-aspect-ratio: 9/10)"),ef=()=>{let i=e.clientWidth||1,r=e.clientHeight||1;for(let e of(es=window.innerHeight,en=i/r<.9,el=Math.min(window.devicePixelRatio||1,en?2:1.75)*eh,c.setPixelRatio(el),c.setSize(i,r,!1),a.querySelectorAll("[data-station]"))){let{bottom:t}=e.getBoundingClientRect(),{top:i}=(ec.matches&&e.querySelector("[data-stand]")||e).getBoundingClientRect();eo[e.dataset.station]={top:i+window.scrollY,height:t-i}}for(let e of(x.aspect=y.aspect=i/r,y.position.set(6.8,7.4,13.2).multiplyScalar(en?2.15:X(2.1/y.aspect,1.12,1.5)),y.lookAt(.1,.75,0),en?y.setViewOffset(i,r,0,.285*r,i,r):y.setViewOffset(i,r,-(.185*i),.025*r,i,r),[x,y]))e.updateProjectionMatrix();y.updateMatrixWorld(),eu.setFromMatrixColumn(y.matrixWorld,1),ed=2*Math.tan(t.MathUtils.degToRad(13))*y.position.length()*1.15;let o=Math.atan2(y.position.x,y.position.z);for(let e of ea)for(let t of e.group.userData.faceCamera??[])t.rotation.y=o;for(let e of(b.uniforms.uWords.value=en?.75:.3,T.uniforms.uAspect.value=b.uniforms.uAspect.value=i/r,ea))e.landing.uniforms.uPixel.value=2*Math.tan(t.MathUtils.degToRad(13))/(r*el);K.uniforms.uPixel.value=b.uniforms.uPixel.value=2*Math.tan(t.MathUtils.degToRad(15))/(r*el),er?.setPixelRatio(el),er?.setSize(i,r)},ep=(e,t)=>{let{top:i,height:a}=eo[e];return X((i-t)/es,0,1)-X((t+es-i-Math.max(a,es))/es,0,1)},em={x:9,y:9},ev=new t.Vector3(99,99,0),eg=new t.Vector3,ew=new t.Timer,ex=window.scrollY,eM=0,ey=0,eS=!1,eT=()=>{ew.update();let e=s?4:ew.getElapsed(),t=s?10:Math.min(ew.getDelta(),.1),i=(e=>{let t=0;for(;t<W.length-1&&eo[W[t+1]].top<=e;)t++;let i=W[t],a=W[Math.min(t+1,W.length-1)];return Z(j[i],j[a],X((e-eo[i].top)/Math.max(1,eo[a].top-eo[i].top),0,1))})(ex+=(window.scrollY-ex)*(1-Math.exp(-(14*t))));for(let i of(eS=!1,ea)){if(i.shift=ep(i.name,ex),i.group.visible=.999>Math.abs(i.shift),!i.group.visible){i.landing.mesh.visible=!1;continue}eS=!0,i.group.position.copy(eu).multiplyScalar(-i.shift*ed),ey+=((em.x>2||s?0:.05*em.x)-ey)*.05,i.group.rotation.y=ey+.3*i.shift;let a=s?1:X((.62-i.shift)/.62,0,1);i.grown.forEach((e,t)=>e.scale.setScalar(i.size[t]*function(e,t,i){let a=Math.min(1,Math.max(0,(e-t/i*.45-.34)/.2));return 0===a?1e-4:1+2.2*Math.pow(a-1,3)+1.2*Math.pow(a-1,2)}(a,t,i.grown.length))),i.landing.uniforms.uArrive.value=a,i.landing.uniforms.uTime.value=e,i.landing.mesh.visible=a>0&&a<1,i.landing.mesh.position.copy(i.group.position),i.landing.mesh.scale.copy(i.group.scale),i.update?.(e,t),.5>Math.abs(i.shift)&&P.target.position.copy(i.group.position)}let a=eo.hero.height?(ex-eo.hero.top)/eo.hero.height:0,r=1-ep("contact",ex),o=!eS&&(a<1.35||r>.02);if($.visible=Q.group.visible=o,o){let o=r>.02,n=o?(1-Math.min(r,1))*3.2:s?3.4*a:5*Y(a,.1,1.3);x.position.set(o||s?0:1.4*Y(a,0,1.2),n,6.6),o&&B.signals.blown&&!s&&(eM=Math.min(1.1,eM+.2*t)),o&&B.signals.blown&&s&&(eM=1.1),K.uniforms.uRelease.value=o?eM:s?0:Y(a,.02,.95),K.uniforms.uTime.value=Q.uTime.value=e,K.uniforms.uShade.value.lerpColors(J,ee,i),Q.uDawn.value=i,Q.flowers.visible=o;let l=en?o?.42:.18:x.aspect*(o?.92:.8);K.group.position.set(l,en?o?-.62:.62:o?.05:.34,0),K.group.rotation.set(.1,.3,-.1),K.group.scale.setScalar(en?o?.42:.72:o?.8:1.12),K.stem.scale.x=en?-1:1,x.updateMatrixWorld(),eg.set(em.x,em.y,.5).unproject(x).sub(x.position).normalize(),eg.multiplyScalar(-(x.position.z-.5)/eg.z).add(x.position),ev.lerp(K.group.worldToLocal(eg),.12),K.uniforms.uPointer.value.copy(ev),P.target.position.set(0,0,0),T.uniforms.uLift.value=(en&&!o?.13:0)-.16*n,T.uniforms.uHills.value=1}else T.uniforms.uHills.value=0;P.color.lerpColors(_,q,i),eS?P.position.set(7.5-12*i,6.2+1.5*i,5.2+2*i).add(P.target.position):P.position.set(4,1.4+4*i,i>.5?5:-6),P.intensity=eS?2.9:3.4-i,C.intensity=eS?1.75+.7*i:1.1+i,T.uniforms.uDawn.value=b.uniforms.uDawn.value=i,T.uniforms.uTime.value=b.uniforms.uTime.value=e,T.uniforms.uSun.value.set(eS?.8:.74,eS?.34:.3);let n=eS&&er?1:0;for(let e of(T.uniforms.uLinear.value=b.uniforms.uLinear.value=n,ea))e.landing.uniforms.uLinear.value=n;let l=Y(a,.3,1)*Y(ea[0].shift,.05,.8),h=.5*Math.max(0,...ea.map(e=>e.shift>0&&e.shift<1?Math.sin(e.shift*Math.PI):0)),d=eM>.2&&r>.5?.5*Math.sin(X((eM-.2)/.9,0,1)*Math.PI):0;if(b.uniforms.uAmount.value=s?0:Math.max(l,h,d),b.uniforms.uTravel.value=ex/es*.4+(r>.5?eM:0),b.mesh.visible=b.uniforms.uAmount.value>.01,c.shadowMap.needsUpdate=eS,eS&&er)er.render();else{let e=eS?y:x;c.clear(),c.render(m,e),(eS||o)&&c.render(v,e),(b.mesh.visible||eS)&&c.render(w,e)}s||eC||eU(ew.getDelta())},eb=performance.now(),eP=0,eC=!1,eE=()=>{eb=performance.now()},e_=()=>{(eC=performance.now()-eb>6e3)&&++eP%(eS||$.visible?2:6)||eT()},eA=()=>{er?.passes.forEach(e=>e.dispose()),er?.dispose(),er=null},eD=0,eR=0,eU=e=>{e>.2||(eR++,e>.037&&eD++,eR<90||(eD>45&&eh>.5&&(er?eA():eh*=.75,ef()),eR=eD=0))},eI=0,eN=()=>{eI||(eI=requestAnimationFrame(()=>{eI=0,eT()}))},ez=()=>c.setAnimationLoop(s||document.hidden?null:e_),eL=e=>{eE(),"touch"!==e.pointerType&&(em.x=e.clientX/window.innerWidth*2-1,em.y=1-e.clientY/window.innerHeight*2)},eG=()=>{for(let e of(eE(),ea))e.sync();s&&eN()},eF=e=>{e.preventDefault(),c.setAnimationLoop(null),n()},eB=new ResizeObserver(()=>{ef(),eT()});for(let t of(eB.observe(e),eB.observe(a),window.addEventListener("pointermove",eL,{passive:!0}),window.addEventListener("journey:signal",eG),window.addEventListener("scroll",s?eN:eE,{passive:!0}),document.addEventListener("visibilitychange",ez),e.addEventListener("webglcontextlost",eF),ef(),eG(),ea))t.group.visible=!0;return c.compile(v,y),eT(),ez(),{info:()=>({...c.info.render,quality:eh,ao:!!er}),dispose(){for(let t of(c.setAnimationLoop(null),cancelAnimationFrame(eI),eB.disconnect(),window.removeEventListener("pointermove",eL),window.removeEventListener("journey:signal",eG),window.removeEventListener("scroll",s?eN:eE),document.removeEventListener("visibilitychange",ez),e.removeEventListener("webglcontextlost",eF),[m,v,w]))t.traverse(e=>{for(let t of(e.geometry?.dispose(),[e.material].flat())){if(!t)continue;let{map:e,bumpMap:i}=t;e?.dispose(),i?.dispose(),t.dispose()}});eA(),P.dispose(),c.dispose(),c.forceContextLoss()}}}],36975)}]);