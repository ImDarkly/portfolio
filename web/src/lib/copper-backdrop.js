export function mountCopperBackdrop(c) {

const gl = c.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false });
if (!gl) return;
const listeners = new AbortController();
const { signal } = listeners;
const vs='attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}';
const fs=`
precision mediump float;
uniform vec2 res;
uniform float time, power, tilt, copperTilt, lightMode;
uniform float rayLevel[7];
float sq(float z){return z*z;}
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
void main(){
 vec2 uv=gl_FragCoord.xy/res;
 vec2 p=(gl_FragCoord.xy-.5*res)/min(res.x,res.y);
 float grain=hash(gl_FragCoord.xy);
 float n=grain-.5;
 float cool=exp(-dot((p-vec2(-.52,.23))*vec2(.9,1.35),(p-vec2(-.52,.23))*vec2(.9,1.35))*2.1);
 float warm=exp(-dot((p-vec2(.49,-.29))*vec2(1.05,1.4),(p-vec2(.49,-.29))*vec2(1.05,1.4))*2.6);
 vec3 color=vec3(.039,.042,.053)+cool*vec3(.075,.070,.103)+warm*vec3(.104,.074,.057);
 float sweep=p.x*.6+p.y*.8+.36;
 float shade=exp(-sq(sweep*2.7))*.045;
 color+=shade*vec3(.65,.76,1.);
 vec2 d=p-vec2(.53,.05);
 float c=cos(tilt),si=sin(tilt);
 d=mat2(c,-si,si,c)*d;
 float along=dot(d,vec2(.67,.74)), cross=dot(d,vec2(.74,-.67));
 float edge=cross+.22*along*along+.026*sin(along*6.6+time*.6)+.013*sin(along*15.0-time*.55);
 float lengthMask=exp(-sq(along*2.5));
 float silver=exp(-sq(edge*17.))*lengthMask;
 float core=exp(-sq((edge+.014)*42.))*lengthMask;
 float bloom=exp(-sq(edge*5.6))*exp(-sq(along*2.15));
 float brushed=.89+.11*sin(along*195.+edge*39.+n*1.5);
 float highlight=power*(.35*silver+.31*core+.12*bloom)*brushed;

 float center=1.-exp(-dot(p*vec2(1.25,1.8),p*vec2(1.25,1.8))*3.);
 color*=mix(.54,1.,center);
 color+=highlight*vec3(.81,.88,1.)*mix(.30,1.,center);
 vec2 corner=vec2(uv.x,1.-uv.y);
 float envelope=exp(-dot(corner*vec2(2.35,2.52),corner*vec2(2.35,2.52))*2.2);
 // A fan of soft beams, with spatial grain instead of temporal flicker.
 vec2 rayCoord=(corner-vec2(-.045,-.080))*vec2(res.x/res.y,1.);
 float rayAngle=atan(rayCoord.y,rayCoord.x);
 float travel=length(rayCoord);
 float drift=copperTilt;
 float ray0=exp(-sq((rayAngle-0.100-drift)/0.034))*0.43*rayLevel[0];
 float ray1=exp(-sq((rayAngle-0.250-drift)/0.042))*0.76*rayLevel[1];
 float ray2=exp(-sq((rayAngle-0.400-drift)/0.056))*0.50*rayLevel[2];
 float ray3=exp(-sq((rayAngle-0.550-drift)/0.037))*0.80*rayLevel[3];
 float ray4=exp(-sq((rayAngle-0.700-drift)/0.028))*0.63*rayLevel[4];
 float ray5=exp(-sq((rayAngle-0.860-drift)/0.046))*0.71*rayLevel[5];
 float ray6=exp(-sq((rayAngle-1.050-drift)/0.070))*0.53*rayLevel[6];
 float beams=ray0+ray1+ray2+ray3+ray4+ray5+ray6;
 float falloff=exp(-travel*2.08)*(1.-smoothstep(.42,.93,travel));
 float hot=ray0*max(0.,1.-.53/max(.53,rayLevel[0]))+ray1*max(0.,1.-.53/max(.53,rayLevel[1]))+ray2*max(0.,1.-.53/max(.53,rayLevel[2]))+ray3*max(0.,1.-.53/max(.53,rayLevel[3]))+ray4*max(0.,1.-.53/max(.53,rayLevel[4]))+ray5*max(0.,1.-.53/max(.53,rayLevel[5]))+ray6*max(0.,1.-.53/max(.53,rayLevel[6]));
 float dust=hash(floor(gl_FragCoord.xy*.62)+vec2(17.,41.));
 float specks=smoothstep(.88,.99,dust);
 float textured=beams*falloff*(.75+n*.94+specks*.29)*mix(.52,1.,center);
 float sourceGlow=exp(-sq(travel*3.1))*.88;
 color+=vec3(.39,.178,.073)*textured+vec3(.12,.102,.056)*hot*falloff*(.75+n*.94+specks*.29)*mix(.52,1.,center)+vec3(.157,.069,.029)*sourceGlow;
 float vignette=1.-.33*smoothstep(.35,.8,length((uv-.5)*vec2(1.1,1.0)));
 if(lightMode>.5){
   // Neutral woven linen; only the shaded sides of its folds are cool.
   float vignetteL=smoothstep(.22,.80,length((uv-.5)*vec2(.94,1.10)));
   vec3 cloth=mix(vec3(.977,.970,.951),vec3(.937,.932,.918),vignetteL*.58);
   float fabricWave=.017*sin(along*6.2-time*1.10)+.007*sin(along*13.+time*.74);
   float crease=cross+.22*along*along+fabricWave+.024*sin(along*8.6);
   float drape=exp(-sq(along*1.65));
   float width=.108+.031*sin(along*4.4+.9);
   float lip=exp(-sq((crease+.059)/width))*drape;
   float valley=exp(-sq((crease-.053)/(width*.80)))*drape;
   float nearby=crease-.156+.089*smoothstep(-.4,.4,along);
   float pinch=exp(-sq((nearby+.019)/.056))*exp(-sq((along+.21)*2.65));
   float trough=exp(-sq((nearby-.037)/.062))*exp(-sq((along+.24)*2.8));
   float relief=mix(.50,1.,center);
   cloth=mix(cloth,vec3(.998,.994,.981),(lip*.66+pinch*.20)*relief);
   cloth=mix(cloth,vec3(.690,.750,.820),(valley*.34+trough*.22)*relief);
   float fan=(1.-exp(-textured*10.))*.77;
   // Same timing and angles as the copper fan; warm ivory, not painted yellow.
   cloth-=clamp(beams*falloff*1.9,0.,.60)*vec3(.007,.017,.041);
   cloth=mix(cloth,vec3(1.,.972,.852),fan);
   cloth=mix(cloth,vec3(1.,.982,.915),sourceGlow*.26);
   float weave=(hash(floor(gl_FragCoord.xy*vec2(.57,1.)))+hash(floor(gl_FragCoord.xy*vec2(1.,.52)))-1.)*.012;
   gl_FragColor=vec4(cloth+n*.019+weave,1.);
 }else{
   gl_FragColor=vec4(color*vignette+n*.055,1.);
 }
}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
try{
const p=gl.createProgram();const vertex=shader(gl.VERTEX_SHADER,vs),fragment=shader(gl.FRAGMENT_SHADER,fs);gl.attachShader(p,vertex);gl.attachShader(p,fragment);gl.deleteShader(vertex);gl.deleteShader(fragment);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
const names=Object.fromEntries(['res','time','power','tilt','copperTilt','lightMode','rayLevel[0]'].map(n=>[n,gl.getUniformLocation(p,n)]));
const motion=matchMedia('(prefers-reduced-motion: reduce)'), start=performance.now();let tx=0,ty=0,x=0,y=0,cx=0,cy=0,softX=0,softY=0,frame=0,last=0;
function resize(){const s=Math.min(devicePixelRatio||1,1.15,1150/Math.max(innerWidth,innerHeight));c.width=Math.max(1,Math.round(innerWidth*s));c.height=Math.max(1,Math.round(innerHeight*s));gl.viewport(0,0,c.width,c.height);gl.uniform2f(names.res,c.width,c.height);draw(performance.now(),true);}

const baseline=new Float32Array(7).fill(.53), levels=baseline.slice();
const pulses=[{ray:1,at:-780,life:2480,amount:.68}];
let nextPulse=350,lastRay=1;
function twinkle(ms){
 if(ms>=nextPulse){
   const pick=Math.floor(Math.random()*6);
   const ray=pick>=lastRay?pick+1:pick;
   const at=ms-nextPulse>2200?ms-550:ms;
   pulses.push({ray,at,life:2180+Math.random()*490,amount:.60+Math.random()*.20});
   lastRay=ray;nextPulse=ms+780+Math.random()*350;
 }
 levels.set(baseline);
 for(let i=pulses.length-1;i>=0;i--){
   const e=pulses[i],u=(ms-e.at)/e.life;
   if(u>=1){pulses.splice(i,1);continue;}
   if(u<0)continue;
   const glow=Math.pow(Math.sin(Math.PI*u),1.45)*e.amount;
   levels[e.ray]=Math.max(levels[e.ray],baseline[e.ray]+glow);
 }
}
let lastPointerMove=-Infinity;
function draw(t,force=false){if(!force&&t-last<31)return;const step=last?Math.min(64,Math.max(1,t-last)):32;last=t;
const settle=Math.min(1,Math.max(0,(t-lastPointerMove-55)/145));
const fast=1-Math.exp(-step/(215+100*settle)), buffer=1-Math.exp(-step/170), drift=1-Math.exp(-step/290);
x+=(tx-x)*fast;y+=(ty-y)*fast;softX+=(tx-softX)*buffer;softY+=(ty-softY)*buffer;
cx+=(softX-cx)*drift;cy+=(softY-cy)*drift;
gl.uniform1f(names.tilt,motion.matches?0:cx*.065+cy*.048);
gl.uniform1f(names.copperTilt,motion.matches?0:-x*.24-y*.17);gl.uniform1f(names.power,motion.matches ? .50 : Math.min(.66,Math.max(.49,.58-cx*.042+cy*.038)));gl.uniform1f(names.time,motion.matches?0:(t-start)/1000);if(!motion.matches)twinkle((t-start)*.68);gl.uniform1fv(names['rayLevel[0]'],motion.matches?baseline:levels);gl.uniform1f(names.lightMode,document.documentElement.classList.contains('dark')?0:1);gl.drawArrays(gl.TRIANGLES,0,3);}
function loop(t){frame=0;draw(t);if(!document.hidden&&!motion.matches)frame=requestAnimationFrame(loop);}
function update(){if(frame)cancelAnimationFrame(frame);frame=0;if(!document.hidden&&!motion.matches)frame=requestAnimationFrame(loop);else draw(performance.now(),true);}
addEventListener('pointermove',e=>{lastPointerMove=performance.now();tx=e.clientX/innerWidth-.5;ty=.5-e.clientY/innerHeight;},{passive:true,signal});
document.documentElement.addEventListener('pointerleave',()=>{tx=0;ty=0;},{signal});addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'){tx=0;ty=0;}},{signal});addEventListener('pointercancel',()=>{tx=0;ty=0;},{signal});
addEventListener('resize',resize,{passive:true,signal});document.addEventListener('visibilitychange',update,{signal});motion.addEventListener('change',update,{signal});const themeObserver=new MutationObserver(()=>{ if(motion.matches) draw(performance.now(),true); });
themeObserver.observe(document.documentElement,{attributeFilter:['class']});
resize();update();
c.dataset.copperReady = '';
return () => {
  listeners.abort();
  themeObserver.disconnect();
  if (frame) cancelAnimationFrame(frame);
  delete c.dataset.copperReady;
  gl.deleteBuffer(b);
  gl.deleteProgram(p);
  gl.getExtension('WEBGL_lose_context')?.loseContext();
};
} catch { listeners.abort(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
