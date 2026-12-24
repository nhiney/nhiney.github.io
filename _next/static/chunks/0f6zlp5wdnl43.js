(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,36975,e=>{"use strict";var t=e.i(90072),a=e.i(8560),i=e.i(38671);let r={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:"x",SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new t.Vector2},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new t.Matrix4},cameraProjectionMatrixInverse:{value:new t.Matrix4},cameraWorldMatrix:{value:new t.Matrix4},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new t.Vector3(-1,-1,-1)},sceneBoxMax:{value:new t.Vector3(1,1,1)}},vertexShader:`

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
		}`},o={name:"GTAODepthShader",defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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

		}`},n={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`},s={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:l(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new t.Vector2},cameraProjectionMatrixInverse:{value:new t.Matrix4},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function l(e,a,i){let r=function(e,a,i){let r=[];for(let o=0;o<e;o++){let n=2*Math.PI*a*o/e,s=Math.pow(o/(e-1),i);r.push(new t.Vector3(Math.cos(n),Math.sin(n),s))}return r}(e,a,i),o="vec3[SAMPLES](";for(let t=0;t<e;t++){let a=r[t];o+=`vec3(${a.x}, ${a.y}, ${a.z})${t<e-1?",":")"}`}return o}let u={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};class d{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(256*e.random());this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[255&e];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let a,i,r,o,n,s=.5*(Math.sqrt(3)-1)*(e+t),l=Math.floor(e+s),u=Math.floor(t+s),d=(3-Math.sqrt(3))/6,c=(l+u)*d,h=e-(l-c),f=t-(u-c);h>f?(o=1,n=0):(o=0,n=1);let m=h-o+d,p=f-n+d,v=h-1+2*d,g=f-1+2*d,w=255&l,x=255&u,y=this.perm[w+this.perm[x]]%12,M=this.perm[w+o+this.perm[x+n]]%12,b=this.perm[w+1+this.perm[x+1]]%12,S=.5-h*h-f*f;S<0?a=0:(S*=S,a=S*S*this._dot(this.grad3[y],h,f));let T=.5-m*m-p*p;T<0?i=0:(T*=T,i=T*T*this._dot(this.grad3[M],m,p));let P=.5-v*v-g*g;return P<0?r=0:(P*=P,r=P*P*this._dot(this.grad3[b],v,g)),70*(a+i+r)}noise3d(e,t,a){let i,r,o,n,s,l,u,d,c,h,f=1/3*(e+t+a),m=Math.floor(e+f),p=Math.floor(t+f),v=Math.floor(a+f),g=1/6*(m+p+v),w=e-(m-g),x=t-(p-g),y=a-(v-g);w>=x?x>=y?(s=1,l=0,u=0,d=1,c=1,h=0):(w>=y?(s=1,l=0,u=0):(s=0,l=0,u=1),d=1,c=0,h=1):x<y?(s=0,l=0,u=1,d=0,c=1,h=1):w<y?(s=0,l=1,u=0,d=0,c=1,h=1):(s=0,l=1,u=0,d=1,c=1,h=0);let M=w-s+1/6,b=x-l+1/6,S=y-u+1/6,T=w-d+1/6*2,P=x-c+1/6*2,A=y-h+1/6*2,R=w-1+1/6*3,D=x-1+1/6*3,E=y-1+1/6*3,C=255&m,z=255&p,U=255&v,_=this.perm[C+this.perm[z+this.perm[U]]]%12,I=this.perm[C+s+this.perm[z+l+this.perm[U+u]]]%12,N=this.perm[C+d+this.perm[z+c+this.perm[U+h]]]%12,G=this.perm[C+1+this.perm[z+1+this.perm[U+1]]]%12,V=.6-w*w-x*x-y*y;V<0?i=0:(V*=V,i=V*V*this._dot3(this.grad3[_],w,x,y));let B=.6-M*M-b*b-S*S;B<0?r=0:(B*=B,r=B*B*this._dot3(this.grad3[I],M,b,S));let F=.6-T*T-P*P-A*A;F<0?o=0:(F*=F,o=F*F*this._dot3(this.grad3[N],T,P,A));let L=.6-R*R-D*D-E*E;return L<0?n=0:(L*=L,n=L*L*this._dot3(this.grad3[G],R,D,E)),32*(i+r+o+n)}noise4d(e,t,a,i){let r,o,n,s,l,u=this.grad4,d=this.simplex,c=this.perm,h=(5-Math.sqrt(5))/20,f=(Math.sqrt(5)-1)/4*(e+t+a+i),m=Math.floor(e+f),p=Math.floor(t+f),v=Math.floor(a+f),g=Math.floor(i+f),w=(m+p+v+g)*h,x=e-(m-w),y=t-(p-w),M=a-(v-w),b=i-(g-w),S=32*(x>y)+16*(x>M)+8*(y>M)+4*(x>b)+2*(y>b)+ +(M>b),T=+(d[S][0]>=3),P=+(d[S][1]>=3),A=+(d[S][2]>=3),R=+(d[S][3]>=3),D=+(d[S][0]>=2),E=+(d[S][1]>=2),C=+(d[S][2]>=2),z=+(d[S][3]>=2),U=+(d[S][0]>=1),_=+(d[S][1]>=1),I=+(d[S][2]>=1),N=+(d[S][3]>=1),G=x-T+h,V=y-P+h,B=M-A+h,F=b-R+h,L=x-D+2*h,O=y-E+2*h,k=M-C+2*h,H=b-z+2*h,j=x-U+3*h,W=y-_+3*h,Z=M-I+3*h,q=b-N+3*h,X=x-1+4*h,Y=y-1+4*h,K=M-1+4*h,$=b-1+4*h,Q=255&m,J=255&p,ee=255&v,et=255&g,ea=c[Q+c[J+c[ee+c[et]]]]%32,ei=c[Q+T+c[J+P+c[ee+A+c[et+R]]]]%32,er=c[Q+D+c[J+E+c[ee+C+c[et+z]]]]%32,eo=c[Q+U+c[J+_+c[ee+I+c[et+N]]]]%32,en=c[Q+1+c[J+1+c[ee+1+c[et+1]]]]%32,es=.6-x*x-y*y-M*M-b*b;es<0?r=0:(es*=es,r=es*es*this._dot4(u[ea],x,y,M,b));let el=.6-G*G-V*V-B*B-F*F;el<0?o=0:(el*=el,o=el*el*this._dot4(u[ei],G,V,B,F));let eu=.6-L*L-O*O-k*k-H*H;eu<0?n=0:(eu*=eu,n=eu*eu*this._dot4(u[er],L,O,k,H));let ed=.6-j*j-W*W-Z*Z-q*q;ed<0?s=0:(ed*=ed,s=ed*ed*this._dot4(u[eo],j,W,Z,q));let ec=.6-X*X-Y*Y-K*K-$*$;return ec<0?l=0:(ec*=ec,l=ec*ec*this._dot4(u[en],X,Y,K,$)),27*(r+o+n+s+l)}_dot(e,t,a){return e[0]*t+e[1]*a}_dot3(e,t,a,i){return e[0]*t+e[1]*a+e[2]*i}_dot4(e,t,a,i,r){return e[0]*t+e[1]*a+e[2]*i+e[3]*r}}class c extends i.Pass{constructor(e,a,l=512,d=512,c,h,f){super(),this.width=l,this.height=d,this.clear=!0,this.camera=a,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=function(e=5){let a=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),i=function(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),a=t*t,i=Array(a).fill(0),r=Math.floor(t/2),o=t-1;for(let e=1;e<=a;){if(-1===r&&o===t?(o=t-2,r=0):(o===t&&(o=0),r<0&&(r=t-1)),0!==i[r*t+o]){o-=2,r++;continue}i[r*t+o]=e++,o++,r--}return i}(a),r=i.length,o=new Uint8Array(4*r);for(let e=0;e<r;++e){let a=2*Math.PI*i[e]/r,n=new t.Vector3(Math.cos(a),Math.sin(a),0).normalize();o[4*e]=(.5*n.x+.5)*255,o[4*e+1]=(.5*n.y+.5)*255,o[4*e+2]=127,o[4*e+3]=255}let n=new t.DataTexture(o,a,a);return n.wrapS=t.RepeatWrapping,n.wrapT=t.RepeatWrapping,n.needsUpdate=!0,n}(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new t.WebGLRenderTarget(this.width,this.height,{type:t.HalfFloatType}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new t.ShaderMaterial({defines:Object.assign({},r.defines),uniforms:t.UniformsUtils.clone(r.uniforms),vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,blending:t.NoBlending,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new t.MeshNormalMaterial,this.normalMaterial.blending=t.NoBlending,this.pdMaterial=new t.ShaderMaterial({defines:Object.assign({},s.defines),uniforms:t.UniformsUtils.clone(s.uniforms),vertexShader:s.vertexShader,fragmentShader:s.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new t.ShaderMaterial({defines:Object.assign({},o.defines),uniforms:t.UniformsUtils.clone(o.uniforms),vertexShader:o.vertexShader,fragmentShader:o.fragmentShader,blending:t.NoBlending}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new t.ShaderMaterial({uniforms:t.UniformsUtils.clone(u.uniforms),vertexShader:u.vertexShader,fragmentShader:u.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:t.DstColorFactor,blendDst:t.ZeroFactor,blendEquation:t.AddEquation,blendSrcAlpha:t.DstAlphaFactor,blendDstAlpha:t.ZeroFactor,blendEquationAlpha:t.AddEquation}),this.blendMaterial=new t.ShaderMaterial({uniforms:t.UniformsUtils.clone(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:t.CustomBlending,blendSrc:t.DstColorFactor,blendDst:t.ZeroFactor,blendEquation:t.AddEquation,blendSrcAlpha:t.DstAlphaFactor,blendDstAlpha:t.ZeroFactor,blendEquationAlpha:t.AddEquation}),this._fsQuad=new i.FullScreenQuad(null),this._originalClearColor=new t.Color,this.setGBuffer(c?c.depthTexture:void 0,c?c.normalTexture:void 0),void 0!==h&&this.updateGtaoMaterial(h),void 0!==f&&this.updatePdMaterial(f)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,a){void 0!==e?(this.depthTexture=e,this.normalTexture=a,this._renderGBuffer=!1):(this.depthTexture=new t.DepthTexture,this.depthTexture.format=t.DepthStencilFormat,this.depthTexture.type=t.UnsignedInt248Type,this.normalRenderTarget=new t.WebGLRenderTarget(this.width,this.height,{minFilter:t.NearestFilter,magFilter:t.NearestFilter,type:t.HalfFloatType,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0);let i=+!!this.normalTexture,r=this.depthTexture===this.normalTexture?"w":"x";this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=i,this.gtaoMaterial.defines.DEPTH_SWIZZLING=r,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=i,this.pdMaterial.defines.DEPTH_SWIZZLING=r,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=1!==this.gtaoMaterial.defines.SCENE_CLIP_BOX,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=0===this.gtaoMaterial.defines.SCENE_CLIP_BOX,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){void 0!==e.radius&&(this.gtaoMaterial.uniforms.radius.value=e.radius),void 0!==e.distanceExponent&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),void 0!==e.thickness&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),void 0!==e.distanceFallOff&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),void 0!==e.scale&&(this.gtaoMaterial.uniforms.scale.value=e.scale),void 0!==e.samples&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),void 0!==e.screenSpaceRadius&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;void 0!==e.lumaPhi&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),void 0!==e.depthPhi&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),void 0!==e.normalPhi&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),void 0!==e.radius&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),void 0!==e.radiusExponent&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),void 0!==e.rings&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),void 0!==e.samples&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=l(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,a,i){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,0xffffff,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,0xffffff,1),this.output){case c.OUTPUT.Off:break;case c.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=i.texture,this.copyMaterial.blending=t.NoBlending,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:a);break;case c.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=t.NoBlending,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:a);break;case c.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=t.NoBlending,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:a);break;case c.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:a);break;case c.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=t.NoBlending,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:a);break;case c.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=i.texture,this.copyMaterial.blending=t.NoBlending,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:a),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:a);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}_renderPass(e,t,a,i,r){e.getClearColor(this._originalClearColor);let o=e.getClearAlpha(),n=e.autoClear;e.setRenderTarget(a),e.autoClear=!1,null!=i&&(e.setClearColor(i),e.setClearAlpha(r||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=n,e.setClearColor(this._originalClearColor),e.setClearAlpha(o)}_renderOverride(e,t,a,i,r){e.getClearColor(this._originalClearColor);let o=e.getClearAlpha(),n=e.autoClear;e.setRenderTarget(a),e.autoClear=!1,i=t.clearColor||i,r=t.clearAlpha||r,null!=i&&(e.setClearColor(i),e.setClearAlpha(r||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=n,e.setClearColor(this._originalClearColor),e.setClearAlpha(o)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let a=new d,i=new Uint8Array(e*e*4);for(let t=0;t<e;t++)for(let r=0;r<e;r++){let o=t,n=r;i[(t*e+r)*4]=(.5*a.noise(o,n)+.5)*255,i[(t*e+r)*4+1]=(.5*a.noise(o+e,n)+.5)*255,i[(t*e+r)*4+2]=(.5*a.noise(o,n+e)+.5)*255,i[(t*e+r)*4+3]=(.5*a.noise(o+e,n+e)+.5)*255}let r=new t.DataTexture(i,e,e,t.RGBAFormat,t.UnsignedByteType);return r.wrapS=t.RepeatWrapping,r.wrapT=t.RepeatWrapping,r.needsUpdate=!0,r}}c.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var h=t;let f=new h.Vector3;function m(e,t,a,i,r,o){let n=2*Math.PI*r/4,s=Math.max(o-2*r,0),l=Math.PI/4;f.copy(t),f[i]=0,f.normalize();let u=.5*n/(n+s),d=1-f.angleTo(e)/l;return 1===Math.sign(f[a])?d*u:s/(n+s)+u+u*(1-d)}class p extends h.BoxGeometry{constructor(e=1,t=1,a=1,i=2,r=.1){const o=2*i+1;if(r=Math.min(e/2,t/2,a/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:a,segments:i,radius:r},1===o)return;const n=this.toNonIndexed();this.index=null,this.attributes.position=n.attributes.position,this.attributes.normal=n.attributes.normal,this.attributes.uv=n.attributes.uv;const s=new h.Vector3,l=new h.Vector3,u=new h.Vector3(e,t,a).divideScalar(2).subScalar(r),d=this.attributes.position.array,c=this.attributes.normal.array,f=this.attributes.uv.array,p=d.length/6,v=new h.Vector3,g=.5/o;for(let i=0,o=0;i<d.length;i+=3,o+=2)switch(s.fromArray(d,i),l.copy(s),l.x-=Math.sign(l.x)*g,l.y-=Math.sign(l.y)*g,l.z-=Math.sign(l.z)*g,l.normalize(),d[i+0]=u.x*Math.sign(s.x)+l.x*r,d[i+1]=u.y*Math.sign(s.y)+l.y*r,d[i+2]=u.z*Math.sign(s.z)+l.z*r,c[i+0]=l.x,c[i+1]=l.y,c[i+2]=l.z,Math.floor(i/p)){case 0:v.set(1,0,0),f[o+0]=m(v,l,"z","y",r,a),f[o+1]=1-m(v,l,"y","z",r,t);break;case 1:v.set(-1,0,0),f[o+0]=1-m(v,l,"z","y",r,a),f[o+1]=1-m(v,l,"y","z",r,t);break;case 2:v.set(0,1,0),f[o+0]=1-m(v,l,"x","z",r,e),f[o+1]=m(v,l,"z","x",r,a);break;case 3:v.set(0,-1,0),f[o+0]=1-m(v,l,"x","z",r,e),f[o+1]=1-m(v,l,"z","x",r,a);break;case 4:v.set(0,0,1),f[o+0]=1-m(v,l,"x","y",r,e),f[o+1]=1-m(v,l,"y","x",r,t);break;case 5:v.set(0,0,-1),f[o+0]=m(v,l,"x","y",r,e),f[o+1]=1-m(v,l,"y","x",r,t)}}static fromJSON(e){return new p(e.width,e.height,e.depth,e.segments,e.radius)}}function v(e,a=!1){let i=null!==e[0].index,r=new Set(Object.keys(e[0].attributes)),o=new Set(Object.keys(e[0].morphAttributes)),n={},s={},l=e[0].morphTargetsRelative,u=new t.BufferGeometry,d=0;for(let t=0;t<e.length;++t){let c=e[t],h=0;if(i!==(null!==c.index))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let e in c.attributes){if(!r.has(e))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+'. All geometries must have compatible attributes; make sure "'+e+'" attribute exists among all geometries, or in none of them.'),null;void 0===n[e]&&(n[e]=[]),n[e].push(c.attributes[e]),h++}if(h!==r.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". Make sure all geometries have the same number of attributes."),null;if(l!==c.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let e in c.morphAttributes){if(!o.has(e))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+".  .morphAttributes must be consistent throughout all geometries."),null;void 0===s[e]&&(s[e]=[]),s[e].push(c.morphAttributes[e])}if(a){let e;if(i)e=c.index.count;else{if(void 0===c.attributes.position)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". The geometry must have either an index or a position attribute"),null;e=c.attributes.position.count}u.addGroup(d,e,t),d+=e}}if(i){let t=0,a=[];for(let i=0;i<e.length;++i){let r=e[i].index;for(let e=0;e<r.count;++e)a.push(r.getX(e)+t);t+=e[i].attributes.position.count}u.setIndex(a)}for(let e in n){let t=g(n[e]);if(!t)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+e+" attribute."),null;u.setAttribute(e,t)}for(let e in s){let t=s[e][0].length;if(0!==t){u.morphAttributes=u.morphAttributes||{},u.morphAttributes[e]=[];for(let a=0;a<t;++a){let t=[];for(let i=0;i<s[e].length;++i)t.push(s[e][i][a]);let i=g(t);if(!i)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+e+" morphAttribute."),null;u.morphAttributes[e].push(i)}}}return u}function g(e){let a,i,r,o=-1,n=0;for(let t=0;t<e.length;++t){let s=e[t];if(void 0===a&&(a=s.array.constructor),a!==s.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(void 0===i&&(i=s.itemSize),i!==s.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(void 0===r&&(r=s.normalized),r!==s.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(-1===o&&(o=s.gpuType),o!==s.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;n+=s.count*i}let s=new a(n),l=new t.BufferAttribute(s,i,r),u=0;for(let t=0;t<e.length;++t){let a=e[t];if(a.isInterleavedBufferAttribute){let e=u/i;for(let t=0,r=a.count;t<r;t++)for(let r=0;r<i;r++){let i=a.getComponent(t,r);l.setComponent(t+e,r,i)}}else s.set(a.array,u);u+=a.count*i}return void 0!==o&&(l.gpuType=o),l}var w=e.i(11694);let x="#14213D",y="#F5C518",M=(e,t,a,i=0,r=0,o=0,n=.012)=>new p(e,t,a,2,Math.min(n,e/2.1,t/2.1,a/2.1)).translate(i,r,o),b=(e,a,i,r,o,n)=>new t.BoxGeometry(e,a,i).toNonIndexed().translate(r,o,n);function S(e){let a=function(){let e=document.createElement("canvas");e.width=e.height=128;let a=e.getContext("2d"),i=a.createImageData(128,128),r=(0,w.mulberry32)(5);for(let e=0;e<i.data.length;e+=4){let t=118+40*r();i.data.set([t,t,t,255],e)}a.putImageData(i,0,0);let o=new t.CanvasTexture(e);return o.wrapS=o.wrapT=t.RepeatWrapping,o.repeat.set(3,3),o}();return{paint:(e,i=.88)=>new t.MeshStandardMaterial({color:e,roughness:i,bumpMap:a,bumpScale:.7}),add:(a,i,r=e)=>{let o=new t.Mesh(a,i);return o.castShadow=o.receiveShadow=!0,r.add(o),o}}}function T(e,a=[]){let i=[];for(let r of(e.traverse(e=>{e instanceof t.Mesh||i.push(e)}),i)){let e=new Map;for(let i of r.children){if(!(i instanceof t.Mesh)||i instanceof t.InstancedMesh||i.children.length||a.includes(i))continue;let r=`${i.material.uuid} ${i.castShadow}`;e.set(r,[...e.get(r)??[],i])}for(let t of e.values()){if(t.length<2)continue;let e=v(t.map(e=>(e.updateMatrix(),(e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(e.matrix)))),[a]=t;r.remove(...t),a.geometry=e,a.position.set(0,0,0),a.rotation.set(0,0,0),r.add(a)}}}function P(e,a,i){let r=document.createElement("canvas");r.width=e,r.height=a,i(r.getContext("2d"));let o=new t.CanvasTexture(r);return o.colorSpace=t.SRGBColorSpace,o.anisotropy=8,o}let A=(e,a=.2)=>new t.MeshStandardMaterial({map:e,emissive:"#ffffff",emissiveMap:e,emissiveIntensity:a,roughness:.95});var R=e.i(95870),D=e.i(11173);function E(e){let a=(0,w.mulberry32)(4),i=(e,a,i)=>new t.Vector3(e,a,i),r=[{from:i(0,.1,0),via:i(.004,.16,0),to:i(0,.215,0),width:.0125,kind:0,steps:5},{from:i(0,.21,0),via:i(.008,.46,.004),to:i(0,.74,0),width:.0017,kind:1,steps:4}];for(let t=0;t<e;t++){let o=t/e*Math.PI*2+.25*a(),n=.55+.62*a(),s=.185+.05*a(),l=Math.cos(o)*Math.sin(n),u=Math.sin(o)*Math.sin(n),d=Math.cos(n);r.push({from:i(0,.74,0),via:i(l*s*.5,.74+d*s*.36,u*s*.5),to:i(l*s,.74+d*s,u*s),width:.0011,kind:2,steps:3})}return function(e){let a=[],i=[],r=[],o=[],n=new t.Vector3,s=new t.Vector3;for(let l of e){let e=new t.QuadraticBezierCurve3(l.from,l.via,l.to),u=a.length/3;for(let t=0;t<=l.steps;t++){let d=t/l.steps;for(let t of(e.getPoint(d,n),e.getTangent(d,s),[-1,1]))a.push(n.x,n.y,n.z),i.push(s.x,s.y,s.z),r.push(t,l.width,d,l.kind);if(t<l.steps){let e=u+2*t;o.push(e,e+1,e+2,e+1,e+3,e+2)}}}let l=new t.InstancedBufferGeometry;return l.setAttribute("position",new t.Float32BufferAttribute(a,3)),l.setAttribute("aDir",new t.Float32BufferAttribute(i,3)),l.setAttribute("aInfo",new t.Float32BufferAttribute(r,4)),l.setIndex(o),l}(r)}let C=(e,t,...a)=>{e.lineWidth=t,e.beginPath();for(let t=0;t<a.length;t+=2)e.lineTo(a[t],a[t+1]);e.stroke()},z=[e=>{for(let[t,a]of(e.beginPath(),[[4,158],[252,146],[222,208],[26,208]]))e.lineTo(t,a);e.fill(),e.fillRect(14,66,34,80),e.fillRect(8,58,46,9),e.fillRect(24,34,13,18),[[0,1,2],[0,1,2],[0,1]].forEach((t,a)=>t.forEach(t=>e.fillRect(68+58*t,118-36*a,47,25))),C(e,6,...Array.from({length:27},(e,t)=>[10*t,230+6*Math.sin(.95*t)]).flat()),e.globalCompositeOperation="destination-out",C(e,7,20,82,42,82),C(e,7,20,100,42,100)},e=>{e.beginPath(),e.arc(164,34,20,0,7),e.fill(),C(e,32,148,74,124,128),C(e,15,150,72,180,104,210,84),C(e,15,142,72,100,82,84,118),C(e,21,126,132,172,154,158,208,182,212),C(e,21,120,132,100,182,44,186,36,166)},e=>{e.beginPath(),e.moveTo(128,226),e.bezierCurveTo(-30,118,34,8,128,74),e.bezierCurveTo(222,8,286,118,128,226),e.fill(),e.globalCompositeOperation="destination-out",C(e,11,0,128,84,128,100,96,122,164,142,112,152,128,256,128)}],U=`
  varying float vAlpha, vSpin, vGold;
  void main() {
    // A bright heart and nine fine hairs.
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float d = length(q);
    float hair = pow(abs(cos(atan(q.y, q.x) * 4.5 + vSpin)), 10.0) * smoothstep(1.0, 0.25, d);
    float a = max(smoothstep(0.3, 0.08, d), hair * 0.75) * vAlpha;
    if (a < 0.02) discard;
    gl_FragColor = vec4(mix(vec3(0.95, 0.97, 1.0), vec3(0.98, 0.80, 0.20), vGold), a);
  }
`;var _=t;let I=(e,t,a,i=new _.Vector3)=>{let r=2*t,o=Math.PI*a,n=(e%1+1)%1*(2*r+2*o);return n<r?i.set(-t+n,0,a):(n-=r)<o?i.set(t+Math.sin(n/a)*a,0,Math.cos(n/a)*a):(n-=o)<r?i.set(t-n,0,-a):(n-=r,i.set(-t-Math.sin(n/a)*a,0,-Math.cos(n/a)*a))},N=(e,t)=>{let a=new _.Shape;return a.moveTo(-e,-t),a.lineTo(e,-t),a.absarc(e,0,t,-Math.PI/2,Math.PI/2,!1),a.lineTo(-e,t),a.absarc(-e,0,t,Math.PI/2,1.5*Math.PI,!1),a},G={hero:0,wind:.08,harbour:.32,track:.56,clinic:.82,experience:1,contact:1},V=Object.keys(G),B=t.MathUtils.clamp,F=t.MathUtils.lerp,L=t.MathUtils.smoothstep;e.s(["createStage",0,function(e,{root:r,papers:o,days:n,still:s,onLost:l}){var u;let d,h,f,m,p,g,C,O=new a.WebGLRenderer({canvas:e,antialias:!0,powerPreference:"high-performance"});O.toneMapping=t.NoToneMapping,O.shadowMap.enabled=!0,O.shadowMap.type=t.PCFShadowMap,O.shadowMap.autoUpdate=!1,O.autoClear=!1;let k=window.innerWidth<768,H=getComputedStyle(r).getPropertyValue("--j-text")||"sans-serif",j=new t.Scene,W=new t.Scene,Z=new t.Scene,q=new t.PerspectiveCamera(30,1,.1,60),X=new t.PerspectiveCamera(26,1,1,60),Y=(d={uDawn:{value:0},uAspect:{value:1},uTime:{value:0},uHills:{value:1},uLift:{value:0},uSun:{value:new t.Vector2(.74,.3)}},h=new t.ShaderMaterial({uniforms:d,depthTest:!1,depthWrite:!1,vertexShader:`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }
    `,fragmentShader:`
      varying vec2 vUv;
      uniform float uDawn, uAspect, uTime, uHills, uLift;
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
        gl_FragColor = vec4(c, 1.0);
      }
    `}),(f=new t.Mesh(new t.PlaneGeometry(2,2),h)).frustumCulled=!1,f.renderOrder=-10,{mesh:f,uniforms:d}),K=function(e,a){let i=E(a),r=(0,w.mulberry32)(61),o=new Float32Array(4*e),n=new Float32Array(4*e);for(let t=0;t<e;t++)o.set([r(),r()-.5,r(),t%3],4*t),n.set([r(),r(),r(),r()],4*t);i.setAttribute("aAt",new t.InstancedBufferAttribute(o,4)),i.setAttribute("aRand",new t.InstancedBufferAttribute(n,4)),i.instanceCount=e;let s={uTravel:{value:0},uAmount:{value:0},uTime:{value:0},uPixel:{value:.001},uAspect:{value:1},uDawn:{value:0},uWords:{value:.3}},l=new t.Mesh(i,new t.ShaderMaterial({uniforms:s,transparent:!0,depthWrite:!1,depthTest:!1,side:t.DoubleSide,vertexShader:`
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
      uniform float uDawn;
      varying float vAlpha, vKind, vT, vNear;
      void main() {
        vec3 hair = mix(vec3(0.82, 0.88, 0.98), vec3(1.0, 0.98, 0.93), vNear);
        vec3 col = vKind < 0.5 ? vec3(0.42, 0.30, 0.20) : hair;
        gl_FragColor = vec4(col, vAlpha * (vKind > 1.5 ? 0.95 - vT * 0.3 : 0.9));
      }
    `}));return l.frustumCulled=!1,l.renderOrder=6,{mesh:l,uniforms:s}}(k?70:190,k?16:24);j.add(Y.mesh);let $=function(e){let a=(0,w.mulberry32)(47),i=new t.BufferGeometry,r=new Float32Array(4*e).map(()=>a()),[o,n,s]=z.map(t=>(function(e,t,a){let i=document.createElement("canvas");i.width=i.height=256;let r=i.getContext("2d",{willReadFrequently:!0});r.lineCap=r.lineJoin="round",e(r);let{data:o}=r.getImageData(0,0,256,256),n=(e,t)=>e>=0&&t>=0&&e<256&&t<256&&o[(256*Math.floor(t)+Math.floor(e))*4+3]>127,s=new Float32Array(3*t);for(let e=0;e<t;){let t=256*a(),i=256*a();n(t,i)&&(n(t-5,i)&&n(t+5,i)&&n(t,i-5)&&n(t,i+5)&&a()>.12||s.set([t/128-1,1-i/128,(a()-.5)*.24],3*e++))}return s})(t,e,a));i.setAttribute("position",new t.BufferAttribute(o,3)),i.setAttribute("aRunner",new t.BufferAttribute(n,3)),i.setAttribute("aHeart",new t.BufferAttribute(s,3)),i.setAttribute("aRand",new t.BufferAttribute(r,4));let l={uForm:{value:0},uTime:{value:0},uSize:{value:20}},u=new t.Points(i,new t.ShaderMaterial({uniforms:l,transparent:!0,depthWrite:!1,depthTest:!1,vertexShader:`
      attribute vec3 aRunner, aHeart; attribute vec4 aRand;
      uniform float uForm, uTime, uSize;
      varying float vAlpha, vSpin, vGold;
      vec3 turned(vec3 p, float a) { return vec3(p.x * cos(a) + p.z * sin(a), p.y, p.z * cos(a) - p.x * sin(a)); }
      void main() {
        float leg = min(floor(uForm), 3.0);
        // Each seed sets off in its own time, on its own bend.
        float t = smoothstep(0.0, 1.0, clamp((uForm - leg) * 1.7 - aRand.x * 0.7, 0.0, 1.0));
        vec3 loose = vec3(aRand.y * 7.0 - 4.8, aRand.z * 4.4 - 2.2, aRand.w * 3.0 - 1.8);
        vec3 down = vec3(aRand.y * 6.0 - 3.0, -2.4 - aRand.z * 1.6, aRand.w * 2.0);
        float sway = sin(uTime * 0.45) * 0.3;
        vec3 ship = turned(position, sway), runner = turned(aRunner, sway), heart = turned(aHeart * (1.0 + 0.035 * pow(max(0.0, sin(uTime * 3.6)), 6.0)), sway);
        vec3 a = leg < 0.5 ? loose : leg < 1.5 ? ship : leg < 2.5 ? runner : heart;
        vec3 b = leg < 0.5 ? ship : leg < 1.5 ? runner : leg < 2.5 ? heart : down;
        float mid = sin(t * 3.14159);
        vec3 p = mix(a, b, t);
        p += mid * 0.5 * vec3(sin(aRand.y * 40.0 + t * 4.0), cos(aRand.z * 40.0 + t * 3.0), sin(aRand.w * 40.0));
        p += 0.012 * vec3(sin(uTime + aRand.y * 40.0), cos(uTime * 1.2 + aRand.z * 40.0), 0.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (0.55 + aRand.w * 0.75) * (1.0 + mid * 0.5) * 6.0 / -mv.z;
        float there = leg < 0.5 ? t : leg > 2.5 ? 1.0 - t : 1.0;
        vAlpha = there * (0.7 + aRand.z * 0.3);
        vSpin = aRand.x * 6.28 + mid * 2.0;
        vGold = step(0.93, aRand.y);
      }
    `,fragmentShader:U}));return u.frustumCulled=!1,u.renderOrder=8,u.visible=!1,{mesh:u,uniforms:l}}(k?1500:3400),Q=(u=k?90:160,m=(0,w.mulberry32)(19),(p=new t.BufferGeometry).setAttribute("position",new t.BufferAttribute(new Float32Array(3*u),3)),p.setAttribute("aRand",new t.BufferAttribute(new Float32Array(4*u).map(()=>m()),4)),g={uAge:{value:1},uSize:{value:20}},(C=new t.Points(p,new t.ShaderMaterial({uniforms:g,transparent:!0,depthWrite:!1,depthTest:!1,vertexShader:`
      attribute vec4 aRand;
      uniform float uAge, uSize;
      varying float vAlpha, vSpin, vGold;
      void main() {
        float t = clamp(uAge * 1.25 - aRand.w * 0.25, 0.0, 1.0), out_ = 1.0 - pow(1.0 - t, 3.0);
        float a = aRand.x * 6.28318, lift = 0.5 + aRand.y * 1.1;
        vec3 p = vec3(cos(a), 0.0, sin(a)) * (0.3 + aRand.z * 1.5) * out_;
        p.y = lift * 2.1 * out_ - t * t * 1.5;
        p.x += t * t * 1.4 + sin(t * 9.0 + a) * 0.12 * t;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (1.0 + aRand.y) * (1.0 - t * 0.4);
        vAlpha = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.55, t);
        vSpin = a + t * 5.0;
        vGold = step(0.35, aRand.z);
      }
    `,fragmentShader:U}))).frustumCulled=!1,C.renderOrder=9,C.visible=!1,{mesh:C,uniforms:g});Z.add(K.mesh,$.mesh,Q.mesh);let J=new t.DirectionalLight("#ffd2a0",3);J.castShadow=!0,J.shadow.mapSize.setScalar(k?1024:2048),J.shadow.radius=5,J.shadow.normalBias=.03,Object.assign(J.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:30});let ee=new t.HemisphereLight("#a9c6f2","#3b4c6d",1);W.add(J,J.target,ee);let et=new t.Color("#ffd2a0"),ea=new t.Color("#fff3df"),ei=function({seeds:e,hairs:a}){let i=new t.Group,r=(0,w.mulberry32)(21),o={uTime:{value:0},uRelease:{value:0},uGather:{value:1},uPointer:{value:new t.Vector3(99,99,0)},uPixel:{value:.001},uLight:{value:new t.Vector3(.45,.12,-1).normalize()},uShade:{value:new t.Color("#6f8fc4")},uLit:{value:new t.Color("#fff4dc")}},n=E(a),s=new Float32Array(3*e),l=new Float32Array(4*e);for(let t=0;t<e;t++){let a=1-(t+.5)/e*1.93,i=2.399963*t+(r()-.5)*.12,o=Math.sqrt(Math.max(0,1-a*a));s.set([Math.cos(i)*o,a,Math.sin(i)*o],3*t),l.set([r(),r(),r(),r()],4*t)}n.setAttribute("aN",new t.InstancedBufferAttribute(s,3)),n.setAttribute("aRand",new t.InstancedBufferAttribute(l,4)),n.instanceCount=e;let u=new Float32Array(3*e),d=new Float32Array(3*e),c=new t.InstancedBufferAttribute(u,3).setUsage(t.DynamicDrawUsage);n.setAttribute("aOff",c);let h=!1,f=new t.ShaderMaterial({uniforms:o,transparent:!0,depthWrite:!1,side:t.DoubleSide,vertexShader:`
      attribute vec3 aDir, aN, aOff;
      attribute vec4 aInfo, aRand;
      uniform float uTime, uRelease, uGather, uPixel;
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
        p += aN * gone * 0.9;

        // The opening: from all over the sky, each on its own bend, into place.
        float home = clamp(uGather * 1.6 - aRand.x * 0.6, 0.0, 1.0);
        float far = pow(1.0 - home, 3.0);
        vec3 from = vec3(-6.5 + 9.0 * aRand.y, -1.2 + 4.2 * aRand.z, -3.0 + 5.5 * aRand.w);
        p += from * far + vec3(sin(home * 5.0 + aRand.z * 6.28), cos(home * 4.0 + aRand.y * 6.28), 0.0) * 0.55 * far * home * 4.0;
        p += aOff;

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
        vAlpha *= smoothstep(0.0, 0.25, home) * smoothstep(0.12, 0.6, -mv.z); // nothing pokes the lens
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
    `}),m=new t.Mesh(n,f);m.frustumCulled=!1,m.renderOrder=3,i.add(m);let p=new t.Mesh(new t.SphereGeometry(.11200000000000002,32,24),new t.MeshStandardMaterial({color:"#8d8464",roughness:1}));p.scale.y=.86,i.add(p);let v=new t.MeshStandardMaterial({color:"#5c7a4c",roughness:.85,side:t.DoubleSide}),g=new t.PlaneGeometry(.052,.34,2,10),x=g.attributes.position;for(let e=0;e<x.count;e++){let t=.5-x.getY(e)/.34,a=x.getX(e)*Math.pow(Math.max(0,1-t),.6)*1.1;x.setXYZ(e,a,-.055-.17*Math.sin(1.75*t)-.06*t,.045+.105*Math.sin(2.6*t)+.35*Math.abs(a))}g.computeVertexNormals();let y=new t.InstancedMesh(g,v,17),M=new t.Matrix4,b=new t.Euler;for(let e=0;e<17;e++){let a=.85+.35*r();M.makeRotationFromEuler(b.set(0,e/17*Math.PI*2+.2*r(),0)).scale(new t.Vector3(1,a,a)),y.setMatrixAt(e,M)}i.add(y);let S=new t.CatmullRomCurve3([new t.Vector3(0,-.06,0),new t.Vector3(.03,-.9,.02),new t.Vector3(-.05,-2,.02),new t.Vector3(-.26,-3.4,0)]),T=new t.TubeGeometry(S,48,.034,14),P=new Float32Array(3*T.attributes.position.count),A=new t.Color("#8fa678"),R=new t.Color("#7a5a55"),D=new t.Color;for(let e=0;e<P.length/3;e++)D.lerpColors(A,R,t.MathUtils.clamp(-T.attributes.position.getY(e)/3,0,1)).toArray(P,3*e);T.setAttribute("color",new t.BufferAttribute(P,3));let C=new t.Mesh(T,new t.MeshStandardMaterial({vertexColors:!0,roughness:.7}));return i.add(C),{group:i,stem:C,uniforms:o,stir:(t,a,i,r)=>{for(let o=0;o<e;o++){let e=3*o,n=Math.hypot(.8*s[e]+u[e]-t.x,.8*s[e+1]+u[e+1]-t.y);if(n>r)continue;let c=(1-n/r)*(.35+.9*l[4*o]);d[e]+=(a.x+s[e]*i)*c,d[e+1]+=(a.y+s[e+1]*i+.25*i)*c,d[e+2]+=(s[e+2]*i+.35*Math.hypot(a.x,a.y)*(l[4*o+1]-.3))*c,h=!0}},settle:t=>{if(!h)return;let a=0;for(let i=0;i<3*e;i++)d[i]+=(-u[i]*(1.6+1.6*l[4*Math.floor(i/3)+2])-1.9*d[i])*t,u[i]+=d[i]*t,a=Math.max(a,Math.abs(u[i])+Math.abs(d[i]));a<.002&&(u.fill(0),d.fill(0),h=!1),c.needsUpdate=!0}}}({seeds:k?170:290,hairs:k?26:38}),er=function(e){let a,i,r,o,n,s,l=new t.Group,u=(0,w.mulberry32)(77),d={value:0},c={value:0},h=new t.PlaneGeometry(.03,1,1,6);h.translate(0,.5,0);let f=new t.InstancedBufferGeometry;f.index=h.index,f.setAttribute("position",h.attributes.position);let m=new Float32Array(4*e),p=new Float32Array(3*e);for(let t=0;t<e;t++){let e=-3.2+4.6*u();m.set([(u()-.5)*(9-e),-2+.1*u(),e,.35+u()*u()*.85],4*t),p.set([(u()-.5)*1.1,u(),6.28*u()],3*t)}f.setAttribute("aAt",new t.InstancedBufferAttribute(m,4)),f.setAttribute("aLook",new t.InstancedBufferAttribute(p,3)),f.instanceCount=e;let v=new t.Mesh(f,new t.ShaderMaterial({uniforms:{uTime:d,uDawn:c},side:t.DoubleSide,vertexShader:`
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
    `}));v.frustumCulled=!1,l.add(v);let g=new t.Group,x=new t.InstancedMesh((a=[],i=[],r=new t.Color("#c98a06"),o=new t.Color("#F5C518"),n=new t.Color("#ffdc4d"),[[26,.125,.1],[22,.105,.5],[16,.075,.95],[9,.04,1.3]].forEach(([e,t,s],l)=>{for(let u=0;u<e;u++){let d=(u+.37*l)/e*Math.PI*2,c=Math.cos(d),h=Math.sin(d),f=Math.cos(s)*t,m=Math.sin(s)*t+.012*l,p=(e,t,a)=>[c*e-h*a,t,h*e+c*a],[v,g,w,x]=[p(.012,.004*l,-.0065),p(.012,.004*l,.0065),p(f,m,-.013),p(f,m,.013)];a.push(...v,...w,...g,...g,...w,...x);let y=l>1?n:o;for(let e of[r,y,r,r,y,y])i.push(e.r,e.g,e.b)}}),(s=new t.BufferGeometry).setAttribute("position",new t.Float32BufferAttribute(a,3)),s.setAttribute("color",new t.Float32BufferAttribute(i,3)),s),new t.MeshBasicMaterial({vertexColors:!0,side:t.DoubleSide}),70),y=new t.InstancedMesh(new t.CylinderGeometry(.008,.011,1,6).translate(0,-.5,0),new t.MeshStandardMaterial({color:"#6f9a4e",roughness:.9}),70),M=new t.Matrix4,b=new t.Quaternion,S=new t.Euler;for(let e=0;e<70;e++){let a=-3.4+3.9*u(),i=(u()-.5)*(8.5-a),r=-1.55+.42*u(),o=.6+.5*u();b.setFromEuler(S.set(.55+.5*u(),.8*u(),-.35+.7*u())),x.setMatrixAt(e,M.compose(new t.Vector3(i,r,a),b,new t.Vector3(o,o,o))),y.setMatrixAt(e,M.compose(new t.Vector3(i,r,a),b.identity(),new t.Vector3(1,r+2.2,1)))}return g.add(x,y),g.visible=!1,l.add(g),{group:l,flowers:g,uTime:d,uDawn:c}}(k?500:1500),eo=new t.Group;eo.add(ei.group),W.add(eo,er.group);let en=new t.Color("#6f8fc4"),es=new t.Color("#7f9cc9"),el=new t.Mesh(new t.PlaneGeometry(17,13).rotateX(-Math.PI/2),new t.ShaderMaterial({transparent:!0,depthWrite:!1,vertexShader:"varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:"varying vec2 vUv; void main() { vec2 q = max(abs(vUv) - vec2(0.36, 0.34), 0.0); gl_FragColor = vec4(0.004, 0.009, 0.025, 0.5 * exp(-dot(q, q) * 26.0)); }"}));el.position.y=-.52;let eu=(e,a)=>{a.group.add(el.clone()),"track"===e&&a.group.scale.setScalar(.92),W.add(a.group);let i=a.grown.map(e=>e.scale.x),r=function(e,a,i){let r=E(i),o=e.length*a,n=(0,w.mulberry32)(83),s=new Float32Array(4*o),l=new Float32Array(4*o);for(let t=0;t<o;t++){let i=Math.floor(t/a),r=e[i];s.set([r.x+(n()-.5)*.5,r.y+.5*n(),r.z+(n()-.5)*.3,i/e.length],4*t),l.set([n(),n(),n(),n()],4*t)}r.setAttribute("aTo",new t.InstancedBufferAttribute(s,4)),r.setAttribute("aRand",new t.InstancedBufferAttribute(l,4)),r.instanceCount=o;let u={uArrive:{value:0},uTime:{value:0},uPixel:{value:.001}},d=new t.Mesh(r,new t.ShaderMaterial({uniforms:u,transparent:!0,depthWrite:!1,depthTest:!1,side:t.DoubleSide,vertexShader:`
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
      varying float vAlpha, vKind, vT;
      void main() {
        vec3 col = vKind < 0.5 ? vec3(0.42, 0.30, 0.20) : vec3(1.0, 0.98, 0.93);
        gl_FragColor = vec4(col, vAlpha * (vKind > 1.5 ? 0.95 - vT * 0.3 : 0.9));
      }
    `}));return d.frustumCulled=!1,d.renderOrder=7,{mesh:d,uniforms:u}}(a.grown.map(e=>{let i=new t.Vector3;for(let t=e;t&&t!==a.group;t=t.parent)i.add(t.position);return i}),k?3:5,k?16:24);return Z.add(r.mesh),{name:e,...a,size:i,landing:r,shift:1,scale:a.group.scale.x}},ed=[eu("harbour",function(e,a){let i=new t.Group,{paint:r,add:o}=S(i),n=r("#dfe8f3"),s=r("#2c4474"),l=r("#c3cfde"),u=r("#c7a27a"),d=r("#2F6B4F");o(M(8.6,.34,6.2,0,-.33,0,.05),u),o(M(5.6,.36,5.8,1.3,-.02,0,.03),l);let c=new t.PlaneGeometry(2.72,5.8,26,52).rotateX(-Math.PI/2),h=c.attributes.position;for(let e=0;e<h.count;e++){let t=h.getX(e),a=h.getZ(e);h.setY(e,.018*Math.sin(5*t+2.2*a)+.016*Math.sin(6.5*a-2*t)+.006*Math.sin(11*t+9*a))}let f=c.toNonIndexed();f.computeVertexNormals();let m={value:0},p=new t.MeshStandardMaterial({color:"#3a639c",roughness:.42,flatShading:!0});p.onBeforeCompile=e=>{e.uniforms.uSwell=m,e.vertexShader=e.vertexShader.replace("void main() {","uniform float uSwell;\nvoid main() {").replace("#include <begin_vertex>","#include <begin_vertex>\ntransformed.y += sin(position.x * 4.0 + position.z * 1.7 + uSwell * 1.3) * 0.022 + sin(position.z * 5.0 - uSwell * 1.7) * 0.014;")},o(f,p).position.set(-2.86,-.06,0),o(M(.12,.08,5.8,-1.46,.19,0),s);for(let e=0;e<6;e++)o(new t.CylinderGeometry(.05,.062,.13,16).translate(-1.27,.23,-2.4+.95*e),s);for(let e=0;e<7;e++)o(M(.36,.006,.045,-.85+.72*e,.163,.98,.002),n);let g=[[.55,0,-2.2,"#33598f"],[1.87,0,-2.2,"#dbe5f1"],[3.19,0,-2.2,"#2F6B4F"],[.55,1,-2.2,"#dbe5f1"],[1.87,1,-2.2,"#33598f"],[3.19,1,-2.2,"#8fabd0"],[1.9,2,-2.2,"#a4604b"],[3.19,2,-2.2,"#33598f"],[.55,0,-1.62,"#a4604b"],[1.87,0,-1.62,"#2F6B4F"],[3.19,0,-1.62,"#33598f"],[3.17,1,-1.62,"#dbe5f1"],[1.87,0,-1.04,"#8fabd0"],[3.19,0,-1.04,"#a4604b"]],R=function(){let e=[M(1.21,.47,.48-.03)];for(let t=0;t<17;t++){let a=-1.24/2+.085+.066875*t;for(let t of[-1,1])e.push(b(.034,.5-.09,.018,a,0,t*(.24-.011)));e.push(b(.03,.012,.48-.08,a,.238,0))}for(let t of[-1,1]){for(let a of[-1,1])e.push(M(.045,.5,.045,.598*t,0,.218*a)),e.push(b(.014,.4,.014,.616*t,0,.07*a),b(.014,.4,.014,.616*t,0,.16*a)),e.push(M(1.24,.04,.04,0,.23*t,.22*a));for(let a of[-1,1])e.push(M(.04,.04,.48,.6*t,.23*a,0))}return v(e)}(),E=new t.InstancedMesh(R,r("#ffffff"),g.length+5);E.castShadow=E.receiveShadow=!0;let C=new t.Matrix4,z=new t.Quaternion,U=new t.Euler,_=new t.Vector3(1,1,1),I=(0,w.mulberry32)(3),N=(e,a,i,r,o,n)=>{E.setMatrixAt(e,C.compose(new t.Vector3(a,i,r),z.setFromEuler(U.set(0,o,0)),_)),E.setColorAt(e,new t.Color(n))};g.forEach(([e,t,a,i],r)=>N(r,e+(I()-.5)*.03,.16+.25+.506*t,a,(I()-.5)*.02,i));let G=new t.Group,V=new t.Shape;V.moveTo(-.52,-2),V.lineTo(.52,-2),V.lineTo(.52,1.1),V.quadraticCurveTo(.46,1.95,0,2.35),V.quadraticCurveTo(-.46,1.95,-.52,1.1);let B=(e,a)=>new t.ExtrudeGeometry(V,{depth:e,bevelEnabled:!0,bevelSize:a,bevelThickness:a,bevelSegments:2,curveSegments:20}).rotateX(-Math.PI/2);o(B(.2,.02),r("#a4604b"),G).position.y=-.08,o(B(.34,.03),s,G).position.y=.14,o(M(.92,.62,.42,0,.82,1.62,.03),n,G),o(M(1.02,.17,.46,0,1.2,1.62,.03),n,G),o(M(.94,.09,.02,0,1.2,1.38,.005),s,G),o(new t.CylinderGeometry(.1,.12,.36,20).translate(.22,1.42,1.7),d,G),G.position.set(-2.55,0,-.35),i.add(G);let F=g.length;N(F,-2.55,.76,-1.55,Math.PI/2+Math.PI/2,"#dbe5f1"),N(F+1,-2.55,.76,-1.02,Math.PI,"#33598f"),N(F+2,-2.55,.76,-.49,0,"#2F6B4F"),N(F+3,-2.55,1.27,-1.02,0,"#8fabd0");let L=new t.Group,O=r("#eef3f9");for(let e of[-.95,.35])for(let t of[-.62,.62])o(M(.12,3.1,.12,e,1.7,t),O,L),o(M(.26,.16,.2,e,.24,t),s,L);for(let e of[-.62,.62]){o(M(1.42,.11,.1,-.3,1.5,e),O,L),o(M(4.1,.15,.12,-1,3.24,e),O,L);let t=o(M(.07,1.95,.07,0,0,0),O,L);t.position.set(-.3,2.36,e),t.rotation.z=.72}for(let e of[-3,-2.1,-.95,.35,.98])o(M(.1,.1,1.24,e,3.24,0),O,L);let k=new t.Group,H=new t.Group,j=new t.Group;for(let e of(o(M(.42,.18,1.4,0,3.4,0),s,k),[-.13,.13]))for(let a of[-.16,.16])o(new t.CylinderGeometry(.008,.008,1,6).translate(e,-.5,a),s,H);H.position.y=3.32,o(M(.5,.06,.4,0,0,0),s,j),k.add(H,j),L.add(k),L.position.set(-.75,0,-.95),i.add(L);let W=new t.Vector3(-2.35,2.05,-.95);N(F+4,W.x,W.y,W.z,0,"#a4604b"),E.instanceMatrix.needsUpdate=!0,i.add(E);let Z=new t.Group;for(let e of[-.72,.72])o(M(.17,1.42,.17,0,.87,e),n,Z);o(M(.62,.15,1.95,0,1.63,0,.03),s,Z),o(M(.5,.78,.44,.04,.55,-1,.02),n,Z),o(M(.52,.26,.3,.04,.66,-1,.01),s,Z),Z.position.set(2.85,0,.45),i.add(Z);let q=new t.Group;o(M(1.36,.07,.42,0,.33,0),s,q);let X=new t.Mesh(R,r("#33598f"));for(let e of(X.castShadow=X.receiveShadow=!0,X.position.set(0,.62,0),q.add(X),o(M(.38,.5,.44,.92,.53,0,.05),n,q),o(M(.03,.18,.36,1.105,.63,0,.01),s,q),[-.48,-.26,.9]))for(let a of[-.2,.2])o(new t.CylinderGeometry(.105,.105,.09,24).rotateX(Math.PI/2).translate(e,.265,a),s,q);q.position.set(.95,0,.45),i.add(q);let Y=new t.Group;o(new t.CylinderGeometry(.045,.055,1.75,18).translate(0,1,0),s,Y),o(new t.CylinderGeometry(.17,.2,.1,24).translate(0,.2,0),l,Y),o(M(.34,.78,.26,0,2.1,0,.06),s,Y);let K=(e,a)=>{let i=new t.MeshStandardMaterial({color:"#0b1424",emissive:a,emissiveIntensity:0,roughness:.5});return o(new t.SphereGeometry(.115,28,20).scale(1,1,.55).translate(0,e,.13),i,Y).castShadow=!1,o(new t.CylinderGeometry(.14,.14,.16,28,1,!0,Math.PI/2,Math.PI).rotateX(Math.PI/2).translate(0,e,.19),new t.MeshStandardMaterial({color:"#22355c",side:t.DoubleSide,roughness:.9}),Y),i},$=K(2.29,"#ff9d00"),Q=K(1.92,"#3fbf86"),J=new t.PointLight("#ffc238",0,4,1.8);J.position.set(0,2,1.1),Y.add(J),Y.position.set(3.35,0,2.2),Y.rotation.y=.35,i.add(Y);let ee=e.map((e,r)=>{let n=new t.Group;o(M(.96,.1,.26,0,.21,0,.02),u,n);let s=new t.PlaneGeometry(.88,1.21,10,14),l=s.attributes.position;for(let e=0;e<l.count;e++)l.setZ(e,-.09*Math.pow((l.getY(e)+.6)/1.21,2)+.03*Math.cos(2.4*l.getX(e)));s.computeVertexNormals();let d=o(s,A(P(512,704,t=>{t.fillStyle="#fbfcff",t.fillRect(0,0,512,704),t.fillStyle=x,t.font=`600 ${e.length>13?66:74}px ${a}`;let i=e.split(" "),o=e.length>9?Math.ceil(i.length/2):i.length;t.fillText(i.slice(0,o).join(" "),44,108),t.fillText(i.slice(o).join(" "),44,184),t.fillStyle="#5B7DB1",t.fillRect(44,226,424,6);let n=(0,w.mulberry32)(r+2);for(let e=0;e<9;e++){let a=276+44*e,i=60+60*n();t.fillStyle="#b9c8de",t.fillRect(44,a,90+130*n(),13),t.fillStyle="#8ca4c8",t.fillRect(468-i,a,i,13)}}),.22),n);d.position.set(0,.85,0);let c=new t.Group,h=new t.MeshStandardMaterial({color:y,roughness:.7});for(let[e,t,a,i]of[[.88,.022,0,1.45],[.022,1.2,-.43,.85],[.022,1.2,.43,.85]])o(M(e,t,.022,a,i,0,.008),h,c);return n.add(c),n.scale.setScalar(1.28),n.position.set(-.6+1.32*r,0,2.4),n.rotation.y=.1-.03*r,i.add(n),{holder:n,sheet:d,wire:c}}),et=ee.map(()=>({y:.85,z:0})),ea=()=>{let e=D.signals.shipment,t="clear"===e;$.emissiveIntensity=t?.03:2.6,Q.emissiveIntensity=t?1.6:.03,J.color.set(t?"#5fd6a0":"#ffc238"),J.intensity=2.4,ee.forEach(({sheet:t,wire:a},i)=>{let r=2!==i||"missing"!==e;r&&!t.visible&&(t.position.y=2.6),t.visible=r,a.visible=!r||1===i&&("review"===e||"open"===e),et[i].z=.5*(1===i&&"open"===e)})};return ee[2].sheet.visible=!1,ea(),T(i),{group:i,grown:ee.map(e=>e.holder),sync:ea,update:(e,a)=>{let i=1-Math.exp(-(7*a));ee.forEach(({sheet:e},t)=>{e.position.y+=(et[t].y-e.position.y)*i,e.position.z+=(et[t].z-e.position.z)*i}),G.position.y=.012*Math.sin(.9*e),m.value=e;let r=e/8%2,o=r%1,n=t.MathUtils.smoothstep(o,.28,.72),s=r<1?n:1-n,l=t.MathUtils.smoothstep(o,.06,.3)*(1-t.MathUtils.smoothstep(o,.7,.94)),u=s<.5?1.83:.16+.25;W.set(-2.35+1.3*s,u+(2.35-u)*l,-.95),k.position.x=W.x-L.position.x,j.position.y=W.y+.25+.05,H.scale.y=H.position.y-j.position.y,E.setMatrixAt(F+4,C.compose(W,z.identity(),_)),E.instanceMatrix.needsUpdate=!0,q.position.x+=(("clear"===D.signals.shipment?2.62:.95)-q.position.x)*(1-Math.exp(-(1.3*a))),"clear"!==D.signals.shipment&&(J.intensity=2.1+.5*Math.sin(2.4*e))},solved:()=>"clear"===D.signals.shipment,cheer:new t.Vector3(3.35,2,2.4)}}(o,H)),eu("track",function(e,t){let a=new _.Group,{paint:i,add:r}=S(a),o=i("#c7a27a"),n=i("#4b8a68"),s=i("#b0654e"),l=i("#eef3f9"),u=i("#2c4474");r(M(8.8,.34,6,0,-.33,0,.05),o),r(M(8.4,.2,5.6,0,-.08,0,.04),n);let d=N(1.65,2.32);for(let e of(d.holes.push(N(1.65,1.02)),r(new _.ExtrudeGeometry(d,{depth:.05,bevelEnabled:!0,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:40}).rotateX(-Math.PI/2),s).position.y=.03,[1.07,1.47,1.88,2.27])){let t=new _.CatmullRomCurve3(Array.from({length:80},(t,a)=>I(a/80,1.65,e)),!0);r(new _.TubeGeometry(t,160,.012,5,!0).scale(1,.5,1),l).position.y=.105}r(M(.07,.01,1.2999999999999998-.1,-1.55,.108,1.67,.003),l);let c=e.map((e,a)=>{let i=new _.Group;I(.02+.088*a,1.77,2.52,i.position),r(new _.CylinderGeometry(.035,.045,1,14).translate(0,.5,0),u,i),r(new _.CylinderGeometry(.12,.14,.07,20).translate(0,.07,0),l,i);let o=a=>P(256,256,i=>{i.fillStyle=a?y:"#d5e0ef",i.fillRect(0,0,256,256),i.fillStyle=x,i.font=`600 ${e.length>2?92:112}px ${t}`,i.textAlign="center",i.textBaseline="middle",i.fillText(e,128,136)});r(new _.CylinderGeometry(.33,.33,.07,40).rotateX(Math.PI/2).translate(0,1.22,0),u,i);let n=r(new _.CircleGeometry(.29,40).translate(0,1.22,.042),A(o(!1),.12),i);return n.castShadow=!1,{post:i,material:n.material,on:o(!0),off:n.material.map,glow:0}}),h=new _.Group,f=[[0,0],[.5,0],[.56,.06],[.56,.86],[.46,1],[.46,1.1],[.5,1.12]].map(([e,t])=>new _.Vector2(e,t)),m=new _.MeshStandardMaterial({color:"#dcecff",roughness:.25,transparent:!0,opacity:.3,side:_.DoubleSide,depthWrite:!1});r(new _.LatheGeometry(f,48),m,h).castShadow=!1,r(new _.TorusGeometry(.48,.03,10,48).rotateX(Math.PI/2).translate(0,1.11,0),l,h),r(new _.CylinderGeometry(.72,.76,.1,40).translate(0,-.05,0),o,h);let p=i("#d9a514",.55),v=new _.CylinderGeometry(.2,.2,.05,32);[[-.16,.05,.12,.1],[.2,.06,.05,-.12],[-.02,.12,-.18,.16],[.05,.17,.1,-.08]].forEach(([e,t,a,i])=>{let o=r(v,p,h);o.position.set(e,t,a),o.rotation.set(i,0,i)});let g=r(v,p,h);h.position.set(0,.14,0),h.scale.setScalar(1.15),a.add(h);let w=new _.Group;r(new _.CapsuleGeometry(.12,.26,6,16).translate(0,.32,0),u,w),r(new _.SphereGeometry(.115,24,18).translate(0,.72,0),o,w),r(new _.TorusGeometry(.113,.022,8,24).rotateX(Math.PI/2-.15).translate(0,.76,0),l,w),a.add(w);let b=0,R=2.6,E=!1,C=new _.Vector3,z=()=>{c.forEach((e,t)=>{let a=D.signals.counted[t];e.material.map=e.material.emissiveMap=a?e.on:e.off,e.glow=a?.5:.1}),E=!D.signals.pass};return a.userData.faceCamera=c.map(e=>e.post),c.forEach(e=>a.add(e.post)),z(),T(a,[g]),{group:a,grown:c.map(e=>e.post),sync:z,update:(e,t)=>{let i=1-Math.exp(-(5*t));for(let e of c)e.material.emissiveIntensity+=(e.glow-e.material.emissiveIntensity)*i;let r=D.signals.counted.filter(Boolean).length;I(b=D.signals.pass&&t<1?b+.055*t:b+(Math.round(b)+.02+.088*r-b)*(1-Math.exp(-(2*t))),1.65,1.67,w.position),I(b+.01,1.65,1.67,C),w.lookAt(a.localToWorld(C.setY(0))),w.position.y=.1+Math.abs(Math.sin(9*e))*(D.signals.pass?.07:.012),R+=((E?.24:2.2)-R)*(1-Math.exp(-t*(E?6:3))),g.position.set(-.05,R,.02),g.rotation.set(R>.4?2*e:.1,0,.06),g.visible=R<2.1},solved:()=>D.signals.pass,cheer:new _.Vector3(0,1.3,0)}}(n,H)),eu("clinic",function(e){let a=new t.Group,{paint:i,add:r}=S(a),o=i("#c7a27a"),n=i("#e9f0f8"),s=i("#f8fbff"),l=i("#2c4474"),u=i("#b8cbe2"),d=i("#2F6B4F");r(M(8,.34,5,0,-.33,.3,.05),o),r(M(7.6,.2,4.6,0,-.08,.3,.03),u);for(let e=-3;e<=3;e++)r(M(.02,.012,4.5,.95*e,.02,.3,.004),n);let c=new t.Group;r(M(5.4799999999999995,2.7600000000000002,.1,0,1.3,-.5,.02),n,c);for(let e=0;e<=4;e++)r(M(.12,2.6,.55,-5.319999999999999/2+.06+e*(1.18+.12),1.3,-.24,.015),n,c);for(let e=0;e<=2;e++)r(M(5.319999999999999,.12,.55,0,.06+e*(1.12+.12),-.24,.015),n,c);r(M(5.619999999999999,.12,.72,0,2.65,-.22,.03),l,c),c.position.set(-.25,.03,-.75),a.add(c);let h=R.SLOTS.map(({time:a,kind:i},n)=>{let u=1-Math.floor(n/4),d=-5.319999999999999/2+.12+n%4*(1.18+.12),h=.12+u*(1.12+.12),f=new t.Group;f.position.set(d,h,.03);let m=P(320,300,t=>{t.fillStyle="taken"===i?"#8fa3bf":"own"===i?y:"#fbfdff",t.fillRect(0,0,320,300),t.fillStyle=x,t.font=`600 92px ${e}`,t.textAlign="center",t.fillText(a,160,180),"taken"===i&&t.fillRect(34,146,252,8)});r(M(1.15,1.09,.06,.59,.56,0,.02),"taken"===i?l:"own"===i?o:s,f),r(new t.PlaneGeometry(1.06,1).translate(.59,.56,.034),A(m,.16),f).castShadow=!1,r(new t.SphereGeometry(.045,16,12).translate(1.06,.56-.3,.07),l,f),"taken"===i&&r(M(1.2,.1,.05,.59,.2,.075,.015),l,f);let p=new t.MeshStandardMaterial({color:"#fff3d2",emissive:"#ffd98a",emissiveIntensity:0,roughness:1});return r(new t.PlaneGeometry(1.16,1.1).translate(d+.59,h+.56,-.44),p,c).castShadow=!1,c.add(f),{hinge:f,light:p,kind:i,shake:0}}),f=new t.Group;r(new t.CylinderGeometry(.42,.48,.12,40).translate(0,.08,0),l,f),r(new t.CylinderGeometry(.05,.05,.75,16).translate(0,.5,0),l,f),r(new t.CylinderGeometry(.2,.13,.5,32).translate(0,1.05,0),s,f),r(new t.TorusGeometry(.29,.045,12,48).rotateX(Math.PI/2).translate(0,1.36,0),new t.MeshStandardMaterial({color:y,roughness:.7}),f),r(new t.SphereGeometry(.31,40,30).scale(1,1.12,1).translate(0,1.6,0),l,f);let m=new t.LineSegments(new t.WireframeGeometry(new t.SphereGeometry(.317,22,16).scale(1,1.12,1).translate(0,1.6,0)),new t.LineBasicMaterial({color:"#c5d6ec",transparent:!0,opacity:.55}));f.add(m),f.rotation.set(.05,0,-.12),f.position.set(2.75,.02,1.35),a.add(f);let p=[0,1,2].map(e=>{let i=new t.MeshBasicMaterial({color:"#fff1c4",transparent:!0,opacity:0,depthWrite:!1}),r=new t.Mesh(new t.TorusGeometry(.5,.012,8,64),i);return r.position.set(2.6,1.62,1.5),r.userData.offset=e/3,a.add(r),{wave:r,material:i}});for(let e of(r(M(2.1,.12,.5,-1.75,.5,1.55,.04),o),r(M(2.1,.42,.09,-1.75,.82,1.32,.03),o),[-2.6,-.9]))r(M(.1,.48,.42,e,.25,1.55,.02),l);r(new t.CylinderGeometry(.22,.16,.34,28).translate(-3.3,.2,1.4),s);for(let e=0;e<9;e++){let a=r(new t.SphereGeometry(.1,12,10).scale(.5,3.2,.9).translate(0,.3,0),d);a.position.set(-3.3,.36,1.4),a.rotation.set(.6*Math.sin(2.4*e),e,.6*Math.cos(2.4*e))}let v=new t.Group;for(let[e,t,a,i]of[[5.2,1.6,0,4],[5.2,.7,0,0],[.16,4,0,2],[5.2,.14,0,1.9],[.9,5,-2.8,2],[.9,5,2.8,2]])r(M(e,t,.08,a,i,0,.01),n,v);let g=new t.MeshBasicMaterial({colorWrite:!1,depthWrite:!1});v.traverse(e=>{e instanceof t.Mesh&&(e.material=g)}),v.position.set(-3.6,1.6,6.2),v.rotation.y=-.5,a.add(v),a.userData.shadowOnly=[v];let w=null,b=new t.Vector3,E=()=>{if(D.signals.slot!==w&&null!==D.signals.slot&&(h[D.signals.slot].shake=1),null!==(w=D.signals.slot))for(let e=h[w].hinge,t=b.set(.4,0,.3);e&&e!==a;e=e.parent)t.add(e.position)};return E(),T(a),{group:a,grown:h.map(e=>e.hinge),sync:E,update:(e,t)=>{let a=1-Math.exp(-(6*t));for(let{wave:i,material:r}of(h.forEach((e,i)=>{let r=D.signals.slot===i;e.shake=Math.max(0,e.shake-2.2*t);let o=r&&"free"===e.kind?-1.95:r&&"own"===e.kind?-.16:0;e.hinge.rotation.y+=(o-e.hinge.rotation.y)*a,e.hinge.position.z=.03+("free"===e.kind?0:Math.sin(32*e.shake)*e.shake*.05),e.light.emissiveIntensity+=((r&&"free"===e.kind?.9:0)-e.light.emissiveIntensity)*a}),p)){let a=(.7*e+i.userData.offset)%1;i.scale.setScalar(.7+1.5*a),r.opacity+=((D.signals.speaking?(1-a)*.8:0)-r.opacity)*(1-Math.exp(-(13*t))),i.visible=r.opacity>.01}},solved:()=>null!==D.signals.slot&&"free"===h[D.signals.slot].kind,cheer:b}}(H))],ec=null;if(!k){let e=new c(W,X,1,1);e.output=c.OUTPUT.Off,e.updateGtaoMaterial({radius:.45,distanceExponent:1.2,thickness:1.2,scale:1.25,samples:16});let a=ed.flatMap(e=>e.group.userData.shadowOnly??[]),r=new i.FullScreenQuad(new t.ShaderMaterial({uniforms:{map:{value:e.pdRenderTarget.texture}},depthTest:!1,depthWrite:!1,transparent:!0,blending:t.CustomBlending,blendSrc:t.ZeroFactor,blendDst:t.SrcColorFactor,vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",fragmentShader:"varying vec2 vUv; uniform sampler2D map; void main() { gl_FragColor = vec4(vec3(pow(mix(1.0, texture2D(map, vUv).r, 0.95), 1.0 / 2.2)), 1.0); }"}));ec={resize:(t,a)=>e.setSize(Math.ceil(t*ep/2),Math.ceil(a*ep/2)),prepare:()=>{for(let e of a)e.visible=!1;for(let t of(e.render(O,e.pdRenderTarget,e.pdRenderTarget,0,!1),a))t.visible=!0;O.setRenderTarget(null)},draw:()=>r.render(O),dispose:()=>{e.dispose(),r.material.dispose(),r.dispose()}}}let eh=Object.fromEntries(V.map(e=>[e,{top:0,height:1}])),ef=1,em=!1,ep=1,ev=1,eg=1,ew=new t.Vector3,ex=window.matchMedia("(max-width: 767px), (max-aspect-ratio: 9/10)"),ey=()=>{let a=e.clientWidth||1,i=e.clientHeight||1;for(let e of(ef=window.innerHeight,em=a/i<.9,ep=Math.min(window.devicePixelRatio||1,em?2:1.75)*ev,O.setPixelRatio(ep),O.setSize(a,i,!1),r.querySelectorAll("[data-station]"))){let{bottom:t}=e.getBoundingClientRect(),{top:a}=(ex.matches&&e.querySelector("[data-stand]")||e).getBoundingClientRect();eh[e.dataset.station]={top:a+window.scrollY,height:t-a}}q.aspect=X.aspect=a/i;let o=ex.matches;for(let e of(X.position.set(6.8,7.4,13.2).multiplyScalar(o?em?2.15:1.9:B(2.1/X.aspect,1.12,1.5)),X.lookAt(.1,.75,0),o?X.setViewOffset(a,i,0,.285*i,a,i):X.setViewOffset(a,i,-(.185*a),.025*i,a,i),[q,X]))e.updateProjectionMatrix();X.updateMatrixWorld(),ew.setFromMatrixColumn(X.matrixWorld,1),eg=2*Math.tan(t.MathUtils.degToRad(13))*X.position.length()*1.15;let n=Math.atan2(X.position.x,X.position.z);for(let e of ed)for(let t of e.group.userData.faceCamera??[])t.rotation.y=n;for(let e of(K.uniforms.uWords.value=em?.75:.3,Y.uniforms.uAspect.value=K.uniforms.uAspect.value=a/i,ed))e.landing.uniforms.uPixel.value=2*Math.tan(t.MathUtils.degToRad(13))/(i*ep);ei.uniforms.uPixel.value=K.uniforms.uPixel.value=2*Math.tan(t.MathUtils.degToRad(15))/(i*ep),ec?.resize(a,i),Q.uniforms.uSize.value=i*ep*.016,$.uniforms.uSize.value=Math.max(6,Math.min(.8*a,i)*ep*.0145)},eM=(e,t)=>{let{top:a,height:i}=eh[e];return B((a-t)/ef,0,1)-B((t+ef-a-Math.max(i,ef))/ef,0,1)},eb={x:9,y:9},eS=new t.Vector3(99,99,0),eT=new t.Vector3,eP=new t.Timer,eA=new t.Vector3(99,99,0),eR=new t.Vector3,eD=window.scrollY,eE=0,eC=0,ez=!1,eU=+!!s,e_=!1,eI=e=>{eP.update();let a=s?4:eP.getElapsed(),i=s?10:Math.min(eP.getDelta(),.1),o=e??window.scrollY,n=(e=>{let t=0;for(;t<V.length-1&&eh[V[t+1]].top<=e;)t++;let a=V[t],i=V[Math.min(t+1,V.length-1)];return F(G[a],G[i],B((e-eh[a].top)/Math.max(1,eh[i].top-eh[a].top),0,1))})(eD=e??eD+(o-eD)*(1-Math.exp(-(14*i))));for(let e of(ez=!1,ed)){if(e.shift=eM(e.name,o),e.group.visible=.999>Math.abs(e.shift),!e.group.visible){e.landing.mesh.visible=!1;continue}ez=!0,e.group.position.copy(ew).multiplyScalar(-e.shift*eg),eC+=((eb.x>2||s?0:.05*eb.x)-eC)*.05;let{top:t,height:r}=eh[e.name],n=Math.max(0,e.shift),l=B((o-t)/Math.max(1,r-ef),0,1);e.group.rotation.y=eC+(s?0:n*n*1.15+(ex.matches?0:(.5-l)*.3))+.3*Math.min(0,e.shift),e.group.scale.setScalar(e.scale*(s?1:1+.45*L(n,0,1)));let u=s?1:B((.62-e.shift)/.62,0,1);e.grown.forEach((t,a)=>t.scale.setScalar(e.size[a]*function(e,t,a){let i=Math.min(1,Math.max(0,(e-t/a*.45-.34)/.2));return 0===i?1e-4:1+2.2*Math.pow(i-1,3)+1.2*Math.pow(i-1,2)}(u,a,e.grown.length))),e.landing.uniforms.uArrive.value=u,e.landing.uniforms.uTime.value=a,e.landing.mesh.visible=u>0&&u<1,e.landing.mesh.position.copy(e.group.position),e.landing.mesh.scale.copy(e.group.scale),e.update?.(a,i),.5>Math.abs(e.shift)&&J.target.position.copy(e.group.position)}Q.uniforms.uAge.value+=i/2.6,Q.mesh.visible=!s&&ez&&Q.uniforms.uAge.value<1;let l=eh.hero.height?(eD-eh.hero.top)/eh.hero.height:0,u=1-eM("contact",eD),d=!ez&&(l<1.7||u>.02);if(eo.visible=er.group.visible=d,d){let e=u>.02,t=em?e?.42:.18:q.aspect*(e?.92:.8),r=e?(1-Math.min(u,1))*3.2:s?3.4*l:5*L(l,1.2,1.7),o=e||s?0:L(l,.03,1.35);q.position.set(o*t,r+o*o*(em?1.75:1.12),6.6-7.6*o),e&&D.signals.blown&&!s&&(eE=Math.min(1.1,eE+.2*i)),e&&D.signals.blown&&s&&(eE=1.1),ei.uniforms.uRelease.value=e?eE:s?0:L(l,.5,1.6),ei.uniforms.uTime.value=er.uTime.value=a,ei.uniforms.uShade.value.lerpColors(en,es,n),er.uDawn.value=n,er.flowers.visible=e,ei.group.position.set(t,em?e?-.62:.62:e?.05:.34,0),ei.group.rotation.set(.1,.3,-.1),ei.group.scale.setScalar(em?e?.42:.72:e?.8:1.12),ei.stem.scale.x=em?-1:1,q.updateMatrixWorld(),eT.set(eb.x,eb.y,.5).unproject(q).sub(q.position).normalize(),eT.multiplyScalar(-(q.position.z-.5)/eT.z).add(q.position),ei.group.worldToLocal(eT),eR.copy(eT).sub(eA).divideScalar(Math.max(i,.008)).clampLength(0,14),!s&&eA.x<50&&eR.length()>2.5&&ei.stir(eT,eR.multiplyScalar(.2),0,.55),!s&&e_&&ei.stir(eT,eR.set(0,0,0),3.4,.95),eA.copy(eT),e_=!1,ei.settle(Math.min(i,.034)),eS.lerp(eT,.12),ei.uniforms.uPointer.value.copy(eS),eU=Math.min(1,eU+i/3.4),ei.uniforms.uGather.value=eU,J.target.position.set(0,0,0),Y.uniforms.uLift.value=(em&&!e?.13:0)-.16*r,Y.uniforms.uHills.value=1}else Y.uniforms.uHills.value=0,Y.uniforms.uLift.value=-.8*B(ed[0].shift,0,1)-.51*B(-ed[2].shift,0,1);J.color.lerpColors(et,ea,n),ez?J.position.set(7.5-12*n,6.2+1.5*n,5.2+2*n).add(J.target.position):J.position.set(4,1.4+4*n,n>.5?5:-6),J.intensity=ez?2.9:3.4-n,ee.intensity=ez?1.75+.7*n:1.1+n,Y.uniforms.uDawn.value=K.uniforms.uDawn.value=n,Y.uniforms.uTime.value=K.uniforms.uTime.value=a,Y.uniforms.uSun.value.set(ez?.8:.74,ez?.34:.3);let c=(o-eh.wind.top)/Math.max(1,eh.wind.height-ef),h=s?0:L(c,-.42,.04)+L(c,.28,.42)+L(c,.58,.72)+L(c,.9,1.02);if($.mesh.visible=h>0&&h<4&&!ez,$.mesh.visible){let e=6*Math.tan(t.MathUtils.degToRad(15));$.mesh.position.copy(q.position).add(eR.set(em?0:e*q.aspect*.5,em?.36*e:-.04,-6)),$.mesh.scale.setScalar(em?e*q.aspect*.8:Math.min(.72*e,e*q.aspect*.42)),$.uniforms.uForm.value=h,$.uniforms.uTime.value=a}let f=h>.5&&h<3.9?String(Math.round(h)):"";r.dataset.step!==f&&(r.dataset.step=f);let m=L(l,.9,1.6)*L(ed[0].shift,.05,.8),p=.5*Math.max(0,...ed.map(e=>e.shift>0&&e.shift<1?Math.sin(e.shift*Math.PI):0)),v=eE>.2&&u>.5?.5*Math.sin(B((eE-.2)/.9,0,1)*Math.PI):0;K.uniforms.uAmount.value=s?0:Math.max(m*(h>0&&h<4?.14:1),p,v),K.uniforms.uTravel.value=eD/ef*.4+(u>.5?eE:0),K.mesh.visible=K.uniforms.uAmount.value>.01;let g=ez?X:q;ez&&ec?.prepare(),O.shadowMap.needsUpdate=ez||!J.shadow.map,O.clear(),O.render(j,g),(ez||d)&&O.render(W,g),ez&&ec?.draw(),(K.mesh.visible||$.mesh.visible||ez)&&O.render(Z,g),s||void 0!==e||ek(eP.getDelta())},eN=performance.now(),eG=0,eV=()=>{eN=performance.now()},eB=()=>{!ez&&!eo.visible&&!$.mesh.visible&&performance.now()-eN>1500&&++eG%6||eI()},eF=0,eL=0,eO=0,ek=e=>{if(e>.1||(eF+=e,++eL<60))return;let t=eF/eL;eF=eL=0,t<.02||ev<.5||eO&&t>.93*eO||(eO=t,ec&&ev<1?(ec.dispose(),ec=null):ev*=.8,ey())},eH=0,ej=()=>{eH||(eH=requestAnimationFrame(()=>{eH=0,eI()}))},eW=()=>O.setAnimationLoop(s||document.hidden?null:eB),eZ=e=>{eV(),"touch"!==e.pointerType&&(eb.x=e.clientX/window.innerWidth*2-1,eb.y=1-e.clientY/window.innerHeight*2)},eq=e=>{e.target.closest("a, button, input, label, dialog, summary")||(eb.x=e.clientX/window.innerWidth*2-1,eb.y=1-e.clientY/window.innerHeight*2,e_=!0,eV())},eX=ed.map(()=>""),eY=()=>{eV(),ed.forEach((e,t)=>{e.sync();let a=e.solved()?`${D.signals.slot}`:"";a&&a!==eX[t]&&.6>Math.abs(e.shift)&&(Q.uniforms.uAge.value=0,e.group.localToWorld(Q.mesh.position.copy(e.cheer))),eX[t]=a}),s&&ej()},eK=e=>{e.preventDefault(),O.setAnimationLoop(null),l()},e$=new ResizeObserver(()=>{ey(),eI()});e$.observe(e),e$.observe(r),window.addEventListener("pointermove",eZ,{passive:!0}),window.addEventListener("pointerdown",eq,{passive:!0}),window.addEventListener("journey:signal",eY),window.addEventListener("scroll",s?ej:eV,{passive:!0}),document.addEventListener("visibilitychange",eW),e.addEventListener("webglcontextlost",eK),ey(),eY(),eI(),eW();let eQ=!1,eJ=()=>new Promise(e=>setTimeout(e,60));return(async()=>{for(let e of(await Promise.all([W,Z].map(e=>O.compileAsync(e,X))),ed)){do if(await eJ(),eQ)return;while(eU<1&&window.scrollY<40)eI(eh[e.name].top),eI(window.scrollY)}})(),{info:()=>({...O.info.render,quality:ev,ao:!!ec}),dispose(){for(let t of(eQ=!0,O.setAnimationLoop(null),cancelAnimationFrame(eH),e$.disconnect(),window.removeEventListener("pointermove",eZ),window.removeEventListener("pointerdown",eq),window.removeEventListener("journey:signal",eY),window.removeEventListener("scroll",s?ej:eV),document.removeEventListener("visibilitychange",eW),e.removeEventListener("webglcontextlost",eK),[j,W,Z]))t.traverse(e=>{for(let t of(e.geometry?.dispose(),[e.material].flat())){if(!t)continue;let{map:e,bumpMap:a}=t;e?.dispose(),a?.dispose(),t.dispose()}});ec?.dispose(),J.dispose(),O.dispose(),O.forceContextLoss()}}}],36975)}]);