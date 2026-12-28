/* BREATHE OUT · land.js
   The island: its shape, its ground, the sea, the grass, the flowers, and the map that remembers where the wind has been.
   The shape was worn by rain in a small simulation first; this file puts it on the screen. */
'use strict';

/* Six places. Each one made something for the wind, and each one calls the wind by its own name. */
BO.PLACES = [
  { id: 'nl', name: 'The Netherlands', word: 'Wind', lang: 'Dutch', thing: 'Windmills', line: 'You turn the mills that keep the sea out.', bit: 'tulip petals', at: [-152, 136], r: 66 },
  { id: 'sw', name: 'The Swahili coast', word: 'Upepo', lang: 'Swahili', thing: 'Dhow sails', line: 'You carried their boats across an ocean.', bit: 'bougainvillea', at: [-200, -58], r: 56 },
  { id: 'hi', name: 'The Himalaya', word: 'Lung', lang: 'Tibetan', thing: 'Prayer flags', line: 'The same word means breath. You carry the prayers.', bit: 'flag threads', at: [0, -206], r: 72 },
  { id: 'tr', name: 'Cappadocia', word: 'Rüzgâr', lang: 'Turkish', thing: 'Balloons', line: 'They can only go where you go.', bit: 'poplar leaves', at: [156, -138], r: 62 },
  { id: 'jp', name: 'Japan', word: 'Kaze', lang: 'Japanese', thing: 'Carp streamers', line: 'They swim when you come.', bit: 'cherry blossoms', at: [192, 62], r: 60 },
  { id: 'gt', name: 'Guatemala', word: 'Viento', lang: 'Spanish', thing: 'Giant kites', line: 'You take their letters to the people they miss.', bit: 'marigold petals', at: [0, 6], r: 46 }
];
BO.HOME = { at: [6, 204], y: 0 };
BO.W = 640;

{
  const W = BO.W, HALF = W / 2, { clamp, mix, step } = BO;
  BO.STRIPS = ['#d81e2c', '#f2a900', '#f08cb4', '#f4ead6', '#e85a1a', '#7a3a9c', '#d42a6a', '#f6d02c', '#a8182e', '#f5b8cc'];
  /* which row of tulips is here? -1 for none */
  BO.strip = (a, b) => { const m = Math.abs(b); if (Math.abs(a) > 50 || m < 3.4 || m > 23.9) return -1; const k = (m - 3.4) / 4.1, f = k - Math.floor(k); return f > .88 ? -1 : Math.floor(k) + (b > 0 ? 5 : 0); };

  BO.buildLand = async (scene, gl, { fine }) => {
    const U = BO.U, S = 'img/', [j, relief, paint, m1, m2, gc, gh] = await Promise.all([fetch('data/land.json').then(r => r.json()), ...['relief.jpg', 'island.webp', 'mask1.jpg', 'mask2.jpg', 'ground.jpg', 'groundh.jpg'].map(f => BO.image(S + f))]);
    const NH = j.n, s = atob(j.data), z = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) z[i] = s.charCodeAt(i); const D = fflate.unzlibSync(z), n2 = NH * NH, h = new Float32Array(n2);
    for (let y = 0; y < NH; y++) { let v = y ? Math.round(h[(y - 1) * NH] * 200) : 0; for (let x = 0; x < NH; x++) { const k = y * NH + x; v += (D[k] | (D[n2 + k] << 8)) << 16 >> 16; h[k] = v / 200; } }
    const NG = NH / 2, G = D.subarray(n2 * 2, n2 * 2 + NG * NG);

    /* the way round, and every place's own directions: a = onward, b = to the right (towards the lagoon) */
    const RN = 192, RP = j.way.map(p => new THREE.Vector3(p[0], 0, p[1])); BO.way = RP;
    BO.wayNear = (x, y) => { let b = 1e9, k = 0; for (let i = 0; i < RN; i++) { const d = (RP[i].x - x) ** 2 + (RP[i].z - y) ** 2; if (d < b) { b = d; k = i; } } return k; };
    for (const p of BO.PLACES) {
      const k = BO.wayNear(...p.at), q = RP[(k + 2) % RN], o = RP[(k + RN - 2) % RN], l = Math.hypot(q.x - o.x, q.z - o.z); p.k = k;
      p.T = p.id === 'gt' ? [-0.05, -1] : [(q.x - o.x) / l, (q.z - o.z) / l]; p.R = [-p.T[1], p.T[0]]; p.ry = Math.atan2(-p.T[0], -p.T[1]);
      p.xz = (a, b) => [p.at[0] + p.T[0] * a + p.R[0] * b, p.at[1] + p.T[1] * a + p.R[1] * b];
      p.ab = (x, y) => { const dx = x - p.at[0], dz = y - p.at[1]; return [dx * p.T[0] + dz * p.T[1], dx * p.R[0] + dz * p.R[1]]; };
    }
    BO.H = (x, y) => { const u = clamp(((x + HALF) / W) * NH - .5, 0, NH - 1.001), v = clamp(((y + HALF) / W) * NH - .5, 0, NH - 1.001), i = u | 0, q = v | 0, f = u - i, g = v - q, k = q * NH + i; return (h[k] * (1 - f) + h[k + 1] * f) * (1 - g) + (h[k + NH] * (1 - f) + h[k + NH + 1] * f) * g; };
    BO.grassAt = (x, y) => G[clamp(Math.floor(((y + HALF) / W) * NG), 0, NG - 1) * NG + clamp(Math.floor(((x + HALF) / W) * NG), 0, NG - 1)] / 255;
    BO.HOME.y = BO.H(...BO.HOME.at);

    const half = new Uint16Array(n2); for (let i = 0; i < n2; i++) half[i] = THREE.DataUtils.toHalfFloat(h[i]);
    const ht = new THREE.DataTexture(half, NH, NH, THREE.RedFormat, THREE.HalfFloatType); ht.magFilter = ht.minFilter = THREE.LinearFilter; ht.needsUpdate = true; U.uHgt.value = ht;
    const pic = (i, mip) => { const t = new THREE.Texture(i); t.flipY = false; t.magFilter = THREE.LinearFilter; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = !!mip; t.anisotropy = mip ? 8 : 1; t.needsUpdate = true; return t; };
    U.uGround.value = pic(paint, true); U.uNorm.value = pic(relief, true); U.uM1.value = pic(m1, true); U.uM2.value = pic(m2, true); [U.uTurf.value, U.uTurfN.value] = BO.stack(gl, [gc, gh], 3, 2, [1.0, 1.4, .55, 2.1, .4, 1.6], [.85, .92, .9, .88, .55, .95], 512);

    /* the ground itself, without the parts that are deep under the sea */
    const n = fine ? 400 : 224, P = new Float32Array((n + 1) * (n + 1) * 3), I = [];
    for (let q = 0, k = 0; q <= n; q++) for (let i = 0; i <= n; i++, k += 3) { const x = (i / n) * W - HALF, y = (q / n) * W - HALF; P[k] = x; P[k + 1] = BO.H(x, y); P[k + 2] = y; }
    for (let q = 0; q < n; q++) for (let i = 0; i < n; i++) { const a = q * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; if (Math.max(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1], P[d * 3 + 1]) < -1.6) continue; if ((i + q) & 1) I.push(a, c, b, b, c, d); else I.push(a, c, d, a, d, b); }
    BO.Y = (x, y) => { const u = clamp((x + HALF) / W, 0, .9999) * n, v = clamp((y + HALF) / W, 0, .9999) * n, i = u | 0, q = v | 0, f = u - i, g = v - q, k = (a, b) => P[((q + b) * (n + 1) + i + a) * 3 + 1], a = k(0, 0), b = k(1, 0), c = k(0, 1), d = k(1, 1); return (i + q) & 1 ? (f + g < 1 ? a + (b - a) * f + (c - a) * g : d + (c - d) * (1 - f) + (b - d) * (1 - g)) : (g > f ? a + (d - c) * f + (c - a) * g : a + (b - a) * f + (d - b) * g); };
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I); g.computeBoundingSphere();
    const land = new THREE.Mesh(g, BO.mat({
      vs: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
      fs: /* glsl */`varying vec3 vP; uniform highp sampler2DArray uTurf,uTurfN;
        vec4 T(float l, vec2 u){ vec4 a=texture(uTurf,vec3(u,l)); return vec4(pow(a.rgb*2.,vec3(2.2)),a.a); }
        void main(){
          vec2 uv=vP.xz/uW+.5; vec3 g=pow(texture(uGround,uv).rgb,vec3(2.2)), q=texture(uNorm,uv).xyz, a=texture(uM1,uv).rgb, b=texture(uM2,uv).rgb; vec3 n=vec3(q.x*2.-1.,0.,q.y*2.-1.); n.y=sqrt(max(1.-dot(n.xz,n.xz),.03)); n=normalize(n);
          float d=length(vP-cameraPosition); g=mix(g,vec3(.155,.095,.045),b.b*smoothstep(95.,30.,d)); float nr=smoothstep(140.,10.,d); vec2 p=vP.xz; vec4 w=wakeAt(p); float k=length(w.rg);
          /* two sizes of the same turf, so the eye never finds the repeat */
          vec4 t0=T(0.,p*.31), t1=T(0.,rot(1.1)*p*.083); vec4 turf=mix(t1,t0,.35+.45*nr); vec2 nn=(texture(uTurfN,vec3(p*.31,0.)).xy*2.-1.)*nr; float hgt=turf.a, rough=.9; vec3 c=g*turf.rgb;
          #define LAY(W,L,S,A) if(W>.02){ vec4 s=T(L,p*S); float m=smoothstep(-.12,.12,W+(s.a-hgt)*.55-.5+(W-.5)*.6); c=mix(c,g*s.rgb,m); hgt=mix(hgt,s.a,m); nn=mix(nn,(texture(uTurfN,vec3(p*S,L)).xy*2.-1.)*A,m); }
          { vec2 keep=p; if(n.y<.80+.06*(texture(uNoise,p*.4).a-.5)) p=vec2((p.x+p.y)*.75,vP.y*1.7); LAY(b.r,2.,.16,.9*nr) p=keep; } LAY(a.g,1.,.34,nr) LAY(b.b,5.,.42,nr)
          if(a.b>.03){ vec3 f=pow(abs(n),vec3(4.)); f/=f.x+f.y+f.z; vec4 s=T(3.,vP.zy*vec2(.055,.075))*f.x+T(3.,vP.xy*vec2(.055,.075))*f.z+T(3.,p*.06)*f.y, s2=T(3.,(f.x>f.z?vP.zy:vP.xy)*.21); float m=smoothstep(.25,.75,a.b+(s.a-.5)*.5); vec3 rc=g*mix(s.rgb,s.rgb*s2.rgb,.6*nr+.25); c=mix(c,rc,m); vec2 r2=(texture(uTurfN,vec3((f.x>f.z?vP.zy:vP.xy)*vec2(.055,.075),3.)).xy*2.-1.); n=normalize(n+vec3(f.x>f.z?0.:r2.x,-r2.y*.8,f.x>f.z?r2.x:0.)*.75*m); nn*=1.-m; }
          if(b.g>.03){ float m=smoothstep(.3,.7,b.g+(texture(uNoise,p*.12).a-.5)*.4); c=mix(c,g*T(4.,p*.2).rgb,m); nn=mix(nn,(texture(uTurfN,vec3(p*.2,4.)).xy*2.-1.),m); rough=mix(rough,.5,m); }
          n=normalize(n+vec3(nn.x,0.,nn.y)*.85); c*=mix(.80,1.2,texture(uNoise,p*.0085).r)*mix(.9,1.1,texture(uNoise,p*.05).b);
          /* flowers that opened where you passed, seen from far away */
          float fl=w.a*a.r*smoothstep(.60,.68,texture(uNoise,p*.9).a)*smoothstep(18.,44.,d); vec3 fc=mix(vec3(.95,.93,.86),mix(vec3(.85,.14,.08),vec3(.95,.72,.05),step(.5,texture(uNoise,p*.21).b)),step(.52,texture(uNoise,p*.33).g)); c=mix(c,fc,fl*.85);
          float wet=smoothstep(.55,.02,vP.y); c*=1.-.35*wet; rough=mix(rough,.25,wet);
          float sh=min(shadowAt(vP+n*.06),cloudShade(p)), nl=max(dot(n,uSun),0.); vec3 v=normalize(cameraPosition-vP), o=c*(skyOn(n)*q.z*mix(.75,1.,hgt)+uSunCol*nl*sh);
          vec3 h=normalize(uSun+v); o+=uSunCol*pow(max(dot(n,h),0.),mix(8.,60.,1.-rough))*(1.-rough)*.35*nl*sh; o+=c*uSunCol*a.r*k*.55*sh*smoothstep(.25,.75,texture(uNoise,p*.09-uAir*uTime*.5).b);
          gl_FragColor=vec4(tone(far(o,vP)),1.);
        }`
    }));
    land.matrixAutoUpdate = false; scene.add(land); BO.land = land;

    /* the sea: clear near the shore, deep further out, with rings of foam and marks where the wind touches it */
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(5200, 5200).rotateX(-Math.PI / 2), BO.mat({
      vs: 'varying vec3 vP; void main(){ vP=position+vec3(cameraPosition.x,0.,cameraPosition.z); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }',
      fs: /* glsl */`varying vec3 vP; uniform highp sampler2DArray uTurf;
        vec2 wv(vec2 p, float s, float a){ vec2 q=rot(a)*p*s; float e=.012; float h=texture(uNoise,q).g; return vec2(texture(uNoise,q+vec2(e,0.)).g-h,texture(uNoise,q+vec2(0.,e)).g-h)*rot(a); }
        void main(){
          vec2 uv=vP.xz/uW+.5; float inside=step(abs(uv.x-.5),.5)*step(abs(uv.y-.5),.5), dep=mix(9.,-hAt(vP.xz),inside); dep=max(dep,0.);
          vec3 v=vP-cameraPosition; float d=length(v); v/=d; float t=uTime; vec2 p=vP.xz; vec4 w=inside*wakeAt(p); float k=length(w.rg), calm=smoothstep(0.,5.,dep)*.75+.25;
          vec2 s=wv(p+vec2(1.1,.7)*t,.013,.3)*2.2+wv(p-vec2(.8,1.2)*t,.031,1.4)*1.9+wv(p+vec2(.5,-1.1)*t,.077,2.3)*1.5*(1.+k*2.)+wv(p-w.rg*t*.5+vec2(-.9,.4)*t,.19,.8)*1.1*(1.+k*4.); s*=calm/(1.+d*.004); vec3 n=normalize(vec3(-s.x*1.9,1.,-s.y*1.9));
          /* what is under the water, bent by it */
          vec2 r2=p+n.xz*min(dep,2.)*1.1; vec3 bed=pow(texture(uTurf,vec3(r2*.16,2.)).rgb*2.,vec3(2.2))*vec3(.62,.52,.34); float ca=texture(uNoise,r2*.10+vec2(.02,.03)*t).b*texture(uNoise,r2*.13-vec2(.03,.01)*t).b; bed*=1.+smoothstep(.27,.42,ca)*1.1*smoothstep(3.5,.3,dep);
          float path=dep*(1.+.6/max(-v.y,.12)); vec3 ab=exp(-path*vec3(.62,.17,.135)); vec3 deepc=mix(vec3(.012,.115,.150),vec3(.018,.200,.225),smoothstep(7.,1.5,dep)); float sh=min(shadowAt(vP),cloudShade(p)); vec3 li=uAmbSky*.55+uSunCol*(.42*sh+.10); vec3 c=(bed*ab+deepc*(1.-ab)*1.25)*li;
          float nv=max(dot(-v,n),.02), fr=.02+.98*pow(1.-nv,5.); vec3 rd=reflect(v,n); rd.y=abs(rd.y); vec3 sky=mix(uHor,uMid,smoothstep(-.01,.24,rd.y)); sky=mix(sky,uTop,smoothstep(.14,.85,rd.y)); sky=mix(sky,uGlow,pow(max(dot(rd,uSun),0.),7.)*.42*(1.-uNight*.75)); c=mix(c,sky,clamp(fr,0.,.72));
          float sp=pow(max(dot(rd,uSun),0.),mix(900.,240.,smoothstep(20.,300.,d))); c+=uSunCol*sp*3.2*sh;
          float br=texture(uNoise,p*.055+vec2(.012,-.01)*t).g, ring=sin(dep*4.2-t*.9+br*9.), foam=smoothstep(.55,.98,ring)*smoothstep(1.35,.08,dep)*smoothstep(.38,.62,texture(uNoise,p*.31+t*.02).b)+smoothstep(.16+.10*br,.02,dep); foam=max(foam,smoothstep(.25,.9,k)*smoothstep(.60,.76,texture(uNoise,p*.22-w.rg*t*.25).a+k*.08)*.7); c=mix(c,(uAmbSky*.7+uSunCol*.62*sh)*.95,clamp(foam,0.,1.)*inside*.9);
          gl_FragColor=vec4(tone(far(c,vP)),1.);
        }`
    }));
    sea.frustumCulled = false; sea.renderOrder = 4; scene.add(sea); BO.sea = sea;
  };

  /* ---------- the wake: a map of the island that remembers the wind ----------
     red and green = push, fading in two seconds. alpha = flowers that open where you passed, and stay. */
  BO.Wake = class {
    constructor(n) {
      const mk = () => new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false });
      this.a = mk(); this.b = mk(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene();
      this.u = { uOld: { value: null }, uA: { value: new THREE.Vector2() }, uB: { value: new THREE.Vector2() }, uV: { value: new THREE.Vector2() }, uR: { value: 7 }, uS: { value: 0 }, uDt: { value: 0 }, uE: { value: new THREE.Vector4(0, 0, 0, 0) } };
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
        fragmentShader: /* glsl */`varying vec2 vU; uniform sampler2D uOld; uniform vec2 uA,uB,uV; uniform vec4 uE; uniform float uR,uS,uDt;
          void main(){ vec4 o=texture2D(uOld,vU); vec2 p=(vU-.5)*${W.toFixed(1)}, ab=uB-uA; float h=clamp(dot(p-uA,ab)/max(dot(ab,ab),1e-4),0.,1.); vec2 q=p-uA-ab*h; float d=length(q), f=exp(-d*d/(uR*uR))*uS;
            vec2 v=uV+q/(d+.6)*.55; o.rg*=exp(-uDt/1.5); float l=length(o.rg), k=f*1.15; o.rg+=(v*k-o.rg)*(1.-exp(-uDt*11.))*step(l,k+.02)*smoothstep(0.,.12,f);
            /* a place waking up sends out one round wave */
            if(uE.w>0.){ vec2 r=p-uE.xy; float e=length(r), g=exp(-pow((e-uE.z)/6.,2.))*uE.w; o.rg+=(r/(e+.1)*g-o.rg)*step(l,g)*.35; }
            float b=smoothstep(.3,.75,f); o.b=mix(o.b,f,1.-exp(-uDt*4.)); o.a=max(o.a,b*.02); if(o.a>.004) o.a=min(1.,o.a+uDt*.75); gl_FragColor=o; }` }));
      m.frustumCulled = false; this.scene.add(m);
    }
    step(gl, dt) { this.u.uOld.value = this.a.texture; this.u.uDt.value = dt; gl.setRenderTarget(this.b); gl.render(this.scene, this.cam); gl.setRenderTarget(null); [this.a, this.b] = [this.b, this.a]; BO.U.uWake.value = this.a.texture; }
    clear(gl) { for (const t of [this.a, this.b]) { gl.setRenderTarget(t); gl.setClearColor(0, 0); gl.clear(); } gl.setRenderTarget(null); BO.U.uWake.value = this.a.texture; }
  };

  /* a carpet of small things that always lies around you. each one keeps its own spot in the world. */
  const scatter = (count, seed) => { const r = BO.rng(seed), A = new Float32Array(count * 4), n = Math.ceil(Math.sqrt(count)); for (let i = 0; i < count; i++) A.set([((i % n) + r()) / n, (Math.floor(i / n) + r()) / n, r(), r()], i * 4); return new THREE.InstancedBufferAttribute(A, 4); };
  const WRAP = 'vec2 p=aG.xy*uTile; p+=uTile*floor((uC-p)/uTile+.5); vec2 e=abs(p-uC)/uTile*2.; float fade=smoothstep(1.,.80,max(e.x,e.y));';

  /* ---------- grass: thin blades that grow in tufts, long here and short there, green, yellow and dry ---------- */
  BO.buildGrass = (scene, { near, wide }) => {
    const layer = (count, tile, tall, thick, S, seed) => {
      const g = new THREE.InstancedBufferGeometry(), P = [], I = [];
      for (let j = 0; j < S; j++) P.push(-1, j / S, 0, 1, j / S, 0); P.push(0, 1, 0);
      for (let j = 0; j < S - 1; j++) { const a = j * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } I.push(S * 2 - 2, S * 2 - 1, S * 2);
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.setAttribute('aG', scatter(count, seed)); g.instanceCount = count;
      const u = { uC: { value: new THREE.Vector2() }, uTile: { value: tile }, uTall: { value: tall }, uThick: { value: thick } };
      const m = new THREE.Mesh(g, BO.mat({
        side: THREE.DoubleSide, uniforms: u,
        vs: /* glsl */`attribute vec4 aG; uniform vec2 uC; uniform float uTile,uTall,uThick; varying vec3 vC,vP;
          void main(){ ${WRAP}
            vec2 tf=floor(p*1.35); vec2 tc=(tf+.5+.55*(vec2(hash(tf),hash(tf+7.3))-.5))/1.35; float lump=hash(tf+3.1); vec2 pp=mix(p,tc,.42*step(.35,lump)); vec2 out_=(p-tc)*1.5*step(.35,lump);     /* tufts */
            float keep0=texture(uM1,pp/uW+.5).r, keep=smoothstep(.30,.72,keep0+(aG.z-.5)*.45)*fade; if(keep<.03){ gl_Position=vec4(2.); return; }
            vec3 gc=pow(texture(uGround,pp/uW+.5).rgb,vec3(2.2)); vec4 w=wakeAt(pp); float y=hAt(pp), t=position.y, n=texture(uNoise,pp*.011).g, m=texture(uNoise,pp*.043+.3).b, br=texture(uNoise,pp*.02-uAir*uTime*.05).g;
            float dry=smoothstep(.62,.95,fract(aG.w*5.7)+(m-.5)*.8), tallp=smoothstep(.45,.70,n*.65+m*.35), hgt=uTall*(.34+.62*aG.z*aG.z)*mix(.62,1.75,tallp)*(.75+.5*lump)*keep;
            vec2 lean=vec2(cos(aG.w*40.),sin(aG.w*40.))*(.18+.34*fract(aG.w*9.1))+out_*.45+uAir*(.10+.34*(br-.4))+w.rg*(1.25+.32*sin(uTime*16.+aG.w*30.+p.x)); float L=length(lean); lean*=1.3/(1.+.55*L); L=length(lean); vec3 root=vec3(pp.x,y-.02,pp.y);
            vec3 to=normalize(cameraPosition-root); vec2 side=normalize(vec2(to.z,-to.x)*.75+vec2(cos(aG.w*40.),sin(aG.w*40.))*.75); float dist=length(cameraPosition-root), wd=uThick*(1.-pow(t,1.7)*.93)*(.55+.9*fract(aG.w*3.3))*(1.+dist*.011);
            float cv=t*t*(.55+.45*t); vec3 q=root+vec3(side.x,0.,side.y)*position.x*wd; q.xz+=lean*hgt*cv; q.y+=hgt*t*(1.-.30*L*L*t/(1.+.3*L*L));
            float sh=min(shadowAt(root+vec3(0.,.22,0.)),cloudShade(pp)); vec4 qn=texture(uNorm,pp/uW+.5); vec3 up=normalize(vec3(qn.x*2.-1.,1.,qn.y*2.-1.)); vec3 bn=normalize(vec3(-lean.x*.55+side.x*position.x*.5,1.,-lean.y*.55+side.y*position.x*.5)); vec3 nn=normalize(mix(up,bn,.5));
            vec3 c=gc*mix(vec3(.80,.95,.62),vec3(1.12,1.12,.80),fract(aG.w*7.7)); c=mix(c,vec3(.50,.40,.17)*(.55+.6*t),dry*.72); c*=mix(.42,1.28,smoothstep(0.,.9,t)); c=mix(c,c*vec3(1.25,1.12,.72),smoothstep(.55,1.,t)*.5);
            float ao=mix(.34,1.,smoothstep(0.,.75,t)), nl=max(dot(nn,uSun),0.); vec3 o=c*(skyOn(nn)*ao*qn.z+uSunCol*nl*sh*mix(.5,1.,t)); float back=pow(max(dot(-to,uSun),0.),2.5); o+=c*vec3(1.1,1.2,.5)*uSunCol*t*sh*back*.85; vec3 hf=normalize(uSun+to); o+=uSunCol*pow(max(dot(nn,hf),0.),26.)*.10*t*sh; o+=c*uSunCol*t*sh*min(length(w.rg),1.)*.55;
            vC=o; vP=q; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`,
        fs: 'varying vec3 vC,vP; void main(){ gl_FragColor=vec4(tone(far(vC,vP)),1.); }'
      }));
      m.frustumCulled = false; m.renderOrder = 1; scene.add(m); return { m, u, tile };
    };
    const L = [layer(near, 40, .62, .0125, 4, 5), layer(wide, 124, .74, .034, 2, 15)];
    BO.grass = { L, move(x, z, dx, dz) { for (const l of L) l.u.uC.value.set(x + dx * l.tile * .36, z + dz * l.tile * .36); } };
  };

  /* ---------- wild flowers: some are there already, in patches. the rest open where you pass, and stay ---------- */
  const FLOWER_VS = (head, body) => /* glsl */`attribute vec4 aN,aC,aE; ${head} varying vec3 vC,vP;
    vec3 petalLight(vec3 c, vec3 n, vec3 q, float sh){ vec3 v=normalize(q-cameraPosition); float nl=dot(n,uSun), f=max(nl,0.)*.8+max(-nl,0.)*.45+.12; return c*(skyOn(vec3(n.x*.4,.8,n.z*.4))*1.05+uSunCol*f*sh)+c*uSunCol*pow(max(dot(v,uSun),0.),3.)*.5*sh; }
    void main(){ ${body} gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`, FLOWER_FS = 'varying vec3 vC,vP; void main(){ gl_FragColor=vec4(tone(far(vC,vP)),1.); }', LIN = 'c=c*c*(c*.305306+.682171)+c*.012523;';
  BO.buildFlowers = (scene, count) => {
    const sets = [];
    for (let k = 0; k < 6; k++) {
      const src = BO.things3d[k < 5 ? 'wild' + k : 'seedgrass']; if (!src) continue; const g = new THREE.InstancedBufferGeometry(); for (const a of ['position', 'aN', 'aC', 'aE']) g.setAttribute(a, src.attributes[a]); g.setIndex(src.index); const n = Math.round(count * [.32, .16, .22, .14, .08, .07][k]); g.setAttribute('aG', scatter(n, 90 + k)); g.instanceCount = n;
      const u = { uC: { value: new THREE.Vector2() }, uTile: { value: 52 }, uK: { value: k } };
      const m = new THREE.Mesh(g, BO.mat({ side: THREE.DoubleSide, uniforms: u, vs: FLOWER_VS('attribute vec4 aG; uniform vec2 uC; uniform float uTile,uK;', /* glsl */`${WRAP}
        vec4 w=wakeAt(p); float ok=texture(uM1,p/uW+.5).r, patch_=texture(uNoise,p*.019+uK*.173).g*.7+texture(uNoise,p*.07+uK*.31).b*.3, wild=smoothstep(.54,.62,patch_-aG.z*.05)*step(fract(aG.w*13.),.55), open=smoothstep(aG.z*.55,aG.z*.55+.32,w.a); open*=1.+.35*sin(min(open,1.)*3.1416);
        float a=max(wild,uK<4.5?open:0.)*fade*smoothstep(.45,.6,ok); if(a<.03){ gl_Position=vec4(2.); return; }
        float s=a*(.95+.75*aG.w); vec3 q=position*s; mat2 R=rot(aG.w*50.); q.xz=R*q.xz; vec2 l=w.rg*.95*(1.+.25*sin(uTime*13.+aG.w*40.))+uAir*(.05+.07*sin(uTime*1.7+aG.w*30.)); float L=length(l); l/=1.+.6*L; q.xz+=l*q.y*q.y*1.6; q.y*=1.-.30*dot(l,l); q+=vec3(p.x,hAt(p)-.01,p.y);
        vec3 c=aC.rgb; ${LIN} c*=.86+.28*fract(aG.w*9.); vec3 n=normalize(vec3(R*aN.xz,aN.y).xzy); float sh=min(shadowAt(q),cloudShade(p)); vC=petalLight(c,n,q,sh)*mix(.55,1.,smoothstep(0.,.3,position.y)); vP=q;`), fs: FLOWER_FS }));
      m.frustumCulled = false; m.renderOrder = 2; scene.add(m); sets.push(u);
    }
    BO.flowers = { move(x, z, dx, dz) { for (const u of sets) u.uC.value.set(x + dx * 17, z + dz * 17); } };
  };

  /* ---------- tulips in the Netherlands: four kinds, planted by hand, never quite in line ---------- */
  BO.buildTulips = (scene, { rich }) => {
    const p = BO.PLACES[0], R = BO.rng(31), all = [], hue = BO.STRIPS.map(c => BO.rgb(c)), form = [0, 1, 0, 2, 1, 3, 0, 1, 3, 2];
    for (let b = -24; b < 24; b += rich ? .50 : .74) for (let a = -50; a < 50; a += rich ? .40 : .62) {
      const A = a + (R() - .5) * .38, B = b + (R() - .5) * .30, s = BO.strip(A, B); if (s < 0 || R() < .07) continue; const [x, z] = p.xz(A, B), stray = R() < .012, c = hue[stray ? (R() * 10) | 0 : s], v = .80 + .32 * R(), w = (R() - .5) * .14; all.push({ x, z, y: BO.H(x, z) - .02, s: .74 + .42 * R(), r: R(), f: form[s], c: [c[0] * v * (1 + w), c[1] * v, c[2] * v * (1 - w)] });
    }
    if (!BO.things3d.tulipfar) { const g = new THREE.BufferGeometry(), P = [], N = [], C = [], E = [], I = [], add = (v, c, e) => { const b = P.length / 3; for (const q of v) { P.push(...q); N.push(0, 127, 0, 0); C.push(...c(q[1]), 255); E.push(0, e, 14, 255); } for (let i = 2; i < v.length; i++) I.push(b, b + i - 1, b + i); }; add([[-.022, 0, 0], [.022, 0, 0], [0, .64, 0]], () => [110, 145, 72], 0); for (const [x, z] of [[1, .2], [-.2, 1]]) add([[-.05 * x, .60, -.05 * z], [.05 * x, .60, .05 * z], [.092 * x, .80, .092 * z], [-.092 * x, .80, -.092 * z]], y => y > .7 ? [235, 235, 235] : [190, 190, 175], 255); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aN', new THREE.BufferAttribute(new Int8Array(N), 4, true)); g.setAttribute('aC', new THREE.BufferAttribute(new Uint8Array(C), 4, true)); g.setAttribute('aE', new THREE.BufferAttribute(new Uint8Array(E), 4, true)); g.setIndex(I); BO.things3d.tulipfar = g; }
    const make = (name, cap) => { const src = BO.things3d[name], g = new THREE.InstancedBufferGeometry(); for (const a of ['position', 'aN', 'aC', 'aE']) g.setAttribute(a, src.attributes[a]); g.setIndex(src.index); const A = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4), C = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); A.setUsage(THREE.DynamicDrawUsage); C.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', A); g.setAttribute('iC', C); g.instanceCount = 0;
      const m = new THREE.Mesh(g, BO.mat({ side: THREE.DoubleSide, vs: FLOWER_VS('attribute vec4 iA,iC;', /* glsl */`vec4 w=wakeAt(iA.xz); vec3 q=position*iA.w; mat2 R=rot(iC.w*6.28); q.xz=R*q.xz; float y=q.y, ph=iC.w*30.; vec2 l=vec2(cos(ph),sin(ph))*.10+uAir*(.07+.06*sin(uTime*1.6+iA.x*.5+ph))+w.rg*(1.05+.35*sin(uTime*12.+ph)); float L=length(l); l/=1.+.5*L; L=length(l); q.xz+=l*y*y*1.1; q.y=y*(1.-.30*L*L); q+=iA.xyz;
          vec3 c=aC.rgb; ${LIN} float cup=aE.y; c=mix(c,c*iC.rgb*1.9,cup); vec3 n=normalize(vec3(R*aN.xz,aN.y).xzy); float sh=min(shadowAt(iA.xyz+vec3(0.,.35,0.)),cloudShade(iA.xz)); vC=petalLight(c,n,q,sh)*mix(.32,1.,smoothstep(0.,.55,y)); vP=q;`), fs: FLOWER_FS })); m.frustumCulled = false; m.visible = false; m.renderOrder = 2; scene.add(m); return { m, g, A, C, n: 0, cap }; };
    const hi = [0, 1, 2, 3].map(i => make('tulip' + i, rich ? 900 : 260)), lo = [make('tuliplow0', rich ? 5200 : 1500), make('tuliplow2', rich ? 1800 : 600)], dim = make('tulipfar', all.length), sets = [...hi, ...lo, dim]; let last = null;
    BO.tulips = { all, move(x, z) { const far = Math.hypot(x - p.at[0], z - p.at[1]); const on = far < 230; for (const q of sets) q.m.visible = on; if (!on || (last && Math.hypot(x - last[0], z - last[1]) < 2.2)) return; last = [x, z]; for (const q of sets) q.n = 0; const R1 = rich ? 12 : 7, R2 = rich ? 30 : 20;
      for (let i = 0; i < all.length; i++) { const t = all[i], d = Math.hypot(t.x - x, t.z - z); const deep = d > R2; if (deep && i % (d > 80 ? 4 : 2)) continue; let q = d < R1 ? hi[t.f] : null; if (!q || q.n >= q.cap) q = lo[t.f === 2 ? 1 : 0]; if (deep || q.n >= q.cap) q = dim; if (q.n >= q.cap) continue; const k = q.n++ * 4, A = q.A.array, C = q.C.array; A[k] = t.x; A[k + 1] = t.y; A[k + 2] = t.z; A[k + 3] = t.s * (deep ? (d > 80 ? 1.55 : 1.2) : 1); C[k] = t.c[0]; C[k + 1] = t.c[1]; C[k + 2] = t.c[2]; C[k + 3] = t.r; }
      for (const q of sets) { q.g.instanceCount = q.n; q.A.needsUpdate = q.C.needsUpdate = true; } } };
  };
}
