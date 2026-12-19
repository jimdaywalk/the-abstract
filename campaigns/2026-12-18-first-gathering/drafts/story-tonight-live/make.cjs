// LP1 TONIGHT. live Story (1080x1920, 12 s, 30 fps). The painting flows (WebGL domain-warped noise, seamless loop);
// on top, a structured sheet: the lineup types itself out line by line with a vermilion cursor. QR code per D-116.
// node make.cjs [still]   (still = one check frame only)
const { chromium } = require('playwright'); const fs = require('fs'); const { execFileSync } = require('child_process');
const O = __dirname + '/'; const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/';
const ART = fs.readFileSync(O + '../grid-drop-02/texture-1080.jpg').toString('base64');
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C' };
const W = 1080, H = 1920, FPS = 30, DUR = 12;
const LINES = [['23:00', 'ZÉRO'], ['00:00', 'REDOG & DAYWALK'], ['01:30', 'KAY'], ['02:30', 'TAKAOSUN']];
const html = `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><link rel=stylesheet href="${F}noto-sans-jp/700.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden;background:${C.char};color:${C.ivory}}
canvas{position:absolute;inset:0}.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP'}
.chip{display:inline-block;background:${C.ivory};color:${C.char};padding:6px 10px 4px;font:500 18px PM;letter-spacing:.16em}
.cell{position:absolute;border:3px solid ${C.ivory}}
#sheet{position:absolute;left:70px;top:540px;width:940px;height:1070px;background:rgba(21,21,21,.74)}
.ln{position:absolute;left:40px;display:flex;align-items:baseline;gap:30px;height:70px}
.ln .t{font:500 26px PM;letter-spacing:.12em;color:${C.ochre};width:110px}.ln .n{font:700 62px/1 SG;letter-spacing:-.025em;white-space:pre}
.cur{display:inline-block;width:30px;height:52px;background:${C.verm};margin-left:6px;vertical-align:-4px}
</style></head><body><canvas id=c width=${W} height=${H}></canvas>
<div class=a id=hd style="left:66px;top:250px"><div style="font:700 196px/0.84 SG;letter-spacing:-.05em">TONIGHT<span style="color:${C.verm}">.</span></div>
<div class=jp style="font-weight:500;font-size:34px;margin:18px 0 0 6px">今夜。</div></div>
<div id=sheet>
  <div class=cell id=c1 style="left:0;top:0;width:940px;height:110px"><div class=a style="left:28px;top:22px;font:700 30px/0.95 SG">THE<br>ABSTRACT<span style="color:${C.verm}">.</span></div>
    <div class=a style="right:28px;top:40px;font:700 50px/0.8 SG;letter-spacing:-.04em;color:${C.verm}">LP1</div></div>
  <div class=cell id=c2 style="left:0;top:107px;width:470px;height:150px"><span class="chip a" style="left:24px;top:22px">DATE</span>
    <div class=a style="left:24px;top:66px;font:700 52px/1 SG;letter-spacing:-.02em">FRI 18 DEC</div><div class="a jp" style="left:26px;top:120px;font-size:20px;font-weight:500">12月18日（金）</div></div>
  <div class=cell id=c3 style="left:467px;top:107px;width:473px;height:150px"><span class="chip a" style="left:24px;top:22px">VENUE</span>
    <div class=a style="left:24px;top:66px;font:700 52px/1 SG;letter-spacing:-.02em">S TOKYO</div></div>
  <div class=cell id=c4 style="left:0;top:254px;width:940px;height:96px"><span class="chip a" style="left:24px;top:32px">OPENING</span><div class="a lab" style="left:168px;top:34px;font-size:26px">23:00</div>
    <span class="chip a" style="left:490px;top:32px">CLOSING</span><div class="a lab" style="left:634px;top:34px;font-size:26px">LATE</div></div>
  <div class=cell id=c5 style="left:0;top:347px;width:940px;height:480px"><span class="chip a" style="left:24px;top:24px">LINEUP</span>
    ${LINES.map((_, i) => `<div class=ln style="top:${94 + i * 92}px"><span class=t id=t${i}></span><span class=n id=n${i}></span></div>`).join('')}</div>
  <div class=cell id=c6 style="left:0;top:824px;width:940px;height:246px"><span class="chip a" style="left:24px;top:26px">ENTRY</span>
    <div class=a style="left:24px;top:72px;font:700 52px/1 SG;letter-spacing:-.02em">¥1,000</div><div class="a lab" style="left:26px;top:136px">AT THE DOOR</div>
    <div class="a jp" style="left:26px;top:168px;font-size:20px;font-weight:500">当日¥1,000</div>
    <img class=a style="right:30px;top:30px;width:180px;height:180px" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg"></div>
</div>
<script>
const gl = document.getElementById('c').getContext('webgl2', { preserveDrawingBuffer: true });
const vs = '#version 300 es\\nin vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}';
const fsrc = \`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D tex;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int k=0;k<5;k++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  float T=6.2831853*t/${DUR}.;vec2 L=vec2(cos(T),sin(T))*.55;
  vec2 p=uv*vec2(1.6,2.8);
  vec2 q=vec2(fbm(p+L),fbm(p+vec2(5.2,1.3)-L));
  vec2 r=vec2(fbm(p+2.6*q+vec2(1.7,9.2)+L*.6),fbm(p+2.6*q+vec2(8.3,2.8)-L*.6));
  vec2 w=uv+.10*(r-.5)*2.;
  vec2 tc=vec2(.5+(w.x-.5)*.703,1.-w.y);
  vec3 c=texture(tex,tc).rgb;
  float sh=fbm(p*1.3+4.*r+L);c*=.62+.38*sh;
  c=mix(c,vec3(.082),.22+.25*smoothstep(.55,.0,uv.y));
  o=vec4(c,1);}\`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x;};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fsrc));gl.linkProgram(pr);gl.useProgram(pr);
const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
const lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
window.ready=new Promise(r=>{const im=new Image();im.onload=()=>{const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);r();};
  im.src='data:image/jpeg;base64,${ART}';});
const ut=gl.getUniformLocation(pr,'t');
const LINES=${JSON.stringify(LINES)};
const ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
window.frame=t=>{
  gl.uniform1f(ut,t);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  const hd=ease(t/.8);document.getElementById('hd').style.cssText+=';opacity:'+hd+';transform:translateY('+(1-hd)*40+'px)';
  ['c1','c2','c3','c4','c5','c6'].forEach((id,i)=>{const e=ease((t-.3-i*.12)/.5);const el=document.getElementById(id);el.style.opacity=e;el.style.transform='translateY('+(1-e)*24+'px)';});
  const sheet=ease((t-.2)/.6);document.getElementById('sheet').style.background='rgba(21,21,21,'+(.74*sheet)+')';
  let s=1.5;let curDone=false;
  LINES.forEach(([tm,nm],i)=>{const full=tm+'|'+nm;const per=.055;const k=Math.max(0,Math.min(full.length,Math.floor((t-s)/per)));
    const tt=document.getElementById('t'+i),nn=document.getElementById('n'+i);
    tt.textContent=tm.slice(0,Math.min(k,tm.length));const nk=Math.max(0,k-tm.length-1);nn.textContent=nm.slice(0,nk);
    const active=t>=s&&k<full.length; const last=i===LINES.length-1&&k>=full.length;
    if(active||(last&&Math.floor(t/.5)%2===0))nn.insertAdjacentHTML('beforeend','<span class=cur></span>');
    s+=full.length*per+.35;});
};
</script></body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', (e) => console.error('PAGE', e)); p.on('console', (m) => console.log('console', m.text()));
  fs.writeFileSync(O + 'tmp.html', html); await p.goto('file://' + O + 'tmp.html', { waitUntil: 'networkidle' });
  await p.evaluate(async () => { await document.fonts.ready; await window.ready; });
  if (process.argv[2] === 'still') { for (const t of [0.6, 3, 9]) { await p.evaluate((x) => window.frame(x), t); await p.screenshot({ path: `/tmp/claude-0/s/744980186435/scratchpad/live-${t}.jpg`, type: 'jpeg', quality: 85 }); } }
  else {
    const dir = '/tmp/claude-0/s/744980186435/scratchpad/live-frames/'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    for (let i = 0; i < FPS * DUR; i++) { await p.evaluate((x) => window.frame(x), i / FPS); await p.screenshot({ path: dir + String(i).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 93 }); }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', dir + '%04d.jpg', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '17', '-movflags', '+faststart', O + 'lp1-story-tonight-live-v1.mp4']);
    fs.rmSync(dir, { recursive: true, force: true });
  }
  fs.unlinkSync(O + 'tmp.html'); await b.close();
})();
