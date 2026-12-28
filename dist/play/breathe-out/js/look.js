/* BREATHE OUT · look.js
   Light, colour, shadows and sky. One day passes while your breath goes round the island:
   every place that wakes moves the sun on. */
'use strict';
{
  const V3 = THREE.Vector3, col = h => new THREE.Color(h);

  /* everything that all the shaders share */
  const U = BO.U = {
    uTime: { value: 0 }, uSun: { value: new V3(0, 1, 0) }, uSunCol: { value: col('#fff') }, uAmbSky: { value: col('#fff') }, uAmbGnd: { value: col('#fff') },
    uTop: { value: col('#fff') }, uMid: { value: col('#fff') }, uHor: { value: col('#fff') }, uGlow: { value: col('#fff') }, uFogK: { value: 0.0017 }, uExp: { value: 1 }, uNight: { value: 0 },
    uShMap: { value: null }, uShMat: { value: new THREE.Matrix4() }, uShPx: { value: 1 / 1024 },
    uNoise: { value: null }, uHgt: { value: null }, uGround: { value: null }, uNorm: { value: null }, uWake: { value: null }, uM1: { value: null }, uM2: { value: null }, uTurf: { value: null }, uTurfN: { value: null }, uSurf: { value: null }, uBump: { value: null }, uSprig: { value: null }, uW: { value: 640 }, uAir: { value: new THREE.Vector2(0.5, -0.86) }
  };

  BO.GL = /* glsl */`
    uniform float uTime, uFogK, uNight, uShPx, uW, uExp;
    uniform vec3 uSun, uSunCol, uAmbSky, uAmbGnd, uTop, uMid, uHor, uGlow;
    uniform vec2 uAir;
    uniform sampler2D uNoise, uHgt, uGround, uNorm, uWake, uM1, uM2;
    uniform highp sampler2DShadow uShMap; uniform mat4 uShMat;
    vec4 wakeAt(vec2 p){ return texture(uWake, p/uW+.5); }
    float hAt(vec2 p){ return texture(uHgt, p/uW+.5).r; }
    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
    float shadowAt(vec3 p){
      vec3 s=(uShMat*vec4(p,1.)).xyz, e=abs(s-.5)*2.; float edge=max(e.x,max(e.y,e.z)); if(edge>=1.) return 1.;
      s.z-=.0011; float o=uShPx*.9;
      float v=(texture(uShMap,s+vec3(o,o*.4,0.))+texture(uShMap,s+vec3(-o*.4,o,0.))+texture(uShMap,s+vec3(-o,-o*.4,0.))+texture(uShMap,s+vec3(o*.4,-o,0.)))*.25;
      return mix(v,1.,smoothstep(.8,1.,edge));
    }
    /* slow shadows of clouds crossing the land */
    float cloudShade(vec2 p){ float n=texture(uNoise,p*.0021+vec2(.0045,.002)*uTime).r; return mix(.62,1.,smoothstep(.36,.6,n)); }
    /* light from the whole sky: blue from above, warm from the ground, brighter on the sun's side */
    vec3 skyOn(vec3 n){ vec3 c=mix(uAmbGnd,uAmbSky,smoothstep(-.9,.9,n.y)); return c+uGlow*.10*pow(max(dot(n,normalize(vec3(uSun.x,.25,uSun.z)))*.5+.5,0.),3.); }
    vec3 lit(vec3 base, vec3 n, float sh, float ao){ return base*(skyOn(n)*ao+uSunCol*max(dot(n,uSun)*.97+.03,0.)*sh); }
    vec3 far(vec3 c, vec3 p){
      vec3 v=p-cameraPosition; float d=length(v), f=1.-exp(-pow(d*uFogK,1.45)), s=max(dot(v/d,uSun),0.);
      return mix(c,mix(uHor,uGlow,pow(s,5.)*.55),f*.97);
    }
    /* keeps colours true and lets bright things roll off softly, like film */
    vec3 tone(vec3 c){
      c*=uExp; float x=min(c.r,min(c.g,c.b)), o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b));
      if(p>=.74){ const float d=.26; float q=1.-d*d/(p+d-.74); c*=q/p; float g=1.-1./(.14*(p-q)+1.); c=mix(c,vec3(q),g); }
      c=pow(max(c,0.),vec3(1./2.2)); return mix(c,c*c*(3.-2.*c),.16);
    }
  `;

  BO.mat = ({ vs, fs, uniforms = {}, ...rest }) => new THREE.ShaderMaterial({ uniforms: { ...U, ...uniforms }, vertexShader: BO.GL + vs, fragmentShader: BO.GL + fs, ...rest });

  /* ---------- shadows: the sun draws the island once from its own side ---------- */
  BO.casters = [];
  BO.cast = mesh => {
    const m = mesh.material;
    mesh.userData.dm = new THREE.ShaderMaterial({ uniforms: m.uniforms, vertexShader: '#define DEPTH\n' + m.vertexShader, fragmentShader: m.userData.cut || 'void main(){}', defines: m.defines, side: THREE.DoubleSide, colorWrite: false });
    mesh.layers.enable(1); BO.casters.push(mesh); return mesh;
  };
  BO.Shadow = class {
    constructor(size, half) {
      this.size = size; this.half = half;
      const d = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter;
      this.rt = new THREE.WebGLRenderTarget(size, size, { depthTexture: d, depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
      this.cam = new THREE.OrthographicCamera(-half, half, half, -half, 1, 520); this.cam.layers.set(1);
      this.bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
      U.uShMap.value = d; U.uShPx.value = 1 / size;
    }
    render(gl, scene, focus) {
      const c = this.cam, s = U.uSun.value, k = 2 * this.half / this.size;
      c.up.set(0, 1, 0); c.position.copy(s); c.lookAt(0, 0, 0); c.updateMatrixWorld();
      const r = new V3().setFromMatrixColumn(c.matrixWorld, 0), u = new V3().setFromMatrixColumn(c.matrixWorld, 1);
      const a = Math.round(focus.dot(r) / k) * k, b = Math.round(focus.dot(u) / k) * k, f = focus.dot(s);       // steps of one dot, so edges do not crawl
      c.position.set(0, 0, 0).addScaledVector(r, a).addScaledVector(u, b).addScaledVector(s, f + 260); c.updateMatrixWorld();
      U.uShMat.value.multiplyMatrices(this.bias, c.projectionMatrix).multiply(c.matrixWorldInverse);
      const keep = BO.casters.map(m => m.material), hold = U.uShMap.value; U.uShMap.value = null;
      BO.casters.forEach(m => { m.material = m.userData.dm; });
      gl.setRenderTarget(this.rt); gl.render(scene, c); gl.setRenderTarget(null);
      BO.casters.forEach((m, i) => { m.material = keep[i]; }); U.uShMap.value = hold;
    }
  };

  /* ---------- the day ---------- */
  const DAY = [
    /* first light  */ { top: '#3f7fd0', mid: '#93bfe6', hor: '#f6d3b0', glow: '#ffdca0', sun: '#ffc27e', k: 1.55, sky: '#8fb0e8', gnd: '#8d7a5c', a: .46, az: 58, el: 17, night: 0 },
    /* morning      */ { top: '#2f7bd2', mid: '#7db6ea', hor: '#dfe6df', glow: '#ffeec2', sun: '#ffe0b0', k: 1.7, sky: '#8db8f2', gnd: '#8a8256', a: .46, az: 86, el: 31, night: 0 },
    /* late morning */ { top: '#2472cf', mid: '#6cadec', hor: '#cfe2ec', glow: '#fff2d2', sun: '#ffecc9', k: 1.75, sky: '#8bbaf6', gnd: '#8b8658', a: .46, az: 118, el: 42, night: 0 },
    /* afternoon    */ { top: '#2672cc', mid: '#70aee8', hor: '#d6e2e2', glow: '#ffecc0', sun: '#ffe7bd', k: 1.75, sky: '#8db8f2', gnd: '#8f8456', a: .46, az: 172, el: 46, night: 0 },
    /* golden hour  */ { top: '#3a76c4', mid: '#93b4d8', hor: '#f3cf98', glow: '#ffd48a', sun: '#ffcb88', k: 1.7, sky: '#93aee6', gnd: '#947a52', a: .45, az: 226, el: 34, night: .03 },
    /* sunset       */ { top: '#3f55ac', mid: '#b98bb8', hor: '#f8a06c', glow: '#ffbd70', sun: '#ff9a56', k: 1.6, sky: '#8f86d2', gnd: '#8f6a58', a: .46, az: 262, el: 15, night: .28 },
    /* dusk         */ { top: '#161f52', mid: '#4a4288', hor: '#d98490', glow: '#ffae88', sun: '#9b95ff', k: .62, sky: '#5c62c6', gnd: '#6b4f7c', a: .5, az: 298, el: 24, night: 1 }
  ].map(d => { for (const k of ['top', 'mid', 'hor', 'glow', 'sun', 'sky', 'gnd']) d[k] = BO.rgb(d[k]); const g = d.sky[0] * .3 + d.sky[1] * .55 + d.sky[2] * .15; d.sky = BO.blend(d.sky, [g * 1.05, g, g * 1.02], .42 - .2 * d.night); d.a *= 1.45 - .3 * d.night; return d; });
  BO.light = t => {
    const i = Math.min(DAY.length - 2, Math.floor(t)), f = BO.step(0, 1, t - i), A = DAY[i], B = DAY[i + 1], m = k => BO.mix(A[k], B[k], f), c = (u, k, s = 1) => { const v = BO.blend(A[k], B[k], f); u.value.setRGB(v[0] * s, v[1] * s, v[2] * s, THREE.LinearSRGBColorSpace); };
    c(U.uTop, 'top'); c(U.uMid, 'mid'); c(U.uHor, 'hor'); c(U.uGlow, 'glow'); c(U.uSunCol, 'sun', m('k')); c(U.uAmbSky, 'sky', m('a')); c(U.uAmbGnd, 'gnd', m('a') * .85);
    const az = m('az') * Math.PI / 180, el = m('el') * Math.PI / 180;
    U.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); U.uNight.value = m('night');
  };

  /* ---------- surfaces: wood, brick, thatch, stone, cloth ... sixteen of them, stacked ---------- */
  const image = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('missing ' + u)); i.src = u; });
  BO.image = image;
  /* cuts a sheet of square tiles into a stack, and works out from the heights which way every speck faces */
  BO.stack = (gl, pics, cols, rows, amp, rough, size) => {
    const T = pics.map(i => { const t = new THREE.Texture(i); t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }), n = cols * rows;
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const u = { uC: { value: T[0] }, uH: { value: T[1] }, uT: { value: new THREE.Vector2() }, uG: { value: new THREE.Vector2(cols, rows) }, uMode: { value: 0 }, uAmp: { value: 1 }, uRough: { value: .8 } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `varying vec2 vU; uniform sampler2D uC,uH; uniform vec2 uT,uG; uniform float uMode,uAmp,uRough; float h(vec2 p){ return texture2D(uH,(uT+clamp(fract(p),.0012,.9988))/uG).r; }
        void main(){ if(uMode<.5){ gl_FragColor=vec4(texture2D(uC,(uT+clamp(vU,.0012,.9988))/uG).rgb,h(vU)); return; } float e=1./512.; vec2 d=vec2(h(vU-vec2(e,0.))-h(vU+vec2(e,0.)),h(vU-vec2(0.,e))-h(vU+vec2(0.,e)))*uAmp*6.; vec3 n=normalize(vec3(d,1.)); gl_FragColor=vec4(n.xy*.5+.5,clamp(uRough+(.5-h(vU))*.35,0.,1.),h(vU)); }` })); m.frustumCulled = false; sc.add(m);
    const out = [0, 1].map(mode => { const rt = new THREE.WebGLArrayRenderTarget(size, size, n); Object.assign(rt.texture, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 8, generateMipmaps: false }); u.uMode.value = mode; for (let i = 0; i < n; i++) { u.uT.value.set(i % cols, (i / cols) | 0); u.uAmp.value = amp[i]; u.uRough.value = rough[i]; gl.setRenderTarget(rt, i); gl.render(sc, cam); } gl.setRenderTarget(null); const c = gl.getContext(); c.bindTexture(c.TEXTURE_2D_ARRAY, gl.properties.get(rt.texture).__webglTexture); c.generateMipmap(c.TEXTURE_2D_ARRAY); c.bindTexture(c.TEXTURE_2D_ARRAY, null); gl.resetState(); return rt.texture; });
    T.forEach(t => t.dispose()); return out;
  };
  BO.loadSurfaces = async (gl, size = 512) => { [U.uSurf.value, U.uBump.value] = BO.stack(gl, await Promise.all([image('img/surfaces.jpg'), image('img/bumps.jpg')]), 4, 4, [.25, .8, .7, .9, 1.1, 1.3, 1.5, 1.6, 1.1, 1.5, .8, 1.5, 1.8, .7, .6, .2], [.75, .62, .72, .92, .9, .95, .8, .9, .95, .95, .85, .8, .92, .9, .55, .22], size); };
  

  /* how every modelled thing is drawn: real light on real surfaces */
  BO.REAL_VS = /* glsl */`
    attribute vec4 aN,aC,aE; attribute vec2 aU; varying vec3 vN,vP,vC; varying vec2 vU; varying vec3 vE; flat varying float vM;
    void main(){
      vec3 p=position, n=aN.xyz;
      #ifdef USE_INSTANCING
        mat4 M=modelMatrix*instanceMatrix;
      #else
        mat4 M=modelMatrix;
      #endif
      vec4 w=M*vec4(p,1.); n=normalize(mat3(M)*n);
      #ifdef SWAY
        vec2 a=M[3].xz; vec4 k=wakeAt(a+(w.xz-a)*.4); float q=aE.x*float(SWAY), ph=a.x*.7+a.y*.9; vec2 l=uAir*(.05+.05*sin(uTime*1.2+ph)+.02*sin(uTime*3.1+ph*2.+w.y))+k.rg*(.6+.28*sin(uTime*7.+w.y*1.7+ph)); w.xz+=l*q; w.y-=dot(l,l)*q*.25;
      #endif
      vC=aC.rgb*aC.rgb*(aC.rgb*.305306+.682171)+aC.rgb*.012523;
      #ifdef USE_INSTANCING_COLOR
        vC*=instanceColor;
      #endif
      vN=n; vP=w.xyz; vU=aU; vE=vec3(aE.x,aE.y,aE.w); vM=floor(aE.z*255.+.5); gl_Position=projectionMatrix*viewMatrix*w;
    }`;
  BO.REAL_FS = /* glsl */`
    uniform highp sampler2DArray uSurf,uBump; varying vec3 vN,vP,vC; varying vec2 vU; varying vec3 vE; flat varying float vM;
    void main(){
      vec2 u=vec2(vU.x,-vU.y); vec4 a=texture(uSurf,vec3(u,vM)), b=texture(uBump,vec3(u,vM)); vec3 v=normalize(cameraPosition-vP), n=normalize(vN);
      #ifdef TWO
        if(!gl_FrontFacing) n=-n;
      #endif
      vec3 dp1=dFdx(vP), dp2=dFdy(vP); vec2 d1=dFdx(vU), d2=dFdy(vU); vec3 q2=cross(dp2,n), q1=cross(n,dp1), T=q2*d1.x+q1*d2.x, Bt=q2*d1.y+q1*d2.y; float im=inversesqrt(max(max(dot(T,T),dot(Bt,Bt)),1e-12));
      vec2 nb=b.xy*2.-1.; vec3 N=normalize(n+(T*nb.x-Bt*nb.y)*im);
      vec3 base=vC*pow(a.rgb*2.,vec3(2.2)); float big=texture(uNoise,vec2(vP.x+vP.z,vP.y*.7+vP.x)*.045).g; base*=mix(.82,1.16,big);
      #ifndef CLEAN
        float up=vP.y-max(hAt(vP.xz),0.); base=mix(base,base*vec3(.62,.6,.45),smoothstep(.9,.0,up+(a.a-.5)*.5)*.75);
      #endif
      float ao=vE.z*mix(.72,1.,smoothstep(.1,.6,b.a)), sh=min(shadowAt(vP+n*.045),cloudShade(vP.xz)), r=max(b.z,.12); float nl=max(dot(N,uSun),0.);
      vec3 c=base*(skyOn(N)*ao+uSunCol*nl*sh);
      c+=base*(uAmbSky*.55+uAmbGnd*.25)*max(dot(N,v),0.)*mix(.55,1.,ao);
      #ifdef PETAL
        c+=base*(uSunCol*.34*sh+uAmbSky*.5)*smoothstep(.25,.75,base.r-base.b);
      #endif
      #ifdef THIN
        c+=base*uSunCol*(max(-dot(N,uSun),0.)*.55+pow(max(dot(-v,uSun),0.),3.)*.35)*sh*ao;
      #endif
      vec3 h=normalize(uSun+v); float nh=max(dot(N,h),0.), vh=max(dot(v,h),0.), nv=max(dot(N,v),.02), r4=r*r*r*r, dn=nh*nh*(r4-1.)+1., k=(r+1.)*(r+1.)/8.; float sp=r4/(3.1416*dn*dn)*(.04+.96*pow(1.-vh,5.))/(4.*(nl*(1.-k)+k)*(nv*(1.-k)+k)); c+=uSunCol*sp*nl*sh*3.1416*.5;
      vec3 rd=reflect(-v,N); float fr=(.04+.96*pow(1.-nv,5.)*(1.-r))*(1.-r*.75)*ao; c+=mix(uAmbGnd,mix(uHor,uMid,smoothstep(0.,.5,rd.y)),smoothstep(-.1,.15,rd.y))*fr*.9;
      if(vE.y>.01) c=mix(c*mix(1.,.35,vE.y),vec3(1.,.66,.3)*1.5,vE.y*uNight*.95);
      gl_FragColor=vec4(tone(far(c,vP)),1.);
    }`;
  BO.real = (o = {}) => BO.mat({ vs: BO.REAL_VS, fs: BO.REAL_FS, ...o });

  /* leaves and blossom: small pictures of real modelled sprigs, lit softly from the shape of the whole tree */
  BO.loadSprigs = async () => { const t = new THREE.Texture(await image('img/sprigs.webp')); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; U.uSprig.value = t; };
  BO.leaf = (sway = 1) => {
    const m = BO.mat({ side: THREE.DoubleSide, alphaToCoverage: true, defines: { SWAY: sway.toFixed(2) }, vs: BO.REAL_VS.replace('w.y-=dot(l,l)*q*.25;', 'w.y-=dot(l,l)*q*.25; float fl=sin(uTime*(2.+9.*min(length(k.rg),1.))+w.x*5.+w.y*7.+w.z*3.); w.xyz+=n*fl*(.012+.075*length(k.rg))*min(aE.x*3.,1.);'),
      fs: /* glsl */`uniform sampler2D uSprig; varying vec3 vN,vP,vC; varying vec2 vU; varying vec3 vE; flat varying float vM;
        void main(){ vec4 t=texture(uSprig,vU); float fr=smoothstep(35.,150.,length(vP-cameraPosition)), ta=t.a*(1.+fr*1.1), a=clamp((ta-.40)/max(fwidth(ta),.001)+.5,0.,1.); a=mix(a,step(.34,ta),fr); if(a<.05) discard; t.rgb=mix(t.rgb,t.rgb*.94,fr);
          vec3 base=pow(t.rgb,vec3(2.2))*vC, n=normalize(vN), v=normalize(cameraPosition-vP); base*=mix(.86,1.12,texture(uNoise,vP.xz*.06).g); float sh=min(mix(shadowAt(vP+n*.35),1.,.12),cloudShade(vP.xz)), nl=max(dot(n,uSun)*.60+.40,.16); vec3 sk=skyOn(n); sk=mix(sk,vec3(dot(sk,vec3(.30,.55,.15))),.55);
          vec3 c=base*(sk*mix(.35,1.,vE.z)*1.2+uSunCol*nl*sh*mix(.55,1.,vE.z)); c+=base*uSunCol*pow(max(dot(-v,uSun),0.),3.)*.6*sh*vE.z; gl_FragColor=vec4(tone(far(c,vP)),a); }` });
    m.userData.cut = 'uniform sampler2D uSprig; varying vec2 vU; void main(){ if(texture2D(uSprig,vU).a<.42) discard; }'; return m;
  };

  /* ---------- models made in Blender, unpacked ---------- */
  BO.things3d = {};
  BO.loadPack = async file => {
    const j = await (await fetch(file)).json(), s = atob(j.data), z = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) z[i] = s.charCodeAt(i); const D = fflate.unzlibSync(z);
    const i16 = (o, n, c) => { const r = new Int16Array(n * c); for (let k = 0; k < c; k++) { let v = 0; const lo = o + k * n, hi = o + n * c + k * n; for (let i = 0; i < n; i++) { v = (v + (D[lo + i] | (D[hi + i] << 8))) << 16 >> 16; r[i * c + k] = v; } } return r; };
    const b8 = (o, n, c, pad, T) => { const r = new T(n * pad); for (let k = 0; k < c; k++) { let v = 0; for (let i = 0; i < n; i++) { v = (v + D[o + k * n + i]) & 255; r[i * pad + k] = T === Int8Array ? v << 24 >> 24 : v; } } return r; };
    const i32 = (o, n) => { const r = new Uint32Array(n); let v = 0; for (let i = 0; i < n; i++) { v = (v + (D[o + i] | (D[o + n + i] << 8) | (D[o + 2 * n + i] << 16) | (D[o + 3 * n + i] << 24))) | 0; r[i] = v; } return r; };
    for (const [name, h] of Object.entries(j.things)) {
      const g = new THREE.BufferGeometry(), n = h.n, f = o => { const q = i16(o, n, 3), r = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) r[i] = (q[i] / 32767) * h.k + h.m[i % 3]; return r; }, u = i16(h.o[1], n, 2), U2 = new Float32Array(n * 2); for (let i = 0; i < n * 2; i++) U2[i] = u[i] * h.us;
      g.setAttribute('position', new THREE.BufferAttribute(f(h.o[0]), 3)); g.setAttribute('aU', new THREE.BufferAttribute(U2, 2)); g.setAttribute('aN', new THREE.BufferAttribute(b8(h.o[2], n, 3, 4, Int8Array), 4, true)); g.setAttribute('aC', new THREE.BufferAttribute(b8(h.o[3], n, 3, 4, Uint8Array), 4, true)); g.setAttribute('aE', new THREE.BufferAttribute(b8(h.o[4], n, 4, 4, Uint8Array), 4, true));
      (h.ox || []).forEach((o, i) => g.setAttribute('aM' + i, new THREE.BufferAttribute(f(o), 3))); const ix = i32(h.oi, h.i); g.setIndex(new THREE.BufferAttribute(n > 65535 ? ix : new Uint16Array(ix), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); g.userData = h; BO.things3d[name] = g;
    }
  };

  /* ---------- textures made while the page loads ---------- */
  BO.noiseTexture = () => {
    const n = 256, d = new Uint8Array(n * n * 4);
    for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k += 4) {
      d[k] = 255 * BO.clamp(.5 + .62 * BO.fbm(x / 64, y / 64, 4, 4)); d[k + 1] = 255 * BO.clamp(.5 + .62 * BO.fbm(x / 32 + 40, y / 32 + 90, 3, 8));
      d[k + 2] = 255 * BO.clamp(.5 + .62 * BO.fbm(x / 16 + 90, y / 16 + 16, 2, 16)); d[k + 3] = 255 * BO.clamp(.5 + .62 * BO.noise(x / 4 + 9, y / 4 + 50, 64));
    }
    const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  };
  BO.buildSky = scene => {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1900, 32, 20), BO.mat({
      side: THREE.BackSide, depthWrite: false,
      vs: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }',
      fs: /* glsl */`varying vec3 vD; uniform sampler2D uCa,uCb;
        void main(){
          vec3 d=normalize(vD); float y=d.y, s=max(dot(d,uSun),0.);
          vec3 c=mix(uHor,uMid,smoothstep(-.01,.24,y)); c=mix(c,uTop,smoothstep(.14,.85,y));
          c=mix(c,uGlow,pow(s,7.)*.42*(1.-uNight*.75)); c+=uGlow*pow(s,60.)*.3*(1.-uNight);
          float disc=smoothstep(.99925,.99955,s); c=mix(c,mix(vec3(1.25,1.18,1.),vec3(.98,.95,1.),uNight),disc);
          if(uNight>.01&&y>0.){ vec3 a=d*62.; vec3 i=floor(a); vec3 f=fract(a)-.5; float h=hash(i.xy+i.z*17.3); float w=.5+.5*sin(uTime*(1.+h*3.)+h*40.);
            c+=vec3(.9,.92,1.)*step(.955,h)*smoothstep(.16,.02,length(f+vec3(h-.97)*6.))*smoothstep(.05,.4,y)*uNight*(.35+.65*w); }
          #ifdef CLOUDS
            float el=degrees(asin(clamp(y,-1.,1.))), az=atan(d.x,-d.z)/6.28318+uTime*.00035; vec2 u=vec2(az,(52.-el)/53.5); if(u.y>0.){ vec2 dx=dFdx(u), dy=dFdy(u); dx.x-=floor(dx.x+.5); dy.x-=floor(dy.x+.5); u.y=min(u.y,.995); vec4 a=textureGrad(uCa,u,dx,dy); vec3 b=textureGrad(uCb,u,dx,dy).rgb;
              vec2 sn=normalize(uSun.xz+1e-4); float r=uTime*.00035*6.28318; sn=mat2(cos(r),sin(r),-sin(r),cos(r))*sn; vec4 w=pow(max(vec4(-sn.y,sn.x,sn.y,-sn.x),0.),vec4(1.5)); w/=dot(w,vec4(1.)); float li=dot(w,vec4(a.rgb,b.r)); float al=smoothstep(.02,.75,a.a)*smoothstep(-.4,2.2,el);
              vec3 cl=uSunCol*pow(li,1.15)*mix(1.02,.72,uNight)+uAmbSky*(.50+.85*b.g); cl+=uGlow*pow(s,8.)*(1.-a.a*.55)*.9*(1.-uNight*.6); cl=mix(cl,mix(uHor,uGlow,pow(s,5.)*.55),clamp(b.b*b.b*1.25+smoothstep(7.,0.,el)*.38,0.,.92)); c=mix(c,cl,al*.97); }
          #endif
          gl_FragColor=vec4(tone(c),1.);
        }`
    }));
    dome.frustumCulled = false; dome.renderOrder = 5; scene.add(dome); BO.dome = dome;

  };
  /* thick clouds, drawn beforehand with light from four sides: the page mixes the four as the sun goes round */
  BO.loadClouds = async () => {
    const [A, B] = await Promise.all([image('img/clouds.webp'), image('img/clouds2.webp')]), t = i => { const q = new THREE.Texture(i); q.flipY = false; q.wrapS = THREE.RepeatWrapping; q.magFilter = THREE.LinearFilter; q.minFilter = THREE.LinearMipmapLinearFilter; q.anisotropy = 4; q.needsUpdate = true; return q; };
    const m = BO.dome.material; m.uniforms.uCa = { value: t(A) }; m.uniforms.uCb = { value: t(B) }; m.defines = { CLOUDS: 1 }; m.needsUpdate = true;
  };
}
