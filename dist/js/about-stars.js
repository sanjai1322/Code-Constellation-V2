/* Code Constellation — the glitter stars behind the team.
   One small WebGL program draws every star: thousands of tiny mirrors, each with its own tilt,
   so the glitter really moves when the light does. about.js loads this file when the team comes near.
   No WebGL: the still pictures in assets/team take over. */
(() => {
  const W = 1200; // the drawing is made on a sheet of 1200 x 1500, whatever the card size
  const TONES = {
    blue: ["#030716", "#0a1a66", "#1f4bff", "#5f93ff", "#eaf1ff"],
    violet: ["#070414", "#2a1470", "#6b3dff", "#a78bff", "#f3eeff"],
    silver: ["#04070f", "#22305f", "#8ba3e2", "#dce6ff", "#ffffff"],
  };
  // Where each star sits on its card: centre, size, turn, and the brightest spots of light.
  const STARS = {
    blue: { at: [0.53, 0.4, 0.98, -11], hot: [0.88, 0.13, 1, 0.09, 0.62, 0.8, 0.93, 0.8, 0.4] },
    violet: { at: [0.46, 0.41, 0.94, 8], hot: [0.13, 0.2, 1, 0.9, 0.66, 0.8, 0.22, 0.84, 0.4] },
    silver: { at: [0.55, 0.38, 0.97, -26], hot: [0.9, 0.3, 0.9, 0.12, 0.3, 0.8, 0.86, 0.86, 0.4] },
  };
  const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const FRAGMENT = `
precision highp float;
uniform vec2 uRes, uLight; uniform vec4 uAt; uniform vec3 uHot[3], uTone[5]; uniform float uFlake;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 h32(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+1.),f.x),f.y);}
float cloud(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.55;}return s/1.02;}
float star(vec2 p){ // distance to the star's outline, positive inside
  float t=radians(uAt.w),c=cos(t),s=sin(t);p-=uAt.xy;p=vec2(c*p.x+s*p.y,-(c*p.y-s*p.x));
  const vec2 k1=vec2(.809016994,-.587785252),k2=vec2(-.809016994,-.587785252);float r=uAt.z;
  p.x=abs(p.x);p-=2.*max(dot(k1,p),0.)*k1;p-=2.*max(dot(k2,p),0.)*k2;p.x=abs(p.x);p.y-=r;
  vec2 b=.47*vec2(.587785252,.809016994)-vec2(0,1);float h=clamp(dot(p,b)/dot(b,b),0.,r);
  return -length(p-b*h)*sign(p.y*b.x-p.x*b.y);}
vec3 ramp(float t){t=clamp(t,0.,1.);vec3 c=mix(uTone[0],uTone[1],clamp(t/.28,0.,1.));c=mix(c,uTone[2],clamp((t-.28)/.30,0.,1.));c=mix(c,uTone[3],clamp((t-.58)/.24,0.,1.));return mix(c,uTone[4],clamp((t-.82)/.18,0.,1.));}
vec3 flake(vec2 p,float s){vec2 j=vec2(vn(p/(s*.8)),vn(p/(s*.8)+41.7))-.5;return h32(floor(p/s+j*1.15)+.5);}
float soft(float v){return clamp(v/2.4+.5,0.,1.);}
void main(){
  float k=${W}./uRes.x;vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)*k,uv=p/vec2(${W}.,1500.);
  float d=star(p),band=.070*${W}.,mid=band*.5;
  vec2 n=vec2(star(p+vec2(1.6,0))-d,star(p+vec2(0,1.6))-d);n/=length(n)+1e-5;
  float frame=soft(d)*soft(band-d),core=soft(d-band);
  vec2 lamp=normalize(vec2(-.55,-.83)+uLight*vec2(.75,.5));
  float slope=.5+.5*dot(n,lamp)*(d<mid?1.:-1.);
  vec2 pool=vec2(uv.x-.5-uLight.x*.5,(uv.y-.4-uLight.y*.5)*1.25); // the lamp's own circle of light travels with it
  float halo=.58*exp(-pow((uv.x-.52)/.38,2.)-pow((uv.y-.33)/.31,2.))+.56*exp(-dot(pool,pool)/.075);
  float spots=0.;for(int i=0;i<3;i++){vec2 q=vec2(uv.x-uHot[i].x,(uv.y-uHot[i].y)*1.25);spots+=uHot[i].z*exp(-dot(q,q)/.016);}
  float neb=clamp((cloud(p/260.+3.)-.36)/.3,0.,1.);
  vec3 a=flake(p,uFlake*k),b=flake(p+313.,uFlake*.56*k);
  vec2 want=(uv-.5)*1.4+uLight*1.15;
  vec2 ta=(a.xy-.5)*3.5-want,tb=(b.xy-.5)*3.5-want*.8;
  float hit=exp(-dot(ta,ta)/.10),hit2=exp(-dot(tb,tb)/.12);
  float base=.12+.40*halo+.20*neb*(.4+halo)+.34*spots;
  float g=base*(.52+.68*a.z+.21*b.z)+(hit*.85+hit2*.40)*(.12+.66*halo+spots);
  vec3 field=ramp(g);
  float met=.20+.52*slope+.22*spots+.10*halo;met=met*(.62+.62*a.z)+(hit*.95+hit2*.45)*(.20+.75*slope+spots);
  float edge=exp(-pow((d-mid)/1.7,2.))*.55+exp(-pow((d-2.)/1.5,2.))*.5+exp(-pow((d-band+2.)/1.5,2.))*.4;
  vec3 metal=ramp(met)+edge*uTone[3]*(.35+.65*slope);
  vec3 night=uTone[0]*(.85+.5*vn(p/90.))+uTone[1]*(.10*neb+.16*exp(-max(-d,0.)/150.));
  vec2 cell=floor(p/3.4);float s=h12(cell+7.);night+=step(.9972,s)*pow(h12(cell+91.),3.)*1.1*uTone[4];
  vec3 c=night*(1.-clamp(frame+core,0.,1.))+metal*frame+field*core;
  c*=1.-.42*smoothstep(26.,0.,d-band)*core;                     // the frame stands a little above the field
  float glow=exp(-abs(d-mid)/34.)*.20*(.35+slope)+exp(-abs(d-mid)/120.)*.10;
  c=1.-(1.-clamp(c,0.,1.))*(1.-clamp(glow*mix(uTone[2],uTone[3],.5),0.,.9));
  vec2 v=vec2((uv.x-.5)/.72,(uv.y-.46)/.74);c*=1.-.42*clamp(dot(v,v)-.35,0.,1.);
  c+=(h12(gl_FragCoord.xy+uLight*91.)-.5)*.035;
  gl_FragColor=vec4(c,1.);
}`;

  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

  /* cards: [{ canvas, tone }]. Returns null when the browser cannot draw it. */
  window.TeamStars = (cards, { density = 1.5 } = {}) => {
    const sheet = document.createElement("canvas");
    const gl = sheet.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power", preserveDrawingBuffer: true });
    if (!gl) return null;
    const make = (type, code) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, code);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, "a");
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "a"), 2, gl.FLOAT, false, 0, 0);
    const at = (name) => gl.getUniformLocation(prog, name);
    const u = { res: at("uRes"), light: at("uLight"), at: at("uAt"), hot: at("uHot"), tone: at("uTone"), flake: at("uFlake") };

    // A point of light with four thin rays, drawn once and used for every sparkle.
    const spark = document.createElement("canvas");
    spark.width = spark.height = 256;
    const sc = spark.getContext("2d");
    const dot = sc.createRadialGradient(128, 128, 0, 128, 128, 128);
    [[0, 1], [0.035, 0.95], [0.09, 0.42], [0.22, 0.13], [0.5, 0.03], [1, 0]].forEach(([p, o]) => dot.addColorStop(p, `rgba(255,255,255,${o})`));
    sc.fillStyle = dot;
    sc.fillRect(0, 0, 256, 256);
    sc.globalCompositeOperation = "lighter";
    [[0, 1], [Math.PI / 2, 0.8]].forEach(([turn, o]) => {
      sc.save();
      sc.translate(128, 128);
      sc.rotate(turn);
      const ray = sc.createLinearGradient(-128, 0, 128, 0);
      ray.addColorStop(0, "rgba(255,255,255,0)");
      ray.addColorStop(0.5, `rgba(255,255,255,${0.5 * o})`);
      ray.addColorStop(1, "rgba(255,255,255,0)");
      sc.fillStyle = ray;
      sc.beginPath();
      sc.ellipse(0, 0, 128, 1.7, 0, 0, 7);
      sc.fill();
      sc.restore();
    });

    const list = cards.map(({ canvas, tone }) => {
      const t = TONES[tone];
      const s = STARS[tone];
      const [cx, cy, r, turn] = s.at;
      const tips = [];
      for (let i = 0; i < 10; i++) {
        const a = ((turn - 90 + i * 36) * Math.PI) / 180;
        const q = (r - 0.055) * (i % 2 ? 0.47 : 1);
        const x = cx + Math.cos(a) * q;
        const y = (cy * 1.25 + Math.sin(a) * q) / 1.25;
        if (x > -0.03 && x < 1.03 && y > -0.03 && y < 0.86) tips.push([x, y, i % 2 ? 0.17 : 0.22, i]);
      }
      for (let i = 0; i < 3; i++) tips.push([s.hot[i * 3], s.hot[i * 3 + 1], 0.16 + 0.22 * s.hot[i * 3 + 2], i + 20]);
      return { canvas, ctx: canvas.getContext("2d", { alpha: false }), t, s, tips, tones: new Float32Array(t.flatMap(rgb)) };
    });

    const size = () =>
      list.forEach((c) => {
        const w = Math.max(1, Math.round(c.canvas.clientWidth * density));
        const h = Math.max(1, Math.round(c.canvas.clientHeight * density));
        if (c.canvas.width !== w || c.canvas.height !== h) {
          c.canvas.width = w;
          c.canvas.height = h;
        }
      });
    size();

    return {
      size,
      /* light: where the lamp is, from -1 to 1 on both axes; time makes the sparkles breathe */
      draw(index, lx, ly, time = 0) {
        const c = list[index];
        const w = c.canvas.width;
        const h = c.canvas.height;
        if (w < 8) return;
        if (sheet.width !== w || sheet.height !== h) {
          sheet.width = w;
          sheet.height = h;
        }
        gl.viewport(0, 0, w, h);
        gl.uniform2f(u.res, w, h);
        gl.uniform2f(u.light, lx, ly);
        gl.uniform4f(u.at, c.s.at[0] * W, c.s.at[1] * W * 1.25, c.s.at[2] * W, c.s.at[3]);
        gl.uniform3fv(u.hot, c.s.hot);
        gl.uniform3fv(u.tone, c.tones);
        gl.uniform1f(u.flake, Math.max(2.6, w / 230));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const x = c.ctx;
        x.globalCompositeOperation = "source-over";
        x.globalAlpha = 1;
        x.drawImage(sheet, 0, 0);
        x.globalCompositeOperation = "screen";
        c.tips.forEach(([px, py, big, i]) => {
          const beat = 0.72 + 0.28 * Math.sin(time * 1.3 + i * 2.1) + 0.18 * Math.sin(time * 3.1 + i * 5.3);
          const s = big * w * (0.86 + 0.2 * beat);
          x.globalAlpha = Math.min(1, Math.max(0.2, beat));
          x.drawImage(spark, px * w - s / 2, py * h - s / 2, s, s);
        });
      },
    };
  };
})();
