// The top picture, alive: clouds breathe, thin mist always travels one way, hair and ribbons follow a steady wind.
// Everything is computed from the running time, so there is no clip, no end and no repeat.
(()=>{
const c=document.getElementById('hb3'),r=document.getElementById('hb4');if(!c||!r)return;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,W=1280,H=720;let K=1.5;
const load=u=>new Promise((y,n)=>{const i=new Image();i.onload=()=>y(i);i.onerror=n;i.src=u});
Promise.all([load('sky.webp'),load('sky-map.png')]).then(([pic,map])=>{
  const g=c.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});let ut; // without a graphics card the clouds stay still and the ribbons still move
  if(g){
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o};const P=g.createProgram();
  g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
  g.attachShader(P,sh(g.FRAGMENT_SHADER,`precision highp float;varying vec2 u;uniform sampler2D p,m;uniform float t;
  float h(vec2 q){q=fract(q*vec2(.1031,.1030));q+=dot(q,q.yx+33.33);return fract((q.x+q.y)*q.x*7.31);}
  float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fb(vec2 q){return n(q)*.5+n(q*2.03+7.)*.27+n(q*4.1+3.)*.15+n(q*8.3+1.)*.08;}
  void main(){
    vec3 k=texture2D(m,u).rgb;vec2 a=vec2(u.x*1.7778,u.y);
    // the swell moves through the clouds in one direction, so it never goes back
    vec2 q=a*2.6-vec2(t*.055,-t*.012);
    vec2 w=vec2(n(q)-.5,n(q+19.7)-.5)*.026+vec2(n(q*2.3-t*.03)-.5,n(q*2.3+41.-t*.03)-.5)*.009;
    vec2 s=vec2(sin(a.y*26.+a.x*9.-t*2.1)+.5*sin(a.y*47.-a.x*13.-t*3.37),.45*sin(a.x*31.-t*2.6))*.0021;
    vec2 v=u+w*k.g*vec2(.5625,1.)+s*k.b;
    vec3 o=texture2D(p,v).rgb;
    float sky=1.-texture2D(m,v).r;
    // light travelling over the clouds, then thin mist in front of them and behind him
    float l=fb(a*1.5-vec2(t*.05,0.));o*=1.+(l-.47)*.34*sky;
    float f=fb(vec2(a.x*1.5-t*.075,a.y*3.2+t*.006)+fb(a*2.-t*.02)*.7);
    o=mix(o,vec3(.86,.93,1.),smoothstep(.52,.86,f)*.42*sky);
    gl_FragColor=vec4(o,1.);}`));
  g.linkProgram(P);g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,'a');const al=g.getAttribLocation(P,'a');g.enableVertexAttribArray(al);g.vertexAttribPointer(al,2,g.FLOAT,false,0,0);
  [pic,map].forEach((im,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);for(const [a,b] of [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b)});
  g.uniform1i(g.getUniformLocation(P,'p'),0);g.uniform1i(g.getUniformLocation(P,'m'),1);ut=g.getUniformLocation(P,'t');}else c.style.visibility='hidden';
  // his outline, used to hide the start of each ribbon behind him
  const M=document.createElement('canvas');M.width=W;M.height=H;{const x=M.getContext('2d');x.drawImage(map,0,0);const d=x.getImageData(0,0,W,H),a=d.data;for(let i=0;i<a.length;i+=4){a[i+3]=a[i];a[i]=a[i+1]=a[i+2]=0}x.putImageData(d,0,0)}
  const x=r.getContext('2d');
  // a ribbon keeps its length; the wave runs from the root to the tip
  const R=[{x:842,y:424,L:350,w:21,a0:1.75,a1:-.12,A:.62,k:6.4,v:2.35,f:.4},{x:470,y:600,L:345,w:26,a0:3.02,a1:3.22,A:.5,k:5.6,v:2.1,f:2.6}],N=64;
  function ribbon(o,t){
    const gu=1+.16*Math.sin(t*.37+o.f*3)+.1*Math.sin(t*.61+o.f);let X=o.x,Y=o.y;const C=[],ds=o.L/N;
    for(let i=0;i<=N;i++){const s=i/N,e=1-(1-Math.min(1,s*2.1))**2,th=o.a0+(o.a1-o.a0)*e+o.A*gu*Math.min(1,s*2.4)*Math.sin(o.k*s-o.v*t+o.f)+.2*s*Math.sin(o.k*2.1*s-o.v*1.43*t+o.f*2);
      const tw=Math.sin(o.k*.72*s-o.v*.62*t+o.f*1.7),ww=o.w*(.34+.66*Math.abs(tw))*(.42+.58*Math.min(1,s*2.6))*.5;
      C.push({X,Y,nx:-Math.sin(th),ny:Math.cos(th),w:ww,tw});X+=Math.cos(th)*ds;Y+=Math.sin(th)*ds}
    const path=(a,b)=>{x.beginPath();for(let i=a;i<=b;i++){const p=C[i];x.lineTo(p.X+p.nx*p.w,p.Y+p.ny*p.w)}for(let i=b;i>=a;i--){const p=C[i];x.lineTo(p.X-p.nx*p.w,p.Y-p.ny*p.w)}x.closePath()};
    x.lineJoin='round';x.lineCap='round';path(0,N);x.strokeStyle='#17233f';x.lineWidth=3.2;x.stroke();
    for(let i=0;i<N;i++){const p=C[i],b=Math.min(1,Math.max(0,.5+p.tw*2.4)),m=(u,v)=>Math.round(u+(v-u)*b);path(i,Math.min(N,i+1));const q=`rgb(${m(126,240)},${m(146,245)},${m(190,252)})`;x.fillStyle=q;x.strokeStyle=q;x.lineWidth=.8;x.stroke();x.fill()}
    // a soft shade along one edge gives it thickness
    x.beginPath();for(let i=0;i<=N;i++){const p=C[i];x.lineTo(p.X+p.nx*p.w*.45,p.Y+p.ny*p.w*.45)}x.strokeStyle='#5f77ad55';x.lineWidth=3;x.stroke();
  }
  function draw(t){
    if(g){g.uniform1f(ut,t);g.drawArrays(g.TRIANGLES,0,3)}
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,r.width,r.height);x.setTransform(K,0,0,K,0,0);R.forEach(o=>ribbon(o,t));
    x.globalCompositeOperation='destination-out';x.drawImage(M,0,0);x.globalCompositeOperation='source-over';
  }
  // a phone shows only the middle of the picture, so only that part is drawn; a slow device gets fewer pixels
  const phone=matchMedia('(max-width:500px)');
  function size(k){K=k;c.width=W*k;c.height=H*k;r.width=W*k;r.height=H*k;if(!g)return;g.viewport(0,0,c.width,c.height);if(phone.matches){g.enable(g.SCISSOR_TEST);g.scissor(c.width*.18|0,0,c.width*.62|0,c.height)}else g.disable(g.SCISSOR_TEST)}
  size(g?1.5:1);phone.addEventListener?.('change',()=>size(K));window.skyDraw=draw;let sum=0,cnt=0;
  let on=true,id=0,T=20+Math.random()*400,last=0;
  const step=n=>{id=0;if(!on||document.hidden)return;if(n-last>=15){if(n-last<200){sum+=n-last;if(++cnt===50){if(sum/cnt>27&&K>.8)size(K>1.2?1:.75);sum=cnt=0}}T+=Math.min(.05,(n-last)/1000);last=n;draw(T)}id=requestAnimationFrame(step)};
  const go=()=>{if(!id&&on&&!document.hidden){last=performance.now();id=requestAnimationFrame(step)}};
  c.addEventListener('webglcontextlost',()=>{on=false;c.style.visibility='hidden'});
  draw(T);if(calm)return;
  new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;go()}).observe(c);document.addEventListener('visibilitychange',go);go();
}).catch(e=>console.error('sky',e));
})();
