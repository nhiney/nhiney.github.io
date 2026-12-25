(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,36975,e=>{"use strict";var t=e.i(90072),a=e.i(8560);function o(e,a=!1){let n=null!==e[0].index,r=new Set(Object.keys(e[0].attributes)),l=new Set(Object.keys(e[0].morphAttributes)),s={},u={},d=e[0].morphTargetsRelative,m=new t.BufferGeometry,f=0;for(let t=0;t<e.length;++t){let o=e[t],i=0;if(n!==(null!==o.index))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let e in o.attributes){if(!r.has(e))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+'. All geometries must have compatible attributes; make sure "'+e+'" attribute exists among all geometries, or in none of them.'),null;void 0===s[e]&&(s[e]=[]),s[e].push(o.attributes[e]),i++}if(i!==r.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". Make sure all geometries have the same number of attributes."),null;if(d!==o.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let e in o.morphAttributes){if(!l.has(e))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+".  .morphAttributes must be consistent throughout all geometries."),null;void 0===u[e]&&(u[e]=[]),u[e].push(o.morphAttributes[e])}if(a){let e;if(n)e=o.index.count;else{if(void 0===o.attributes.position)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". The geometry must have either an index or a position attribute"),null;e=o.attributes.position.count}m.addGroup(f,e,t),f+=e}}if(n){let t=0,a=[];for(let o=0;o<e.length;++o){let i=e[o].index;for(let e=0;e<i.count;++e)a.push(i.getX(e)+t);t+=e[o].attributes.position.count}m.setIndex(a)}for(let e in s){let t=i(s[e]);if(!t)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+e+" attribute."),null;m.setAttribute(e,t)}for(let e in u){let t=u[e][0].length;if(0!==t){m.morphAttributes=m.morphAttributes||{},m.morphAttributes[e]=[];for(let a=0;a<t;++a){let t=[];for(let o=0;o<u[e].length;++o)t.push(u[e][o][a]);let o=i(t);if(!o)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+e+" morphAttribute."),null;m.morphAttributes[e].push(o)}}}return m}function i(e){let a,o,i,n=-1,r=0;for(let t=0;t<e.length;++t){let l=e[t];if(void 0===a&&(a=l.array.constructor),a!==l.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(void 0===o&&(o=l.itemSize),o!==l.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(void 0===i&&(i=l.normalized),i!==l.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(-1===n&&(n=l.gpuType),n!==l.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=l.count*o}let l=new a(r),s=new t.BufferAttribute(l,o,i),u=0;for(let t=0;t<e.length;++t){let a=e[t];if(a.isInterleavedBufferAttribute){let e=u/o;for(let t=0,i=a.count;t<i;t++)for(let i=0;i<o;i++){let o=a.getComponent(t,i);s.setComponent(t+e,i,o)}}else l.set(a.array,u);u+=a.count*o}return void 0!==n&&(s.gpuType=n),s}let n="#09090a",r="#f4f1ea",l="#ffb829",s="#d9d4ff",u="#a99bff",d="#8052ff",m="#5b86ff",f="#4a3f8c",p=(e,a,o,i=0,n=0,r=0)=>new t.BoxGeometry(e,a,o).toNonIndexed().translate(i,n,r),c=e=>new t.ShaderMaterial({uniforms:{uTint:{value:new t.Color(e).convertLinearToSRGB()}},polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1,vertexShader:`
    varying vec3 vN, vV, vTint;
    uniform vec3 uTint;
    void main() {
      vec4 p = vec4(position, 1.0);
      vec3 n = normal;
      vTint = uTint;
      #ifdef USE_INSTANCING
        p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
      #endif
      #ifdef USE_INSTANCING_COLOR
        vTint = instanceColor;
      #endif
      vec4 mv = modelViewMatrix * p;
      vN = normalMatrix * n; vV = -mv.xyz;
      gl_Position = projectionMatrix * mv;
    }
  `,fragmentShader:`
    varying vec3 vN, vV, vTint;
    void main() {
      vec3 n = normalize(vN);
      float rim = pow(1.0 - abs(dot(n, normalize(vV))), 2.5);
      gl_FragColor = vec4(vec3(0.036, 0.034, 0.045) + vTint * (0.045 + 0.05 * max(n.y, 0.0) + rim * 0.5), 1.0);
    }
  `});function h(e){return{paint:c,add:(a,o,i=e)=>{let n=new t.Mesh(a,o);return i.add(n),n}}}function v(e,a=[]){let i=[];for(let n of(e.traverse(e=>{e instanceof t.Mesh||i.push(e)}),i)){let e=new Map;for(let o of n.children){if(!(o instanceof t.Mesh)||o instanceof t.InstancedMesh||o.children.length||a.includes(o))continue;let i=o.material.uuid;e.set(i,[...e.get(i)??[],o])}for(let t of e.values()){if(t.length<2)continue;let e=o(t.map(e=>(e.updateMatrix(),(e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(e.matrix)))),[a]=t;n.remove(...t),a.geometry=e,a.position.set(0,0,0),a.rotation.set(0,0,0),n.add(a)}}let n=[];e.traverse(e=>{e instanceof t.Mesh&&!(e instanceof t.InstancedMesh)&&e.material.uniforms?.uTint&&n.push(e)});let r=new Map;for(let e of n){let a=e.material;r.has(a)||r.set(a,new t.LineBasicMaterial({color:a.uniforms.uTint.value.clone().convertSRGBToLinear(),transparent:!0,opacity:.6,depthWrite:!1})),e.add(new t.LineSegments(new t.EdgesGeometry(e.geometry,28),r.get(a)))}}function g(e,a,o){let i=document.createElement("canvas");i.width=e,i.height=a,o(i.getContext("2d"));let n=new t.CanvasTexture(i);return n.colorSpace=t.SRGBColorSpace,n.anisotropy=8,n}let w=(e,a=1)=>new t.MeshStandardMaterial({color:"#000",emissive:e,emissiveIntensity:a,roughness:1}),y=e=>new t.MeshStandardMaterial({color:"#000",map:e,emissive:"#fff",emissiveMap:e,roughness:1,transparent:!0});var b=e.i(95870),x=e.i(11173),M=e.i(11694);function A(e){let a=(0,M.mulberry32)(4),o=(e,a,o)=>new t.Vector3(e,a,o),i=[{from:o(0,.1,0),via:o(.004,.16,0),to:o(0,.215,0),width:.0125,kind:0,steps:5},{from:o(0,.21,0),via:o(.008,.46,.004),to:o(0,.74,0),width:.0017,kind:1,steps:4}];for(let t=0;t<e;t++){let n=t/e*Math.PI*2+.25*a(),r=.55+.62*a(),l=.185+.05*a(),s=Math.cos(n)*Math.sin(r),u=Math.sin(n)*Math.sin(r),d=Math.cos(r);i.push({from:o(0,.74,0),via:o(s*l*.5,.74+d*l*.36,u*l*.5),to:o(s*l,.74+d*l,u*l),width:.0011,kind:2,steps:3})}return function(e){let a=[],o=[],i=[],n=[],r=new t.Vector3,l=new t.Vector3;for(let s of e){let e=new t.QuadraticBezierCurve3(s.from,s.via,s.to),u=a.length/3;for(let t=0;t<=s.steps;t++){let d=t/s.steps;for(let t of(e.getPoint(d,r),e.getTangent(d,l),[-1,1]))a.push(r.x,r.y,r.z),o.push(l.x,l.y,l.z),i.push(t,s.width,d,s.kind);if(t<s.steps){let e=u+2*t;n.push(e,e+1,e+2,e+1,e+3,e+2)}}}let s=new t.InstancedBufferGeometry;return s.setAttribute("position",new t.Float32BufferAttribute(a,3)),s.setAttribute("aDir",new t.Float32BufferAttribute(o,3)),s.setAttribute("aInfo",new t.Float32BufferAttribute(i,4)),s.setIndex(n),s}(i)}let S=`
  varying vec3 vColor;
  varying float vAlpha, vRot, vSeed;
  float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float a;
    if (vSeed > 0.5) {
      // A fan of nine fine rays on a thin stalk, the seed itself at the bottom.
      float c = cos(vRot), s = sin(vRot), d = 1e3;
      vec2 p = mat2(c, s, -s, c) * vec2(uv.x, -uv.y), o = vec2(0.0, 0.06);
      for (int k = 0; k < 9; k++) { float r = (float(k) / 8.0 - 0.5) * 2.4; d = min(d, seg(p, o, o + vec2(sin(r), cos(r)) * 0.33)); }
      d = min(d, seg(p, o, vec2(0.0, -0.3)));
      d = min(d, length((p - vec2(0.0, -0.35)) * vec2(1.0, 0.6)) - 0.02);
      a = 1.0 - smoothstep(0.0, 0.03, d - 0.012);
    } else a = pow(smoothstep(0.5, 0.0, length(uv)), 1.6);
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`,R=(e,a,o)=>{let i=new t.Points(e,new t.ShaderMaterial({uniforms:a,vertexShader:o,fragmentShader:S,transparent:!0,depthWrite:!1,depthTest:!1,blending:t.AdditiveBlending}));return i.frustumCulled=!1,i},T=(e,t,...a)=>{e.lineWidth=t,e.beginPath();for(let t=0;t<a.length;t+=2)e.lineTo(a[t],a[t+1]);e.stroke()},G=[e=>{for(let[t,a]of(e.beginPath(),[[4,158],[252,146],[222,208],[26,208]]))e.lineTo(t,a);e.fill(),e.fillRect(14,66,34,80),e.fillRect(8,58,46,9),e.fillRect(24,34,13,18),[[0,1,2],[0,1,2],[0,1]].forEach((t,a)=>t.forEach(t=>e.fillRect(68+58*t,118-36*a,47,25))),T(e,6,...Array.from({length:27},(e,t)=>[10*t,230+6*Math.sin(.95*t)]).flat()),e.globalCompositeOperation="destination-out",T(e,7,20,82,42,82),T(e,7,20,100,42,100)},e=>{e.beginPath(),e.arc(164,34,20,0,7),e.fill(),T(e,32,148,74,124,128),T(e,15,150,72,180,104,210,84),T(e,15,142,72,100,82,84,118),T(e,21,126,132,172,154,158,208,182,212),T(e,21,120,132,100,182,44,186,36,166)},e=>{e.beginPath(),e.moveTo(128,226),e.bezierCurveTo(-30,118,34,8,128,74),e.bezierCurveTo(222,8,286,118,128,226),e.fill(),e.globalCompositeOperation="destination-out",T(e,11,0,128,84,128,100,96,122,164,142,112,152,128,256,128)}],z=`
  varying float vAlpha, vSpin, vGold;
  void main() {
    // A bright heart and nine fine hairs.
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float d = length(q);
    float hair = pow(abs(cos(atan(q.y, q.x) * 4.5 + vSpin)), 10.0) * smoothstep(1.0, 0.25, d);
    float a = max(smoothstep(0.3, 0.08, d), hair * 0.75) * vAlpha;
    if (a < 0.02) discard;
    gl_FragColor = vec4(mix(mix(vec3(0.93, 0.93, 1.0), vec3(0.68, 0.62, 1.0), step(0.55, fract(vSpin * 3.7))), vec3(1.0, 0.72, 0.22), vGold), a);
  }
`;var C=t;let P=(e,t,a,o=new C.Vector3)=>{let i=2*t,n=Math.PI*a,r=(e%1+1)%1*(2*i+2*n);return r<i?o.set(-t+r,0,a):(r-=i)<n?o.set(t+Math.sin(r/a)*a,0,Math.cos(r/a)*a):(r-=n)<i?o.set(t-r,0,-a):(r-=i,o.set(-t-Math.sin(r/a)*a,0,-Math.cos(r/a)*a))},B=(e,t)=>{let a=new C.Shape;return a.moveTo(-e,-t),a.lineTo(e,-t),a.absarc(e,0,t,-Math.PI/2,Math.PI/2,!1),a.lineTo(-e,t),a.absarc(-e,0,t,Math.PI/2,1.5*Math.PI,!1),a},E=["hero","wind","harbour","track","clinic","contact"],I=t.MathUtils.clamp,U=t.MathUtils.smoothstep;e.s(["createStage",0,function(e,{root:i,papers:c,days:S,still:T,onLost:k}){var F,_;let V,O,W,L,D,K,j,H,q,N,X,Y=new a.WebGLRenderer({canvas:e,antialias:!0,powerPreference:"high-performance"});Y.autoClear=!1;let $=window.innerWidth<768,Z=getComputedStyle(i).getPropertyValue("--font-inter")||"sans-serif",Q=new t.Scene,J=new t.Scene,ee=new t.Scene,et=new t.PerspectiveCamera(30,1,.1,60),ea=new t.PerspectiveCamera(26,1,1,60),eo=(V={uAspect:{value:1},uTime:{value:0},uGlow:{value:new t.Vector2(.7,.55)}},(O=new t.Mesh(new t.PlaneGeometry(2,2),new t.ShaderMaterial({uniforms:V,depthTest:!1,depthWrite:!1,vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }",fragmentShader:`
      varying vec2 vUv;
      uniform float uAspect, uTime;
      uniform vec2 uGlow;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec2 p = vec2(vUv.x * uAspect, vUv.y), d = p - vec2(uGlow.x * uAspect, uGlow.y);
        vec3 c = vec3(0.035, 0.035, 0.039) + vec3(0.066, 0.040, 0.150) * exp(-dot(d, d) * (uAspect < 0.9 ? 6.0 : 3.6));

        // One star per cell, most of them faint, each with its own slow flicker.
        vec2 cell = p * 40.0, id = floor(cell), spot = vec2(hash(id), hash(id + 17.0)) * 0.7 + 0.15;
        float flicker = 0.7 + 0.3 * sin(uTime * (0.6 + hash(id + 9.0) * 1.8) + id.x);
        float star = smoothstep(0.09, 0.0, length(fract(cell) - spot)) * pow(hash(id + 5.0), 16.0) * flicker * 0.6;
        // One falls every eleven seconds, high on the left, away from the flower.
        float beat = uTime / 11.0, n = floor(beat), t = fract(beat) * 14.0;
        vec2 way = normalize(vec2(-0.42, 0.2)), q = p - vec2((0.12 + hash(vec2(n, 3.0)) * 0.42) * uAspect, 0.93 - hash(vec2(n, 8.0)) * 0.14) + way * 0.46 * t;
        float along = dot(q, way), aside = abs(dot(q, vec2(-way.y, way.x)));
        star += step(0.0, along) * smoothstep(0.16, 0.0, along) * smoothstep(0.0014, 0.0, aside) * smoothstep(1.0, 0.6, t) * 0.7;
        c += vec3(0.84, 0.83, 1.0) * star;
        c += (hash(gl_FragCoord.xy) - 0.5) / 160.0; // hides banding
        gl_FragColor = vec4(c, 1.0);
      }
    `}))).frustumCulled=!1,O.renderOrder=-10,{mesh:O,uniforms:V}),ei=function(e,a){let o=A(a),i=(0,M.mulberry32)(61),n=new Float32Array(4*e),r=new Float32Array(4*e);for(let t=0;t<e;t++)n.set([i(),i()-.5,i(),t%3],4*t),r.set([i(),i(),i(),i()],4*t);o.setAttribute("aAt",new t.InstancedBufferAttribute(n,4)),o.setAttribute("aRand",new t.InstancedBufferAttribute(r,4)),o.instanceCount=e;let l={uTravel:{value:0},uAmount:{value:0},uTime:{value:0},uPixel:{value:.001},uAspect:{value:1},uWords:{value:.3}},s=new t.Mesh(o,new t.ShaderMaterial({uniforms:l,transparent:!0,depthWrite:!1,depthTest:!1,side:t.DoubleSide,vertexShader:`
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
      varying float vAlpha, vKind, vT, vNear;
      void main() {
        vec3 hair = mix(vec3(0.55, 0.50, 0.95), vec3(0.86, 0.84, 1.0), vNear);
        vec3 col = vKind < 0.5 ? vec3(0.66, 0.60, 1.0) : hair;
        gl_FragColor = vec4(col, vAlpha * (vKind > 1.5 ? 0.95 - vT * 0.3 : 0.9));
      }
    `}));return s.frustumCulled=!1,s.renderOrder=6,{mesh:s,uniforms:l}}($?70:190,$?16:24),en=function(e){let a=(0,M.mulberry32)(5),o=new Float32Array(3*e),i=new Float32Array(4*e).map(()=>a());for(let t=0;t<e;t++)o.set([(a()-.5)*12,(a()-.5)*7,-9+12*a()],3*t);let n=new t.BufferGeometry;n.setAttribute("position",new t.BufferAttribute(o,3)),n.setAttribute("aRandom",new t.BufferAttribute(i,4));let r={uTime:{value:0},uScroll:{value:0},uSize:{value:80}};return{points:R(n,r,`
    attribute vec4 aRandom;
    uniform float uTime, uScroll, uSize;
    varying vec3 vColor; varying float vAlpha, vRot, vSeed;
    void main() {
      vec3 p = position;
      p.y = mod(p.y + uTime * 0.03 * (0.4 + aRandom.x) + uScroll + 3.5, 7.0) - 3.5;
      p.x += sin(uTime * 0.1 + aRandom.y * 6.2831) * 0.15;
      p.z -= 4.4;
      float depth = -p.z, soft = smoothstep(2.6, 0.9, depth);
      vColor = mix(aRandom.w < 0.45 ? vec3(0.50, 0.36, 1.0) : aRandom.w < 0.9 ? vec3(0.62, 0.66, 1.0) : vec3(1.0, 0.72, 0.22), vec3(0.9, 0.9, 1.0), 0.35);
      vAlpha = 0.45 * (1.0 - soft * 0.55) * smoothstep(12.0, 5.0, depth) * smoothstep(0.35, 0.9, depth);
      vAlpha *= mix(1.0, 0.4, smoothstep(0.2, 0.8, uScroll)); // steps back behind the words
      vRot = (aRandom.x - 0.5) * 1.2 + sin(uTime * 0.4 + aRandom.y * 6.2831) * 0.25;
      vSeed = 1.0;
      gl_PointSize = min(uSize * (0.6 + aRandom.y * 1.1) / depth, uSize * 1.1);
      gl_Position = projectionMatrix * vec4(p, 1.0);
    }
  `),uniforms:r}}($?120:260);Q.add(eo.mesh,en.points);let er=function(e){let a=(0,M.mulberry32)(47),o=new t.BufferGeometry,i=new Float32Array(4*e).map(()=>a()),[n,r,l]=G.map(t=>(function(e,t,a){let o=document.createElement("canvas");o.width=o.height=256;let i=o.getContext("2d",{willReadFrequently:!0});i.lineCap=i.lineJoin="round",e(i);let{data:n}=i.getImageData(0,0,256,256),r=(e,t)=>e>=0&&t>=0&&e<256&&t<256&&n[(256*Math.floor(t)+Math.floor(e))*4+3]>127,l=new Float32Array(3*t);for(let e=0;e<t;){let t=256*a(),o=256*a();r(t,o)&&(r(t-5,o)&&r(t+5,o)&&r(t,o-5)&&r(t,o+5)&&a()>.12||l.set([t/128-1,1-o/128,(a()-.5)*.24],3*e++))}return l})(t,e,a));o.setAttribute("position",new t.BufferAttribute(n,3)),o.setAttribute("aRunner",new t.BufferAttribute(r,3)),o.setAttribute("aHeart",new t.BufferAttribute(l,3)),o.setAttribute("aRand",new t.BufferAttribute(i,4));let s={uForm:{value:0},uTime:{value:0},uSize:{value:20}},u=new t.Points(o,new t.ShaderMaterial({uniforms:s,transparent:!0,depthWrite:!1,depthTest:!1,vertexShader:`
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
    `,fragmentShader:z}));return u.frustumCulled=!1,u.renderOrder=8,u.visible=!1,{mesh:u,uniforms:s}}($?1500:3400),el=(F=$?90:160,W=(0,M.mulberry32)(19),(L=new t.BufferGeometry).setAttribute("position",new t.BufferAttribute(new Float32Array(3*F),3)),L.setAttribute("aRand",new t.BufferAttribute(new Float32Array(4*F).map(()=>W()),4)),D={uAge:{value:1},uSize:{value:20}},(K=new t.Points(L,new t.ShaderMaterial({uniforms:D,transparent:!0,depthWrite:!1,depthTest:!1,vertexShader:`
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
    `,fragmentShader:z}))).frustumCulled=!1,K.renderOrder=9,K.visible=!1,{mesh:K,uniforms:D}),es=(_=$?6e3:9e3,j=(0,M.mulberry32)(29),H=new t.BufferGeometry,q=new t.BufferAttribute(new Float32Array(3*_),3),H.setAttribute("position",q),H.setAttribute("aRand",new t.BufferAttribute(new Float32Array(4*_).map(()=>j()),4)),N={uAge:{value:11},uSize:{value:14},uHead:{value:new t.Vector3}},(X=new t.Points(H,new t.ShaderMaterial({uniforms:N,transparent:!0,depthWrite:!1,depthTest:!1,vertexShader:`
      attribute vec4 aRand;
      uniform float uAge, uSize;
      uniform vec3 uHead;
      varying float vAlpha, vSpin, vGold;
      void main() {
        float come = smoothstep(0.0, 1.0, clamp((uAge - 0.5 - aRand.x * 1.1) / 1.7, 0.0, 1.0));
        float go = clamp((uAge - 6.4 - (position.x + 1.0) * 0.5 - aRand.y * 0.7) / 1.9, 0.0, 1.0);
        vec3 from = uHead + (aRand.yzw - 0.5) * 0.7;
        vec3 p = mix(from, position, come);
        float mid = sin(come * 3.14159);
        p += mid * 0.28 * vec3(sin(aRand.y * 40.0 + come * 5.0), cos(aRand.z * 40.0 + come * 4.0), 0.0);
        p += go * go * vec3(1.9 + aRand.z, 0.7 + aRand.w * 1.2, 0.0) + vec3(0.0, sin(go * 7.0 + aRand.x * 6.28) * 0.12 * go, 0.0);
        p.xy += 0.004 * vec2(sin(uAge * 2.0 + aRand.y * 40.0), cos(uAge * 1.7 + aRand.z * 40.0));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (0.7 + aRand.w * 0.6) * (1.0 + mid * 0.8 + go);
        vAlpha = smoothstep(0.0, 0.2, come) * (1.0 - go);
        vSpin = aRand.x * 6.28 + mid * 3.0 + go * 4.0;
        vGold = 0.0;
      }
    `,fragmentShader:z}))).frustumCulled=!1,X.renderOrder=10,X.visible=!1,{mesh:X,uniforms:N,write:e=>{let t=document.createElement("canvas");t.width=1024,t.height=640;let a=t.getContext("2d",{willReadFrequently:!0}),o=t=>{let o=[""];for(let i of e.split(/\s+/)){let e=`${o[o.length-1]} ${i}`.trim();a.measureText(e).width<=t||!o[o.length-1]?o[o.length-1]=e:o.push(i)}return o},i=[],n=170;for(;n>80;n-=10){a.font=`600 ${n}px ${Z}`;let e=(i=o(1e3)).map(e=>a.measureText(e).width),t=n>110&&i.length>1&&e[e.length-1]<.4*Math.max(...e);if(i.length*n*1.2<=640&&1e3>=Math.max(...e)&&!t)break}for(let e=960;e>300;e-=40){let t=o(e);if(t.length>i.length)break;i=t}i=i.slice(0,Math.floor(640/(1.2*n))),a.textAlign="center",a.textBaseline="middle",i.forEach((e,t)=>a.fillText(e,512,320+(t-(i.length-1)/2)*n*1.2,1e3));let{data:r}=a.getImageData(0,0,1024,640),l=[];for(let e=3;e<r.length;e+=8)r[e]>127&&l.push((e-3)/4);if(l.length){for(let e=0;e<_;e++){let t=l[Math.floor(j()*l.length)];q.setXYZ(e,(t%1024+2*j())/512-1,(320-Math.floor(t/1024)+2*j())/512,0)}q.needsUpdate=!0,N.uAge.value=0}}});ee.add(ei.mesh,er.mesh,el.mesh,es.mesh);let eu=function(e){let a=(0,M.mulberry32)(9),{position:o,kind:i,order:n}=(0,M.createDandelion)(e),r=new Float32Array(4*e).map(()=>a()),l=new t.BufferGeometry;l.setAttribute("position",new t.BufferAttribute(o,3)),l.setAttribute("aRandom",new t.BufferAttribute(r,4)),l.setAttribute("aKind",new t.BufferAttribute(i,1)),l.setAttribute("aOrder",new t.BufferAttribute(n,1));let s=new Float32Array(3*e),u=new Float32Array(3*e),d=new t.BufferAttribute(s,3).setUsage(t.DynamicDrawUsage);l.setAttribute("aOff",d);let m={uTime:{value:0},uSize:{value:60},uMost:{value:60},uGather:{value:1},uRelease:{value:0},uPointer:{value:new t.Vector3(99,99,0)}},f=R(l,m,`
    attribute vec4 aRandom; attribute vec3 aOff; attribute float aKind, aOrder;
    uniform float uTime, uSize, uMost, uGather, uRelease;
    uniform vec3 uPointer;
    varying vec3 vColor; varying float vAlpha, vRot, vSeed;
    void main() {
      vec3 p = position;
      float head = step(-0.02, position.y - 0.32 + step(0.5, aKind)); // all but the stem
      // The head nods in the breeze, and some seeds are always leaving.
      float bend = clamp((position.y + 1.35) / 2.7, 0.0, 1.0);
      p.x += sin(uTime * 0.5) * 0.06 * bend * bend;
      float drift = fract(uTime * 0.035 + aRandom.z * 7.0), flying = step(1.5, aKind) * step(aKind, 2.5);
      p += flying * vec3(drift * 2.8, drift * 1.1 + sin(drift * 6.2831 + aRandom.y * 20.0) * 0.12, sin(drift * 4.0 + aRandom.x * 10.0) * 0.35);
      p += (aRandom.yzw - 0.5) * sin(uTime * 0.9 + aRandom.w * 6.2831) * 0.012;

      // Let go: the windward side first, the core last.
      float turnOf = aRandom.x * 0.55 + (0.5 - position.x * 0.5) * 0.3 + step(2.5, aKind) * 0.15;
      float gone = clamp((uRelease * 1.25 - turnOf) / 0.3, 0.0, 1.0) * head, fly = gone * gone;
      p += fly * vec3(3.6 + aRandom.y * 2.4, 0.8 + aRandom.z * 1.9, (aRandom.w - 0.5) * 2.6);
      p.y += sin(fly * 5.0 + aRandom.y * 9.0) * 0.2 * fly;

      // The opening: the stem rises; the rest comes from all over the sky, each on its own bend.
      float home = clamp((uGather - aOrder * 0.25 - aRandom.x * 0.25) / 0.5, 0.0, 1.0), far = pow(1.0 - home, 3.0);
      vec3 from = vec3(-6.0 + 9.0 * aRandom.y, -1.6 + 4.0 * aRandom.z, -3.0 + 5.0 * aRandom.w);
      p = mix(mix(vec3(0.0, -1.35, 0.0), p, 1.0 - far), p + from * far, head);
      p += head * far * home * 2.2 * vec3(sin(home * 5.0 + aRandom.z * 6.28), cos(home * 4.0 + aRandom.y * 6.28), 0.0);
      p += aOff;

      float climb = smoothstep(0.92, 1.0, fract(aOrder - uTime * 0.14)); // light climbing the stem and opening into the head
      vec4 world = modelMatrix * vec4(p, 1.0);
      vec3 d = world.xyz - uPointer;
      float part = smoothstep(1.0, 0.0, length(d));
      world.xyz += normalize(d + 1e-4) * part * 0.42;
      vec4 mv = viewMatrix * world;

      vec3 tuft = aRandom.w < 0.6 ? vec3(0.92, 0.93, 1.0) : aRandom.w < 0.85 ? vec3(0.72, 0.68, 1.0) : vec3(0.55, 0.72, 1.0);
      vColor = aKind > 2.5 ? vec3(1.0, 0.74, 0.32) : aKind > 0.5 ? tuft : position.y < 0.3 ? vec3(0.42, 0.62, 0.95) : vec3(0.68, 0.74, 1.0);
      vColor = vColor * (1.0 + part * 0.4) + vec3(0.6, 0.75, 1.0) * climb;
      vAlpha = (aKind > 2.5 ? 0.9 : aKind > 1.5 ? 0.85 : aKind > 0.5 ? 0.62 : 0.42) * (1.0 + climb);
      vAlpha *= mix(1.0, sin(drift * 3.14159), flying) * smoothstep(0.0, 0.3, home) * (1.0 - smoothstep(0.55, 1.0, gone));
      vAlpha *= smoothstep(0.25, 1.3, -mv.z); // nothing pokes the lens
      vSeed = step(0.5, aKind) * step(aKind, 2.5);
      vRot = atan(position.x, position.y - 0.45) + (flying + gone) * uTime * 0.4;
      float size = uSize * (0.55 + aRandom.y * 0.5) * mix(0.34, 1.0, vSeed) * (1.0 + flying * 0.6 + part * 0.6 + climb * 0.4);
      gl_PointSize = min(size / -mv.z, uMost);
      gl_Position = vAlpha < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
    }
  `);f.renderOrder=3;let p=!1;return{points:f,uniforms:m,stir:(t,a,n,l)=>{let d=Math.cos(f.rotation.y),m=Math.sin(f.rotation.y);for(let f=0;f<e;f++){let e=3*f,c=o[e]+s[e],h=o[e+2]+s[e+2];if(!i[f]&&o[e+1]<.3)continue;let v=d*c+m*h,g=d*h-m*c,w=o[e+1]+s[e+1],y=Math.hypot(v-t.x,w-t.y);if(y>l)continue;let b=(1-y/l)*(.35+.9*r[4*f]),x=(a.x+v*n)*b,M=(g*n+.35*Math.hypot(a.x,a.y)*(r[4*f+1]-.3))*b;u[e]+=d*x-m*M,u[e+1]+=(a.y+(w-.45)*n+.25*n)*b,u[e+2]+=m*x+d*M,p=!0}},settle:t=>{if(!p)return;let a=0;for(let o=0;o<3*e;o++)u[o]+=(-s[o]*(1.6+1.6*r[4*Math.floor(o/3)+2])-1.9*u[o])*t,s[o]+=u[o]*t,a=Math.max(a,Math.abs(s[o])+Math.abs(u[o]));a<.002&&(s.fill(0),u.fill(0),p=!1),d.needsUpdate=!0}}}($?9e3:16e3);J.add(eu.points);let ed=new t.Mesh(new t.PlaneGeometry(17,13).rotateX(-Math.PI/2),new t.ShaderMaterial({transparent:!0,depthWrite:!1,vertexShader:"varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:"varying vec2 vUv; void main() { vec2 q = max(abs(vUv) - vec2(0.36, 0.34), 0.0); gl_FragColor = vec4(0.50, 0.32, 1.0, 0.3 * exp(-dot(q, q) * 30.0) * smoothstep(1.0, 0.7, max(abs(vUv.x), abs(vUv.y)))); }"}));ed.position.y=-.52;let em=(e,a)=>{a.group.add(ed.clone()),"track"===e&&a.group.scale.setScalar(.92),J.add(a.group);let o=a.grown.map(e=>e.scale.x),i=function(e,a,o){let i=A(o),n=e.length*a,r=(0,M.mulberry32)(83),l=new Float32Array(4*n),s=new Float32Array(4*n);for(let t=0;t<n;t++){let o=Math.floor(t/a),i=e[o];l.set([i.x+(r()-.5)*.5,i.y+.5*r(),i.z+(r()-.5)*.3,o/e.length],4*t),s.set([r(),r(),r(),r()],4*t)}i.setAttribute("aTo",new t.InstancedBufferAttribute(l,4)),i.setAttribute("aRand",new t.InstancedBufferAttribute(s,4)),i.instanceCount=n;let u={uArrive:{value:0},uTime:{value:0},uPixel:{value:.001}},d=new t.Mesh(i,new t.ShaderMaterial({uniforms:u,transparent:!0,depthWrite:!1,depthTest:!1,side:t.DoubleSide,vertexShader:`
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
        vec3 col = vKind < 0.5 ? vec3(0.66, 0.60, 1.0) : vec3(0.86, 0.84, 1.0);
        gl_FragColor = vec4(col, vAlpha * (vKind > 1.5 ? 0.95 - vT * 0.3 : 0.9));
      }
    `}));return d.frustumCulled=!1,d.renderOrder=7,{mesh:d,uniforms:u}}(a.grown.map(e=>{let o=new t.Vector3;for(let t=e;t&&t!==a.group;t=t.parent)o.add(t.position);return o}),$?3:5,$?16:24);return ee.add(i.mesh),{name:e,...a,size:o,landing:i,shift:1,scale:a.group.scale.x}},ef=[em("harbour",function(e,a){let i,n,c,b,A=new t.Group,{paint:S,add:R}=h(A),T=S(s),G=S(d),z=S(f),C=S(f),P=S(m);R(p(8.6,.34,6.2,0,-.33,0),C),R(p(5.6,.36,5.8,1.3,-.02,0),z);let B=new Float32Array(7344);for(let e=0;e<2448;e++)B.set([-4.2+e%34/33*2.66,-.04,-2.85+Math.floor(e/34)/71*5.7],3*e);let E={value:0},I={value:3},U=new t.Points(new t.BufferGeometry().setAttribute("position",new t.BufferAttribute(B,3)),new t.ShaderMaterial({uniforms:{uSwell:E,uDot:I},transparent:!0,depthWrite:!1,vertexShader:`uniform float uSwell, uDot; varying float vUp;
      void main() {
        vec3 p = position;
        vUp = sin(p.x * 4.0 + p.z * 1.7 + uSwell * 1.3) * 0.6 + sin(p.z * 5.0 - uSwell * 1.7) * 0.4;
        p.y += vUp * 0.075;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uDot * (1.0 + vUp * 0.35);
      }`,fragmentShader:`varying float vUp;
      void main() {
        float a = smoothstep(0.5, 0.2, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(mix(vec3(0.30, 0.42, 1.0), vec3(0.85, 0.85, 1.0), vUp * 0.5 + 0.5), a * (0.5 + vUp * 0.4));
      }`}));A.add(U),A.userData.dot=I,R(p(.12,.08,5.8,-1.46,.19,0),G);for(let e=0;e<6;e++)R(new t.CylinderGeometry(.05,.062,.13,16).translate(-1.27,.23,-2.4+.95*e),G);for(let e=0;e<7;e++)R(p(.36,.006,.045,-.85+.72*e,.163,.98),T);let k=[[.55,0,-2.2,d],[1.87,0,-2.2,s],[3.19,0,-2.2,m],[.55,1,-2.2,s],[1.87,1,-2.2,d],[3.19,1,-2.2,u],[1.9,2,-2.2,m],[3.19,2,-2.2,d],[.55,0,-1.62,m],[1.87,0,-1.62,m],[3.19,0,-1.62,d],[3.17,1,-1.62,s],[1.87,0,-1.04,u],[3.19,0,-1.04,m]],F=function(){let e=[p(1.21,.47,.48-.03)];for(let t=0;t<9;t++){let a=-1.24/2+.085+.13375*t;for(let t of[-1,1])e.push(p(.034,.5-.09,.018,a,0,t*(.24-.011)));e.push(p(.03,.012,.48-.08,a,.238,0))}for(let t of[-1,1]){for(let a of[-1,1])e.push(p(.045,.5,.045,.598*t,0,.218*a)),e.push(p(.014,.4,.014,.616*t,0,.07*a),p(.014,.4,.014,.616*t,0,.16*a)),e.push(p(1.24,.04,.04,0,.23*t,.22*a));for(let a of[-1,1])e.push(p(.04,.04,.48,.6*t,.23*a,0))}return o(e)}(),_=new t.InstancedMesh(F,S(s),k.length+5),V=new t.Matrix4,O=new t.Quaternion,W=new t.Euler,L=new t.Vector3(1,1,1),D=(0,M.mulberry32)(3),K=(e,a,o,i,n,r)=>{_.setMatrixAt(e,V.compose(new t.Vector3(a,o,i),O.setFromEuler(W.set(0,n,0)),L)),_.setColorAt(e,new t.Color(r).convertLinearToSRGB())};k.forEach(([e,t,a,o],i)=>K(i,e+(D()-.5)*.03,.16+.25+.506*t,a,(D()-.5)*.02,o));let j=new t.Group,H=new t.Shape;H.moveTo(-.52,-2),H.lineTo(.52,-2),H.lineTo(.52,1.1),H.quadraticCurveTo(.46,1.95,0,2.35),H.quadraticCurveTo(-.46,1.95,-.52,1.1);let q=(e,a)=>new t.ExtrudeGeometry(H,{depth:e,bevelEnabled:!0,bevelSize:a,bevelThickness:a,bevelSegments:2,curveSegments:20}).rotateX(-Math.PI/2);R(q(.2,.02),P,j).position.y=-.08,R(q(.34,.03),G,j).position.y=.14,R(p(.92,.62,.42,0,.82,1.62),T,j),R(p(1.02,.17,.46,0,1.2,1.62),T,j),R(p(.94,.09,.02,0,1.2,1.38),G,j),R(new t.CylinderGeometry(.1,.12,.36,20).translate(.22,1.42,1.7),P,j),j.position.set(-2.55,0,-.35),A.add(j);let N=k.length;K(N,-2.55,.76,-1.55,Math.PI/2+Math.PI/2,s),K(N+1,-2.55,.76,-1.02,Math.PI,d),K(N+2,-2.55,.76,-.49,0,m),K(N+3,-2.55,1.27,-1.02,0,u);let X=new t.Group,Y=S(u);for(let e of[-.95,.35])for(let t of[-.62,.62])R(p(.12,3.1,.12,e,1.7,t),Y,X),R(p(.26,.16,.2,e,.24,t),G,X);for(let e of[-.62,.62]){R(p(1.42,.11,.1,-.3,1.5,e),Y,X),R(p(4.1,.15,.12,-1,3.24,e),Y,X);let t=R(p(.07,1.95,.07,0,0,0),Y,X);t.position.set(-.3,2.36,e),t.rotation.z=.72}for(let e of[-3,-2.1,-.95,.35,.98])R(p(.1,.1,1.24,e,3.24,0),Y,X);let $=new t.Group,Z=new t.Group,Q=new t.Group;for(let e of(R(p(.42,.18,1.4,0,3.4,0),G,$),[-.13,.13]))for(let a of[-.16,.16])R(new t.CylinderGeometry(.008,.008,1,3).translate(e,-.5,a),G,Z);Z.position.y=3.32,R(p(.5,.06,.4,0,0,0),G,Q),$.add(Z,Q),X.add($),X.position.set(-.75,0,-.95),A.add(X);let J=new t.Vector3(-2.35,2.05,-.95);K(N+4,J.x,J.y,J.z,0,m),_.instanceMatrix.needsUpdate=!0,A.add(_,((i=new t.InstancedBufferGeometry).setAttribute("position",new t.EdgesGeometry(_.geometry,28).attributes.position),i.setAttribute("aAt",_.instanceMatrix),i.setAttribute("aTint",_.instanceColor),i.instanceCount=_.count,(n=new t.LineSegments(i,new t.ShaderMaterial({transparent:!0,depthWrite:!1,vertexShader:"attribute mat4 aAt; attribute vec3 aTint; varying vec3 vTint; void main() { vTint = aTint; gl_Position = projectionMatrix * modelViewMatrix * aAt * vec4(position, 1.0); }",fragmentShader:"varying vec3 vTint; void main() { gl_FragColor = vec4(vTint, 0.6); }"}))).frustumCulled=!1,n));let ee=new t.Group;for(let e of[-.72,.72])R(p(.17,1.42,.17,0,.87,e),T,ee);R(p(.62,.15,1.95,0,1.63,0),G,ee),R(p(.5,.78,.44,.04,.55,-1),T,ee),R(p(.52,.26,.3,.04,.66,-1),G,ee),ee.position.set(2.85,0,.45),A.add(ee);let et=new t.Group;R(p(1.36,.07,.42,0,.33,0),G,et);let ea=new t.Mesh(F,S(u));for(let e of(ea.position.set(0,.62,0),et.add(ea),R(p(.38,.5,.44,.92,.53,0),T,et),R(p(.03,.18,.36,1.105,.63,0),G,et),[-.48,-.26,.9]))for(let a of[-.2,.2])R(new t.CylinderGeometry(.105,.105,.09,24).rotateX(Math.PI/2).translate(e,.265,a),G,et);et.position.set(.95,0,.45),A.add(et);let eo=new t.Group;R(new t.CylinderGeometry(.045,.055,1.75,18).translate(0,1,0),G,eo),R(new t.CylinderGeometry(.17,.2,.1,24).translate(0,.2,0),z,eo),R(p(.34,.78,.26,0,2.1,0),G,eo);let ei=(e,a)=>{let o=w(a,0);return R(new t.SphereGeometry(.115,28,20).scale(1,1,.55).translate(0,e,.13),o,eo),R(new t.CylinderGeometry(.14,.14,.16,28,1,!0,Math.PI/2,Math.PI).rotateX(Math.PI/2).translate(0,e,.19),G,eo),o},en=ei(2.29,l),er=ei(1.92,"#5fe0a8"),el=(c=g(128,128,e=>{let t=e.createRadialGradient(64,64,0,64,64,64);t.addColorStop(0,"rgba(255,255,255,0.7)"),t.addColorStop(.3,"rgba(255,255,255,0.18)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,128,128)}),(b=new t.Sprite(new t.SpriteMaterial({map:c,color:l,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending}))).scale.setScalar(1.5),b);el.position.set(0,2.29,.3),eo.add(el),eo.position.set(3.35,0,2.2),eo.rotation.y=.35,A.add(eo);let es=e.map((e,o)=>{let i=new t.Group;R(p(.96,.1,.26,0,.21,0),C,i);let n=new t.PlaneGeometry(.88,1.21,10,14),s=n.attributes.position;for(let e=0;e<s.count;e++)s.setZ(e,-.09*Math.pow((s.getY(e)+.6)/1.21,2)+.03*Math.cos(2.4*s.getX(e)));n.computeVertexNormals();let m=R(n,y(g(512,704,t=>{t.fillStyle="rgba(22, 17, 40, 0.9)",t.fillRect(0,0,512,704),t.strokeStyle=u,t.lineWidth=5,t.strokeRect(3,3,506,698),t.fillStyle=r,t.font=`600 ${e.length>13?66:74}px ${a}`;let i=e.split(" "),n=e.length>9?Math.ceil(i.length/2):i.length;t.fillText(i.slice(0,n).join(" "),44,108),t.fillText(i.slice(n).join(" "),44,184),t.fillStyle=d,t.fillRect(44,226,424,6);let l=(0,M.mulberry32)(o+2);for(let e=0;e<9;e++){let a=276+44*e,o=60+60*l();t.fillStyle="#57506f",t.fillRect(44,a,90+130*l(),13),t.fillStyle="#8d84b3",t.fillRect(468-o,a,o,13)}})),i);m.position.set(0,.85,0);let f=new t.Group,c=w(l);for(let[e,t,a,o]of[[.88,.022,0,1.45],[.022,1.2,-.43,.85],[.022,1.2,.43,.85]])R(p(e,t,.022,a,o,0),c,f);return i.add(f),i.scale.setScalar(1.28),i.position.set(-.6+1.32*o,0,2.4),i.rotation.y=.1-.03*o,A.add(i),{holder:i,sheet:m,wire:f}}),eu=es.map(()=>({y:.85,z:0})),ed=()=>{let e=x.signals.shipment,t="clear"===e;en.emissiveIntensity=t?.05:1,er.emissiveIntensity=t?1:.05,el.material.color.set(t?"#5fe0a8":l),el.position.y=t?1.92:2.29,el.material.opacity=1,es.forEach(({sheet:t,wire:a},o)=>{let i=2!==o||"missing"!==e;i&&!t.visible&&(t.position.y=2.6),t.visible=i,a.visible=!i||1===o&&("review"===e||"open"===e),eu[o].z=.5*(1===o&&"open"===e)})};return es[2].sheet.visible=!1,ed(),v(A),{group:A,grown:es.map(e=>e.holder),sync:ed,update:(e,a)=>{let o=1-Math.exp(-(7*a));es.forEach(({sheet:e},t)=>{e.position.y+=(eu[t].y-e.position.y)*o,e.position.z+=(eu[t].z-e.position.z)*o}),j.position.y=.012*Math.sin(.9*e),E.value=e;let i=e/8%2,n=i%1,r=t.MathUtils.smoothstep(n,.28,.72),l=i<1?r:1-r,s=t.MathUtils.smoothstep(n,.06,.3)*(1-t.MathUtils.smoothstep(n,.7,.94)),u=l<.5?1.83:.16+.25;J.set(-2.35+1.3*l,u+(2.35-u)*s,-.95),$.position.x=J.x-X.position.x,Q.position.y=J.y+.25+.05,Z.scale.y=Z.position.y-Q.position.y,_.setMatrixAt(N+4,V.compose(J,O.identity(),L)),_.instanceMatrix.needsUpdate=!0,et.position.x+=(("clear"===x.signals.shipment?2.62:.95)-et.position.x)*(1-Math.exp(-(1.3*a))),"clear"!==x.signals.shipment&&(el.material.opacity=.75+.25*Math.sin(2.4*e))},solved:()=>"clear"===x.signals.shipment,cheer:new t.Vector3(3.35,2,2.4)}}(c,Z)),em("track",function(e,t){let a=new C.Group,{paint:o,add:i}=h(a),m=o(f),c=o(f),b=o(d),M=o(s),A=o(u);i(p(8.8,.34,6,0,-.33,0),m),i(p(8.4,.2,5.6,0,-.08,0),c);let S=B(1.65,2.32);for(let e of(S.holes.push(B(1.65,1.02)),i(new C.ExtrudeGeometry(S,{depth:.05,bevelEnabled:!0,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:40}).rotateX(-Math.PI/2),b).position.y=.03,[1.07,1.47,1.88,2.27])){let t=new C.CatmullRomCurve3(Array.from({length:80},(t,a)=>P(a/80,1.65,e)),!0);i(new C.TubeGeometry(t,160,.012,5,!0).scale(1,.5,1),M).position.y=.105}i(p(.07,.01,1.2999999999999998-.1,-1.55,.108,1.67),M);let R=e.map((e,a)=>{let o=new C.Group;P(.02+.088*a,1.77,2.52,o.position),i(new C.CylinderGeometry(.035,.045,1,14).translate(0,.5,0),A,o),i(new C.CylinderGeometry(.12,.14,.07,20).translate(0,.07,0),M,o);let s=a=>g(256,256,o=>{o.fillStyle=a?l:"#17122b",o.fillRect(0,0,256,256),o.fillStyle=a?n:r,o.font=`600 ${e.length>2?92:112}px ${t}`,o.textAlign="center",o.textBaseline="middle",o.fillText(e,128,136)});i(new C.CylinderGeometry(.33,.33,.07,40).rotateX(Math.PI/2).translate(0,1.22,0),A,o);let u=i(new C.CircleGeometry(.29,40).translate(0,1.22,.042),y(s(!1)),o);return{post:o,material:u.material,on:s(!0),off:u.material.map,glow:0}}),T=new C.Group,G=[[0,0],[.5,0],[.56,.06],[.56,.86],[.46,1],[.46,1.1],[.5,1.12]].map(([e,t])=>new C.Vector2(e,t)),z=new C.MeshBasicMaterial({color:u,transparent:!0,opacity:.1,side:C.DoubleSide,depthWrite:!1});i(new C.LatheGeometry(G,48),z,T),i(new C.TorusGeometry(.48,.03,10,48).rotateX(Math.PI/2).translate(0,1.11,0),M,T),i(new C.CylinderGeometry(.72,.76,.1,40).translate(0,-.05,0),m,T);let E=w(l,.85),I=new C.CylinderGeometry(.2,.2,.05,32);[[-.16,.05,.12,.1],[.2,.06,.05,-.12],[-.02,.12,-.18,.16],[.05,.17,.1,-.08]].forEach(([e,t,a,o])=>{let n=i(I,E,T);n.position.set(e,t,a),n.rotation.set(o,0,o)});let U=i(I,E,T);T.position.set(0,.14,0),T.scale.setScalar(1.15),a.add(T);let k=new C.Group;i(new C.CapsuleGeometry(.12,.26,6,16).translate(0,.32,0),w(r,.9),k),i(new C.SphereGeometry(.115,24,18).translate(0,.72,0),w(r,.9),k),i(new C.TorusGeometry(.113,.022,8,24).rotateX(Math.PI/2-.15).translate(0,.76,0),w(l),k),a.add(k);let F=0,_=2.6,V=!1,O=new C.Vector3,W=()=>{R.forEach((e,t)=>{let a=x.signals.counted[t];e.material.map=e.material.emissiveMap=a?e.on:e.off,e.glow=a?1:.8}),V=!x.signals.pass};return a.userData.faceCamera=R.map(e=>e.post),R.forEach(e=>a.add(e.post)),W(),v(a,[U]),{group:a,grown:R.map(e=>e.post),sync:W,update:(e,t)=>{let o=1-Math.exp(-(5*t));for(let e of R)e.material.emissiveIntensity+=(e.glow-e.material.emissiveIntensity)*o;let i=x.signals.counted.filter(Boolean).length;P(F=x.signals.pass&&t<1?F+.055*t:F+(Math.round(F)+.02+.088*i-F)*(1-Math.exp(-(2*t))),1.65,1.67,k.position),P(F+.01,1.65,1.67,O),k.lookAt(a.localToWorld(O.setY(0))),k.position.y=.1+Math.abs(Math.sin(9*e))*(x.signals.pass?.07:.012),_+=((V?.24:2.2)-_)*(1-Math.exp(-t*(V?6:3))),U.position.set(-.05,_,.02),U.rotation.set(_>.4?2*e:.1,0,.06),U.visible=_<2.1},solved:()=>x.signals.pass,cheer:new C.Vector3(0,1.3,0)}}(S,Z)),em("clinic",function(e){let a=new t.Group,{paint:o,add:i}=h(a),c=o(f),M=o(u),A=o(s),S=o(d),R=o(f),T=o(m);i(p(8,.34,5,0,-.33,.3),c),i(p(7.6,.2,4.6,0,-.08,.3),R);for(let e=-3;e<=3;e++)i(p(.02,.012,4.5,.95*e,.02,.3),M);let G=new t.Group;i(p(5.4799999999999995,2.7600000000000002,.1,0,1.3,-.5),M,G);for(let e=0;e<=4;e++)i(p(.12,2.6,.55,-5.319999999999999/2+.06+e*(1.18+.12),1.3,-.24),M,G);for(let e=0;e<=2;e++)i(p(5.319999999999999,.12,.55,0,.06+e*(1.12+.12),-.24),M,G);i(p(5.619999999999999,.12,.72,0,2.65,-.22),S,G),G.position.set(-.25,.03,-.75),a.add(G);let z=b.SLOTS.map(({time:a,kind:o},s)=>{let u=1-Math.floor(s/4),d=-5.319999999999999/2+.12+s%4*(1.18+.12),m=.12+u*(1.12+.12),f=new t.Group;f.position.set(d,m,.03);let h=g(320,300,t=>{t.fillStyle="own"===o?l:"taken"===o?"#0d0b16":"#1b1533",t.fillRect(0,0,320,300),t.fillStyle="own"===o?n:"taken"===o?"#7d7792":r,t.font=`600 92px ${e}`,t.textAlign="center",t.fillText(a,160,180),"taken"===o&&t.fillRect(34,146,252,8)});i(p(1.15,1.09,.06,.59,.56,0),"taken"===o?S:"own"===o?c:A,f),i(new t.PlaneGeometry(1.06,1).translate(.59,.56,.034),y(h),f),i(new t.SphereGeometry(.045,16,12).translate(1.06,.56-.3,.07),S,f),"taken"===o&&i(p(1.2,.1,.05,.59,.2,.075),S,f);let v=w(l,0);return i(new t.PlaneGeometry(1.16,1.1).translate(d+.59,m+.56,-.44),v,G),G.add(f),{hinge:f,light:v,kind:o,shake:0}}),C=new t.Group;i(new t.CylinderGeometry(.42,.48,.12,40).translate(0,.08,0),S,C),i(new t.CylinderGeometry(.05,.05,.75,16).translate(0,.5,0),S,C),i(new t.CylinderGeometry(.2,.13,.5,32).translate(0,1.05,0),A,C),i(new t.TorusGeometry(.29,.045,12,48).rotateX(Math.PI/2).translate(0,1.36,0),w(l),C),i(new t.SphereGeometry(.31,40,30).scale(1,1.12,1).translate(0,1.6,0),S,C);let P=new t.LineSegments(new t.WireframeGeometry(new t.SphereGeometry(.317,22,16).scale(1,1.12,1).translate(0,1.6,0)),new t.LineBasicMaterial({color:s,transparent:!0,opacity:.55}));C.add(P),C.rotation.set(.05,0,-.12),C.position.set(2.75,.02,1.35),a.add(C);let B=[0,1,2].map(e=>{let o=new t.MeshBasicMaterial({color:l,transparent:!0,opacity:0,depthWrite:!1}),i=new t.Mesh(new t.TorusGeometry(.5,.012,8,64),o);return i.position.set(2.6,1.62,1.5),i.userData.offset=e/3,a.add(i),{wave:i,material:o}});for(let e of(i(p(2.1,.12,.5,-1.75,.5,1.55),c),i(p(2.1,.42,.09,-1.75,.82,1.32),c),[-2.6,-.9]))i(p(.1,.48,.42,e,.25,1.55),S);i(new t.CylinderGeometry(.22,.16,.34,28).translate(-3.3,.2,1.4),A);for(let e=0;e<9;e++){let a=i(new t.SphereGeometry(.1,12,10).scale(.5,3.2,.9).translate(0,.3,0),T);a.position.set(-3.3,.36,1.4),a.rotation.set(.6*Math.sin(2.4*e),e,.6*Math.cos(2.4*e))}let E=null,I=new t.Vector3,U=()=>{if(x.signals.slot!==E&&null!==x.signals.slot&&(z[x.signals.slot].shake=1),null!==(E=x.signals.slot))for(let e=z[E].hinge,t=I.set(.4,0,.3);e&&e!==a;e=e.parent)t.add(e.position)};return U(),v(a),{group:a,grown:z.map(e=>e.hinge),sync:U,update:(e,t)=>{let a=1-Math.exp(-(6*t));for(let{wave:o,material:i}of(z.forEach((e,o)=>{let i=x.signals.slot===o;e.shake=Math.max(0,e.shake-2.2*t);let n=i&&"free"===e.kind?-1.95:i&&"own"===e.kind?-.16:0;e.hinge.rotation.y+=(n-e.hinge.rotation.y)*a,e.hinge.position.z=.03+("free"===e.kind?0:Math.sin(32*e.shake)*e.shake*.05),e.light.emissiveIntensity+=((i&&"free"===e.kind?.9:0)-e.light.emissiveIntensity)*a}),B)){let a=(.7*e+o.userData.offset)%1;o.scale.setScalar(.7+1.5*a),i.opacity+=((x.signals.speaking?(1-a)*.8:0)-i.opacity)*(1-Math.exp(-(13*t))),o.visible=i.opacity>.01}},solved:()=>null!==x.signals.slot&&"free"===z[x.signals.slot].kind,cheer:I}}(Z))],ep=Object.fromEntries(E.map(e=>[e,{top:0,height:1}])),ec=1,eh=!1,ev=1,eg=1,ew=1,ey=60,eb=new t.Vector3,ex=window.matchMedia("(max-width: 767px), (max-aspect-ratio: 9/10)"),eM=()=>{let a=e.clientWidth||1,o=e.clientHeight||1;for(let e of(ec=window.innerHeight,eh=a/o<.9,ev=Math.min(window.devicePixelRatio||1,eh?2:1.75)*eg,Y.setPixelRatio(ev),Y.setSize(a,o,!1),i.querySelectorAll("[data-station]"))){let{bottom:t}=e.getBoundingClientRect(),{top:a}=(ex.matches&&e.querySelector("[data-stand]")||e).getBoundingClientRect();ep[e.dataset.station]={top:a+window.scrollY,height:t-a}}et.aspect=ea.aspect=a/o;let n=ex.matches;for(let e of(ea.position.set(6.8,7.4,13.2).multiplyScalar(n?eh?2.15:1.9:I(2.1/ea.aspect,1.12,1.5)),ea.lookAt(.1,.75,0),n?ea.setViewOffset(a,o,0,.285*o,a,o):ea.setViewOffset(a,o,-(.185*a),.025*o,a,o),[et,ea]))e.updateProjectionMatrix();ea.updateMatrixWorld(),eb.setFromMatrixColumn(ea.matrixWorld,1),ew=2*Math.tan(t.MathUtils.degToRad(13))*ea.position.length()*1.15;let r=Math.atan2(ea.position.x,ea.position.z);for(let e of ef)for(let t of e.group.userData.faceCamera??[])t.rotation.y=r;for(let e of(ei.uniforms.uWords.value=eh?.75:.3,eo.uniforms.uAspect.value=ei.uniforms.uAspect.value=a/o,en.uniforms.uSize.value=80*ev,ef))e.group.userData.dot&&(e.group.userData.dot.value=Math.max(1.6,.0027*o)*ev);for(let e of ef)e.landing.uniforms.uPixel.value=2*Math.tan(t.MathUtils.degToRad(13))/(o*ev);ei.uniforms.uPixel.value=2*Math.tan(t.MathUtils.degToRad(15))/(o*ev),ey=60*I(o/900,.7,1.2)*ev,eu.uniforms.uMost.value=44*ev,es.uniforms.uSize.value=Math.max(4,Math.min(a*(eh?1.35:1),1.1*o)*ev*.0072),el.uniforms.uSize.value=o*ev*.016,er.uniforms.uSize.value=Math.max(6,Math.min(.8*a,o)*ev*.0145)},eA=(e,t)=>{let{top:a,height:o}=ep[e];return I((a-t)/ec,0,1)-I((t+ec-a-Math.max(o,ec))/ec,0,1)},eS={x:9,y:9},eR=new t.Vector3(99,99,0),eT=new t.Vector3,eG=new t.Timer,ez=new t.Vector3(99,99,0),eC=new t.Vector3,eP=window.scrollY,eB=0,eE=-1,eI=0,eU=!1,ek=+!!T,eF=!1,e_=e=>{eG.update();let a=T?4:eG.getElapsed(),o=T?10:Math.min(eG.getDelta(),.1),n=e??window.scrollY;for(let t of(eP=e??eP+(n-eP)*(1-Math.exp(-(14*o))),eU=!1,ef)){if(t.shift=eA(t.name,n),t.group.visible=.999>Math.abs(t.shift),!t.group.visible){t.landing.mesh.visible=!1;continue}eU=!0,t.group.position.copy(eb).multiplyScalar(-t.shift*ew),eI+=((eS.x>2||T?0:.05*eS.x)-eI)*.05;let{top:e,height:i}=ep[t.name],r=Math.max(0,t.shift),l=I((n-e)/Math.max(1,i-ec),0,1);t.group.rotation.y=eI+(T?0:r*r*1.15+(ex.matches?0:(.5-l)*.3))+.3*Math.min(0,t.shift),t.group.scale.setScalar(t.scale*(T?1:1+.45*U(r,0,1)));let s=T?1:I((.62-t.shift)/.62,0,1);t.grown.forEach((e,a)=>e.scale.setScalar(t.size[a]*function(e,t,a){let o=Math.min(1,Math.max(0,(e-t/a*.45-.34)/.2));return 0===o?1e-4:1+2.2*Math.pow(o-1,3)+1.2*Math.pow(o-1,2)}(s,a,t.grown.length))),t.landing.uniforms.uArrive.value=s,t.landing.uniforms.uTime.value=a,t.landing.mesh.visible=s>0&&s<1,t.landing.mesh.position.copy(t.group.position),t.landing.mesh.scale.copy(t.group.scale),t.update?.(a,o)}el.uniforms.uAge.value+=o/2.6,el.mesh.visible=!T&&eU&&el.uniforms.uAge.value<1;let r=ep.hero.height?(eP-ep.hero.top)/ep.hero.height:0,l=1-eA("contact",eP),s=!eU&&(r<1.7||l>.02);if(eu.points.visible=s,s){let e=l>.02,t=eh?e?.3:.12:et.aspect*(e?.8:.72),i=e?(1-Math.min(l,1))*3.2:T?3.4*r:5*U(r,1.2,1.7),s=e||T?0:U(r,.03,1.35);et.position.set(s*t,i+s*s*(eh?.82:.68),6.6-7.6*s),e&&eE>=0&&!T&&(eE+=o,eB=Math.min(1.1,.36*eE),eE>11&&(eE=-1,eB=ek=0)),e&&x.signals.blown&&T&&(eB=1.1),eu.uniforms.uRelease.value=e?eB:T?0:U(r,.5,1.6),eu.uniforms.uTime.value=a;let u=3.54*Math.max(0,(ep.contact.top+ep.contact.height-ec-n)/ec),d=eh?e?.42:.62:e?1.02:1.08;eu.points.position.set(t,eh?e?-.7-u:.36:e?.02:.03,0),eu.points.rotation.set(.06,T?0:.03*a+.07*Math.sin(.4*a),0),eu.points.scale.setScalar(d),eu.uniforms.uSize.value=ey*Math.sqrt(d/1.08),et.updateMatrixWorld(),eT.set(eS.x,eS.y,.5).unproject(et).sub(et.position).normalize(),eT.multiplyScalar(-et.position.z/eT.z).add(et.position),eR.lerp(eT,.12),eu.uniforms.uPointer.value.copy(eR),eT.sub(eu.points.position).divideScalar(d),eC.copy(eT).sub(ez).divideScalar(Math.max(o,.008)).clampLength(0,14),!T&&ez.x<50&&eC.length()>2.5&&eu.stir(eT,eC.multiplyScalar(.2),0,.55),!T&&eF&&eu.stir(eT,eC.set(0,0,0),3.4,.95),ez.copy(eT),eF=!1,eu.settle(Math.min(o,.034)),ek=Math.min(1,ek+o/2.6),eu.uniforms.uGather.value=ek}if(eo.uniforms.uTime.value=ei.uniforms.uTime.value=en.uniforms.uTime.value=a,en.uniforms.uScroll.value=9e-4*eP,eo.uniforms.uGlow.value.set(eh?.5:.7,eh?.68:.55),es.uniforms.uAge.value+=o,es.mesh.visible=s&&l>.3&&es.uniforms.uAge.value<11,es.mesh.visible){let e=5*Math.tan(t.MathUtils.degToRad(15)),a=eh?e*et.aspect*.88:Math.min(e*et.aspect*.42,1.05*e);es.mesh.scale.setScalar(a),es.mesh.position.set(eh?0:e*et.aspect*.53,e*(eh?-.34:.3),-5).add(et.position),es.mesh.updateMatrixWorld(),es.mesh.worldToLocal(es.uniforms.uHead.value.copy(eu.points.position))}let u=(n-ep.wind.top)/Math.max(1,ep.wind.height-ec),d=T?0:U(u,-.42,.04)+U(u,.28,.42)+U(u,.58,.72)+U(u,.9,1.02);if(er.mesh.visible=d>0&&d<4&&!eU,er.mesh.visible){let e=6*Math.tan(t.MathUtils.degToRad(15));er.mesh.position.copy(et.position).add(eC.set(eh?0:e*et.aspect*.46,e*(eh?.36:-.36),-6)),er.mesh.scale.setScalar(eh?e*et.aspect*.8:Math.min(.56*e,e*et.aspect*.42)),er.uniforms.uForm.value=d,er.uniforms.uTime.value=a}let m=d>.5&&d<3.9?String(Math.round(d)):"";i.dataset.step!==m&&(i.dataset.step=m);let f=U(r,.9,1.6)*(1-U(u,1,1.2)),p=.5*Math.max(0,...ef.map(e=>e.shift>0&&e.shift<1?Math.sin(e.shift*Math.PI):0)),c=eB>.2&&l>.5?.5*Math.sin(I((eB-.2)/.9,0,1)*Math.PI):0;ei.uniforms.uAmount.value=T?0:Math.max(f*(d>0&&d<4?.14:1),p,c),ei.uniforms.uTravel.value=eP/ec*.4+(l>.5?eB:0),ei.mesh.visible=ei.uniforms.uAmount.value>.01;let h=eU?ea:et;Y.clear(),Y.render(Q,h),(eU||s)&&Y.render(J,h),(ei.mesh.visible||er.mesh.visible||es.mesh.visible||eU)&&Y.render(ee,h),T||void 0!==e||eL(eG.getDelta())},eV=0,eO=0,eW=0,eL=e=>{if(e>.1||(eV+=e,++eO<60))return;let t=eV/eO;eV=eO=0,t<.02||eg<.5||eW&&t>.93*eW||(eW=t,eg*=.8,eM())},eD=0,eK=()=>{eD||(eD=requestAnimationFrame(()=>{eD=0,e_()}))},ej=()=>Y.setAnimationLoop(T||document.hidden?null:()=>e_()),eH=e=>{"touch"!==e.pointerType&&(eS.x=e.clientX/window.innerWidth*2-1,eS.y=1-e.clientY/window.innerHeight*2)},eq=e=>{e.target.closest("a, button, input, label, dialog, summary")||(eS.x=e.clientX/window.innerWidth*2-1,eS.y=1-e.clientY/window.innerHeight*2,eF=!0)},eN=ef.map(()=>""),eX=x.signals.blown,eY=()=>{ef.forEach((e,t)=>{e.sync();let a=e.solved()?`${x.signals.slot}`:"";a&&a!==eN[t]&&.6>Math.abs(e.shift)&&(el.uniforms.uAge.value=0,e.group.localToWorld(el.mesh.position.copy(e.cheer))),eN[t]=a}),x.signals.blown>eX&&(eE=0,x.signals.words&&!T&&es.write(x.signals.words)),eX=x.signals.blown,T&&eK()},e$=e=>{e.preventDefault(),Y.setAnimationLoop(null),k()},eZ=new ResizeObserver(()=>{eM(),e_()});eZ.observe(e),eZ.observe(i),window.addEventListener("pointermove",eH,{passive:!0}),window.addEventListener("pointerdown",eq,{passive:!0}),window.addEventListener("journey:signal",eY),T&&window.addEventListener("scroll",eK,{passive:!0}),document.addEventListener("visibilitychange",ej),e.addEventListener("webglcontextlost",e$),eM(),eY();let eQ=!1,eJ=()=>{for(let e of[Q,J,ee])e.traverse(e=>{for(let t of(e.geometry?.dispose(),[e.material].flat()))t&&(t.map?.dispose(),t.dispose())});Y.dispose(),Y.forceContextLoss()},e0=(async()=>{for(let e of(await Promise.all([Q,J,ee].map(e=>Y.compileAsync(e,ea))),ef)){if(await new Promise(e=>setTimeout(e,0)),eQ)return;e_(ep[e.name].top)}eQ||(ek=T?1:.15,e_(window.scrollY),ej())})();return{ready:e0,info:()=>({...Y.info.render,quality:eg}),dispose(){eQ=!0,Y.setAnimationLoop(null),cancelAnimationFrame(eD),eZ.disconnect(),window.removeEventListener("pointermove",eH),window.removeEventListener("pointerdown",eq),window.removeEventListener("journey:signal",eY),window.removeEventListener("scroll",eK),document.removeEventListener("visibilitychange",ej),e.removeEventListener("webglcontextlost",e$),e0.catch(()=>{}).then(eJ)}}}],36975)}]);