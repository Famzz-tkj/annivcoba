/* ================= EDIT BAGIAN INI SAJA ================= */
const $=s=>document.querySelector(s),PI=Math.PI;
if(!window.THREE){$('#hint').textContent='Gagal memuat 3D. Cek internet lalu muat ulang.';throw 0}
// Mode ringan otomatis untuk HP
const HP=matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<700;
const N=n=>HP?Math.round(n*.55):n; // jumlah bunga/kelopak di HP
const R=new THREE.WebGLRenderer({antialias:!HP,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,HP?1.3:2));R.shadowMap.autoUpdate=false;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;document.body.prepend(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x0a0305);
const cam=new THREE.PerspectiveCamera(45,1,.1,100),door=new THREE.Group(),room=new THREE.Group();
scene.add(door,room);room.visible=false;
const M=(c,o={})=>{const m=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o));m.color.convertSRGBToLinear();return m};
function mesh(g,m,p,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const box=(w,h,d,m,p,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),m,p,x,y,z);
const cyl=(a,b,h,m,p,x,y,z,n=40)=>mesh(new THREE.CylinderGeometry(a,b,h,n),m,p,x,y,z);
const ball=(r,m,p,x,y,z)=>mesh(new THREE.SphereGeometry(r,16,12),m,p,x,y,z);
function group(p,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g}
function light(p,c,i,d,x,y,z){const l=new THREE.PointLight(c,i,d,2);l.position.set(x,y,z);p.add(l);return l}
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),c);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}

/* pantulan cahaya */
{const e=new THREE.Scene();e.add(new THREE.Mesh(new THREE.BoxGeometry(20,20,20),new THREE.MeshBasicMaterial({color:0x2a1812,side:1})));
 for(const[x,y,z,c]of[[0,9,0,0xfff0d8],[-9,2,3,0xffc890],[9,2,3,0xffd8b0],[0,3,9,0x99776a]]){const q=new THREE.Mesh(new THREE.SphereGeometry(2.2),new THREE.MeshBasicMaterial({color:c}));q.position.set(x,y,z);e.add(q)}
 scene.environment=new THREE.PMREMGenerator(R).fromScene(e,.04).texture}
function pattern(base,ink,rx,ry,kind){const t=tex(512,512,g=>{g.fillStyle=base;g.fillRect(0,0,512,512);g.strokeStyle=g.fillStyle=ink;
 if(kind=='marble'){for(let i=0;i<45;i++){g.globalAlpha=.08+Math.random()*.25;g.lineWidth=Math.random()*3;let x=Math.random()*512,y=Math.random()*512;g.beginPath();g.moveTo(x,y);for(let k=0;k<8;k++)g.lineTo(x+=Math.random()*70-20,y+=Math.random()*60-30);g.stroke()}g.globalAlpha=.5;if(rx!=14)g.strokeRect(0,0,512,512)}
 else{g.globalAlpha=.22;for(let x=0;x<=512;x+=128)for(let y=0;y<=512;y+=128)for(const o of[0,64]){g.save();g.translate(x+o,y+o);for(let k=0;k<8;k++){g.rotate(PI/4);g.beginPath();g.ellipse(0,18,6,17,0,0,PI*2);g.fill()}g.restore()}}});
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t}

/* kelopak & mawar */
function petalGeo(w,h,cup,curl){const g=new THREE.PlaneGeometry(1,1,5,5),p=g.attributes.position,col=[];
 for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i)+.5,ww=w*Math.sin(.35+v*2.2);p.setXYZ(i,u*ww,v*h,u*u*-cup+v*v*v*curl);const k=.35+.65*v;col.push(k,k,k)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
const roseGeo=(()=>{const A={position:[],normal:[],color:[]};
 for(let i=0;i<26;i++){const k=i/26,g=petalGeo(.3+k*.55,.42+k*.18,-.5-k*.2,.04+k*k*.3).toNonIndexed();
  g.rotateX(-.08+k*k*1.15);g.translate(0,-k*.12,.03+k*.2);g.rotateY(i*2.4);for(const n in A)A[n].push(...g.attributes[n].array)}
 const g=new THREE.BufferGeometry();for(const n in A)g.setAttribute(n,new THREE.Float32BufferAttribute(A[n],3));return g})();
const petal=[0x9c0f2e,0xf6dfd0,0x6d0820,0xd9788c].map(c=>M(c,{side:2,vertexColors:true,roughness:.55,envMapIntensity:.4}));
const leafGeo=petalGeo(.5,.8,.6,.2),leafMat=M(0x35602f,{side:2,vertexColors:true});
function rose(p,x,y,z,s,c=0){const g=group(p,x,y,z);g.scale.setScalar(s);mesh(roseGeo,petal[c],g,0,-.1,0);return g}
function bloom(p,x,y,z,s,c){const r=rose(p,x,y,z,s,c);r.rotation.set(.7+Math.random()*.5,Math.random()*6,Math.random()*.4-.2,'YXZ');r.rotation.y=Math.random()-.5;
 for(let i=0;i<2;i++){const l=mesh(leafGeo,leafMat,p,x,y,z-.1);l.scale.setScalar(s*1.3);l.rotation.z=Math.random()*6}}

/* kain */
const sway=[];
function drape(p,w,h,x,y,z,c,pinch,sag,op=1){const g=new THREE.PlaneGeometry(w,h,48,32),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const u=a.getX(i)/w,v=a.getY(i)/h+.5,f=1-pinch*Math.exp(-((v-.4)**2)/.04);
  a.setXYZ(i,u*w*f+Math.sign(x)*(1-f)*w*.45,a.getY(i)-sag*(1-4*u*u),Math.sin(u*PI*16+v*2)*.14*(.5+f*.5))}
 g.computeVertexNormals();const m=mesh(g,M(c,{side:2,roughness:.75,transparent:op<1,opacity:op}),p,x,y,z);sway.push(m);return m}

/* ---------- PINTU ISTANA ---------- */
const wood=M(0x531322,{roughness:.25}),gold=M(0xd4af6a,{metalness:1,roughness:.25}),cream=M(0xf3e3c8),dark=M(0x14070a);
const stone=M(0xffffff,{map:pattern('#d8c4a8','#8a6f58',8,4,'marble'),roughness:.4});
box(30,16,.5,stone,door,-17.6,3,-.4);box(30,16,.5,stone,door,17.6,3,-.4);box(5.2,8,.5,stone,door,0,10,-.4);
const floorMat=M(0xffffff,{map:pattern('#cdb9a0','#5c2a2a',14,9,'marble'),roughness:.12,metalness:.2});
box(40,.2,24,floorMat,door,0,-3.3,6);box(4,.04,20,M(0x7a0c22,{roughness:.9}),door,0,-3.18,10);
for(let i=0;i<3;i++)box(7.4+i*.9,.14,1+i*.6,stone,door,0,-3.03-i*.02-.0,.2).position.y=-3.05-i*.08;
function column(p,x,z){const g=new THREE.CylinderGeometry(.42,.48,9,96,1),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const t=Math.atan2(a.getZ(i),a.getX(i)),f=1+Math.cos(t*20)*.05;a.setX(i,a.getX(i)*f);a.setZ(i,a.getZ(i)*f)}
 g.computeVertexNormals();mesh(g,stone,p,x,1.4,z);for(const y of[-2.9,5.9]){box(1.3,.3,1.3,gold,p,x,y,z);box(1.1,.25,1.1,stone,p,x,y+(y<0?.27:-.27),z)}}
for(const x of[-7.6,-4.5,4.5,7.6])column(door,x,.8);
const arch=mesh(new THREE.TorusGeometry(2.85,.24,16,64,PI),gold,door,0,3.3,0);arch.scale.y=.6;
for(const s of[-1,1]){column(door,s*3,-.05);
 drape(door,1.9,7.4,s*3.55,.7,1.1,0xfffaf2,.65,0,.94);
 mesh(new THREE.TorusGeometry(.3,.07,8,32),gold,door,s*4.05,0,1.3);
 ball(.22,M(0xfff0c8,{emissive:0xffb860}),door,s*5.9,1.8,.5);light(door,0xffb870,1.1,9,s*5.9,1.8,1)}
drape(door,7.6,1.1,0,5.3,1.2,0xfffaf2,0,.9,.96);drape(door,7.6,.6,0,5.6,1.3,0x8a1030,0,.7);
const leaves=[-1,1].map(s=>{const h=group(door,s*2.55,0,0),x=-s*1.27;
 box(2.52,6.3,.25,wood,h,x,.05,0);
 for(const[y,ph]of[[1.6,2.4],[-1.5,2.4]]){box(1.9,ph,.08,gold,h,x,y,.13);box(1.76,ph-.14,.1,wood,h,x,y,.14);box(1.35,ph-.6,.14,wood,h,x,y,.15);
  for(const k of[.45,.28]){const r=mesh(new THREE.TorusGeometry(k,.025,8,48),gold,h,x,y,.24);r.scale.y=1.5}}
 for(let i=0;i<14;i++){const a=i/14*PI*2;bloom(h,x+Math.cos(a)*.55,1.6+Math.sin(a)*.55,.36,.3,i%4)}
 ball(.14,gold,h,-s*2.3,-.1,.35);return h});
const rib=M(0xb3163a,{roughness:.3});
function bow(x,y,z,s){const g=group(door,x,y,z);g.scale.setScalar(s);
 for(const d of[-1,1]){const t=mesh(new THREE.TorusGeometry(.35,.11,10,32),rib,g,d*.38,0,0);t.scale.y=.6;t.rotation.z=d*.3;box(.2,1.1,.05,rib,g,d*.25,-.6,0).rotation.z=d*.4}
 ball(.18,rib,g,0,0,.05)}
bow(0,4.9,1.5,1.3);
for(let i=0;i<N(70);i++){const a=Math.random()*PI;bloom(door,Math.cos(a)*(2.8+Math.random()*.5),3.3+Math.sin(a)*(1.6+Math.random()*.4),.3+Math.random()*.5,.3+Math.random()*.25,i%4)}
for(const s of[-1,1]){mesh(new THREE.LatheGeometry([[0,0],[.45,0],[.3,.25],[.7,1],[.55,1.3],[.7,1.4]].map(p=>new THREE.Vector2(...p)),40),gold,door,s*3.9,-3.2,2);
 for(let i=0;i<N(28);i++)bloom(door,s*3.9+Math.random()*1.3-.65,-1.6+Math.random(),2+Math.random()*.7-.35,.35+Math.random()*.15,i%4)}
function sun(p,i,x,y,z){const l=new THREE.SpotLight(0xffe2bc,i,40,.75,.9);l.position.set(x,y,z);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0008;p.add(l,l.target);return l}
door.add(new THREE.HemisphereLight(0xfff1e0,0x3a1c20,.45));sun(door,1.2,-5,9,10);

/* ---------- RUANGAN ---------- */
room.add(new THREE.HemisphereLight(0xfff0dc,0x4a2428,.24));sun(room,.34,-4,9,5);
const wall=M(0xffffff,{map:pattern('#4d0c1c','#b9895a',8,4),roughness:.85});
box(24,18,.2,wall,room,0,5,-9);for(const s of[-1,1])box(.2,18,24,wall,room,s*11,5,2);
box(30,.2,30,M(0xffffff,{map:(()=>{const t=tex(512,512,g=>{const w=['#5b2a24','#66312a','#532520','#61302a'];
 for(let i=0;i<8;i++){g.fillStyle=w[i%4];g.fillRect(i*64,0,64,512);g.fillStyle='#2a0f0e55';g.fillRect(i*64,0,1,512);
  for(let k=0;k<14;k++){g.strokeStyle=k%2?'#c98a6a18':'#1d090830';g.lineWidth=1+Math.random()*2;const x=i*64+4+Math.random()*56;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+5,170,x-5,340,x,512);g.stroke()}}});
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t})(),roughness:.22,metalness:.1}),room,0,-3,2);box(22,2.6,.3,wood,room,0,-1.6,-8.8);box(22,.14,.45,gold,room,0,-.25,-8.75);
/* galeri */
for(const x of[-1,1]){cyl(.45,.6,2.2,stone,room,x*3.9,-1.9,-7);cyl(.55,.3,.7,gold,room,x*3.9,-.45,-7);
 for(let i=0;i<N(22);i++)bloom(room,x*3.9+Math.random()*1.4-.7,.1+Math.random()*1.2,-7+Math.random()*.6-.3,.36,i%4);
 light(room,0xffbe80,.45,11,x*7,3.5,-5);light(room,0xffbe80,.3,10,x*8,3,3)}
function shape(k,w,h){const p=new THREE.Shape(),x=w/2,y=h/2;
 if(k=='rect'){p.moveTo(-x,-y);p.lineTo(x,-y);p.lineTo(x,y);p.lineTo(-x,y)}
 else if(k=='oval')p.absellipse(0,0,x,y,0,PI*2);
 else if(k=='arch'){p.moveTo(-x,-y);p.lineTo(x,-y);p.lineTo(x,y-x);p.absarc(0,y-x,x,0,PI)}
 else{p.moveTo(0,-y);p.bezierCurveTo(-x*1.6,-y*.1,-x*1.1,y*1.4,0,y*.5);p.bezierCurveTo(x*1.1,y*1.4,x*1.6,-y*.1,0,-y)}
 return p}
const bulbG=new THREE.SphereGeometry(.05,8,6),bulbM=new THREE.MeshBasicMaterial({color:0xfff0c4,toneMapped:false});
const cahaya=tex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff3d0');r.addColorStop(.18,'#ffc870aa');r.addColorStop(.5,'#ff9a4033');r.addColorStop(1,'#ff800000');g.fillStyle=r;g.fillRect(0,0,64,64)});
const halo=[0,1].map(()=>new THREE.PointsMaterial({map:cahaya,size:.62,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
const sorot=new THREE.MeshBasicMaterial({map:cahaya,transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
function garland(p,pts,n,pas){const titik=[[],[]];const c=new THREE.CatmullRomCurve3(pts);for(let i=0;i<n;i++){const v=pas?pts[i]:c.getPoint(i/(n-1));mesh(bulbG,bulbM,p,v.x,v.y,v.z).castShadow=false;titik[i%2].push(v.x,v.y,v.z+.05);const l=mesh(leafGeo,leafMat,p,v.x,v.y,v.z-.04);l.scale.setScalar(.22);l.rotation.z=i*2.3}
 titik.forEach((a,j)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));const o=new THREE.Points(g,halo[j]);o.raycast=()=>{};p.add(o)})}
function pendarBentuk(k,w,h){const t=tex(256,256,g=>{const a=shape(k,w+.44,h+.44);a.closePath();g.beginPath();
 a.getSpacedPoints(80).forEach((v,i)=>{const x=128+v.x/(w*1.8)*256,y=128-v.y/(h*1.8)*256;i?g.lineTo(x,y):g.moveTo(x,y)});
 g.strokeStyle='#ffb45a';g.lineWidth=12;g.shadowColor='#ffb45a';g.shadowBlur=36;g.stroke();g.stroke()});
 const m=sorot.clone();m.map=t;m.opacity=.5;return m}
function frameArt(i,k,w,h,x,y,z,ry){const g=group(room,x,y,z);g.rotation.y=ry;
 const t=tex(256,320,c=>{c.fillStyle=['#8d2a3f','#c58a92','#d9bc97','#6b1a2c'][i%4];c.fillRect(0,0,256,320);c.fillStyle='#fbf0e0';c.textAlign='center';c.font='90px serif';c.fillText('♥',128,170);c.font='italic 30px serif';c.fillText(CONFIG.caption[i],128,240)});
 if(location.protocol.startsWith('http')){const im=new Image();im.onload=()=>{const c=t.image.getContext('2d'),f=Math.max(256/im.width,320/im.height);c.drawImage(im,128-im.width*f/2,160-im.height*f/2,im.width*f,im.height*f);t.needsUpdate=true};im.src=CONFIG.foto[i]}
 const pendar=new THREE.Mesh(new THREE.PlaneGeometry(w*1.8,h*1.8),pendarBentuk(k,w,h));pendar.position.z=-.04;pendar.raycast=()=>{};g.add(pendar);
 const outer=shape(k,w+.34,h+.34);outer.holes.push(shape(k,w,h));
 mesh(new THREE.ExtrudeGeometry(outer,{depth:.1,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,curveSegments:40}),gold,g,0,0,0);
 const pg=new THREE.ShapeGeometry(shape(k,w,h),40),a=pg.attributes.position,uv=pg.attributes.uv;
 for(let n=0;n<a.count;n++)uv.setXY(n,a.getX(n)/w+.5,a.getY(n)/h+.5);
 mesh(pg,M(0xffffff,{map:t,emissive:0x444444,emissiveMap:t}),g,0,0,.04);
 const garis=shape(k,w+.44,h+.44);garis.closePath();const n=Math.round((w+h)*9);
 const pts=garis.getSpacedPoints(n).slice(0,n).map(v=>new THREE.Vector3(v.x,v.y,.17));
 garland(g,pts,n,true);if(i%2)for(let n=0;n<9;n++)bloom(g,-w/2+n*.09,h/2+.15-n*.05,.2,.24,n%4)}
[['heart',2.8,2.6,0,2.2],['oval',1.7,2.3,-5.5,2],['arch',1.7,2.5,5.5,2],['rect',1.5,1.9,-8.4,2.6],['oval',1.7,1.7,8.4,2.6]].forEach(([k,w,h,x,y],i)=>frameArt(i,k,w,h,x,y,-8.82,0));
[['rect',1.8,2.3,-6],['oval',1.9,1.9,-2.6],['arch',1.7,2.4,.9],['heart',2,1.9,4.4]].forEach(([k,w,h,z],i)=>frameArt(5+i,k,w,h,-10.82,1.8+i%2*.6,z,PI/2));
[['arch',1.7,2.4,-6],['rect',2.2,1.7,-2.6],['oval',1.7,2.3,.9]].forEach(([k,w,h,z],i)=>frameArt(9+i,k,w,h,10.82,1.9+i%2*.6,z,-PI/2));
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
for(let i=0;i<4;i++){const x=-10+i*5;garland(room,[V(x,6,-8.6),V(x+2.5,4.8,-8.5),V(x+5,6,-8.6)],22);
 const z=-8.5+i*4;for(const d of[-10.6,10.6])garland(room,[V(d,5.6,z),V(d,4.5,z+2),V(d,5.6,z+4)],18)}
/* rak buku & piano */
box(.5,6.4,4.2,wood,room,10.6,.3,5.6);const books=[0x6b1022,0xd9bc97,0x1f3a2e,0x2a1a3a].map(c=>M(c));
for(let r=0;r<5;r++){box(.8,.08,4.2,gold,room,10.3,-2.4+r*1.2,5.6);for(let i=0;i<22;i++){const h=.65+(i*7%5)*.07;box(.45,h,.14,books[(i+r*3)%4],room,10.2,-2.36+r*1.2+h/2,3.65+i*.185)}}
const black=M(0x0c0809,{roughness:.1,metalness:.4});
box(2.6,1.2,1.2,black,room,-8.6,-1.3,7);box(2.4,.12,.45,cream,room,-8.6,-1.15,7.8);for(let i=0;i<17;i++)box(.07,.05,.27,black,room,-9.7+i*.138,-1.07,7.72);for(const x of[-9.7,-7.5])box(.15,1.1,.15,black,room,x,-2.4,7.6);box(1.1,.3,.5,rib,room,-8.6,-2,9);
for(let i=0;i<N(120);i++){const a=i/N(120)*PI*1.16-PI*.08,r=3.7+Math.random()*.5;bloom(room,Math.cos(a)*r,.2+Math.sin(a)*r,-6+Math.random()*.4,.32+Math.random()*.25,[0,1,3,1][i%4])}
{const ch=group(room,0,6,-5),crystal=M(0xffffff,{metalness:1,roughness:.05,emissive:0x443322});
 for(const[r,y,n]of[[1.4,0,28],[.8,.6,16]]){mesh(new THREE.TorusGeometry(r,.05,8,48),gold,ch,0,y,0).rotation.x=PI/2;
  for(let i=0;i<n;i++){const a=i/n*PI*2;mesh(new THREE.OctahedronGeometry(.09),crystal,ch,Math.cos(a)*r,y-.3-(i%2)*.2,Math.sin(a)*r).scale.y=2;
   if(i%4==0)ball(.07,new THREE.MeshBasicMaterial({color:0xfff0c0}),ch,Math.cos(a)*r,y+.15,Math.sin(a)*r)}}}
for(let i=0;i<N(150);i++){const a=Math.random()*PI*2,r=3.2+Math.random()*4,q=mesh(leafGeo,petal[i%4],room,Math.cos(a)*r,-2.86,Math.sin(a)*r);q.rotation.set(-1.5,0,a*7);q.scale.setScalar(.3)}
const fall=Array.from({length:HP?18:45},(_,i)=>{const q=mesh(leafGeo,petal[[0,3,1][i%3]],scene,Math.random()*12-6,Math.random()*10-2,Math.random()*5-1);q.scale.setScalar(.17);q.castShadow=false;return q});
const white=M(0xfbf7f0,{roughness:.6,envMapIntensity:.3,side:2});
cyl(2.9,2.9,.16,white,room,0,-.08,0,64);
{const g=new THREE.CylinderGeometry(2.91,3.2,2.7,160,12,true),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const k=1+Math.sin(Math.atan2(a.getZ(i),a.getX(i))*18)*.05*(.5-a.getY(i)/2.7);a.setX(i,a.getX(i)*k);a.setZ(i,a.getZ(i)*k)}
 g.computeVertexNormals();mesh(g,white,room,0,-1.45,0)}
mesh(new THREE.TorusGeometry(2.9,.03,8,96),gold,room,0,0,0).rotation.x=PI/2;

/* cake */
const cake=group(room,0,0,-.2);cake.userData.act='cake';
cyl(1.05,.9,.08,M(0xfffdf8,{roughness:.25}),cake,0,.05,.1,64);
const rim=mesh(new THREE.TorusGeometry(1.02,.02,8,64),gold,cake,0,.1,.1);rim.rotation.x=PI/2;
function wedge(h,y,c){const s=new THREE.Shape();s.moveTo(0,.35);s.lineTo(-.55,-.6);s.quadraticCurveTo(0,-.82,.55,-.6);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.02,bevelThickness:.012,curveSegments:24});g.rotateX(-PI/2);mesh(g,M(c),cake,0,y,-.3)}
wedge(.17,.1,0x6b1022);wedge(.07,.27,0xf6e7cf);wedge(.17,.34,0x8a1a30);wedge(.07,.51,0xf6e7cf);wedge(.17,.58,0x6b1022);wedge(.08,.75,0xfff3e0);
for(const[x,z]of[[-.3,.25],[.3,.25],[0,.1]]){ball(.09,M(0xa50f24,{roughness:.2}),cake,x,.9,z)}
rose(cake,.02,.86,-.2,.17,1);
cyl(.035,.035,.45,M(0xf3e3c8),cake,0,1.05,-.5);cyl(.008,.008,.08,dark,cake,0,1.3,-.5);
const flame=group(cake,0,1.33,-.5);
ball(.07,new THREE.MeshBasicMaterial({color:0xffa53a}),flame,0,.1,0).scale.y=2;
ball(.035,new THREE.MeshBasicMaterial({color:0xfff6c8}),flame,0,.07,.05).scale.y=1.8;
const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#ffcf80cc');r.addColorStop(1,'#ff800000');g.fillStyle=r;g.fillRect(0,0,64,64)}),blending:THREE.AdditiveBlending,depthWrite:false}));glow.scale.set(.8,.8,1);glow.position.y=.1;flame.add(glow);
const candle=light(cake,0xff9a3c,1.4,8,0,1.55,-.45);
candle.castShadow=true;candle.shadow.mapSize.set(512,512);candle.shadow.bias=-.004;candle.shadow.radius=4;candle.shadow.camera.near=.1;
flame.traverse(o=>o.castShadow=false);
const smoke=Array.from({length:14},()=>{const o=ball(.045,new THREE.MeshBasicMaterial({color:0xbbbbbb,transparent:true,opacity:0,depthWrite:false}),cake,0,1.35,-.5);o.castShadow=false;return o});
function writing(){const t=tex(512,128,g=>{g.fillStyle='#3b1a0c';g.font="78px 'Great Vibes',cursive";g.textAlign='center';g.textBaseline='middle';g.fillText(CONFIG.tulisanKue,256,64,490)});
 const q=mesh(new THREE.PlaneGeometry(1.4,.35),new THREE.MeshBasicMaterial({map:t,transparent:true}),cake,0,.11,.8);q.rotation.x=-PI/2;q.castShadow=false}
(document.fonts?document.fonts.load("78px 'Great Vibes'"):Promise.resolve()).then(writing,writing);

/* vas */
for(const s of[-1,1]){const pts=[[0,0],[.22,0],[.34,.25],[.3,.5],[.13,.8],[.19,.98]].map(p=>new THREE.Vector2(...p));
 mesh(new THREE.LatheGeometry(pts,32),M(0xf3e3c8,{side:2,roughness:.2}),room,s*1.75,0,-.55);
 for(const d of[-1,1]){const st=cyl(.022,.022,1,M(0x2f5a2a),room,s*1.75+d*.14,1.25,-.55,8);st.rotation.z=-d*.25;rose(room,s*1.75+d*.28,1.77,-.55,.33,d>0?2:0).rotation.x=.5}}

/* polaroid */
const photos=group(room,1.0,0,1.35);photos.userData.act='photos';
for(let i=0;i<5;i++){const t=tex(200,240,(g,c)=>{g.fillStyle='#fbf5ea';g.fillRect(0,0,200,240);g.fillStyle=['#7a1b2e','#b5677a','#d9b99b','#5c0f1f','#9c3048'][i];g.fillRect(14,14,172,172);g.fillStyle='#fbf5ea';g.font='70px serif';g.textAlign='center';g.fillText('♥',100,125);g.fillStyle='#5c0f1f';g.font='italic 28px serif';g.fillText('kita',100,222);
  if(i==4&&location.protocol.startsWith('http')){const im=new Image();im.onload=()=>{const m=Math.min(im.width,im.height);g.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,14,14,172,172);t.needsUpdate=true};im.src=CONFIG.foto[0]}});
 const q=box(.72,.015,.86,M(0xffffff,{map:t}),photos,[-.15,.14,-.05,.1,0][i],.01+i*.017,[0,-.08,.08,.03,0][i]);q.rotation.y=[-.5,.4,-.2,.25,-.08][i]}

/* kotak musik */
const music=group(room,2.05,0,.55);music.userData.act='music';music.rotation.y=-.35;
box(.75,.5,.55,M(0xf0dfc0,{roughness:.45,envMapIntensity:.4}),music,0,.26,0);box(.79,.07,.59,gold,music,0,.53,0);
const led=M(0x222222,{emissive:0x000000});box(.765,.07,.565,led,music,0,.27,0);
const ledLight=light(music,0xa01030,0,2.5,0,.4,.5);

/* surat */
function letter(x,z,ry,color,act){const g=group(room,x,0,z);g.rotation.y=ry;g.userData.act=act;
 box(1.05,.05,.7,M(color),g,0,.03,0);
 const face=tex(315,210,q=>{const h='#'+new THREE.Color(color).getHexString();q.fillStyle=h;q.fillRect(0,0,315,210);q.shadowColor='#0007';q.shadowBlur=7;
 for(const p of[[[0,210],[158,95],[315,210]],[[0,0],[140,108],[158,116],[175,108],[315,0]]]){q.beginPath();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.fill()}});
 mesh(new THREE.PlaneGeometry(1.05,.7),M(0xffffff,{map:face}),g,0,.057,0).rotation.x=-PI/2;
 cyl(.095,.095,.014,M(0xa80f24,{roughness:.5}),g,0,.068,0)}
letter(-1.65,.75,.3,0xead7b7,'surat');letter(-.95,1.65,-.15,0x8a0f2a,'undangan');

/* ---------- INTERAKSI ---------- */
let yaw=0,lastX=0,state='door',openT=0,lit=true,blow=1,playing=false,read=false,px=0,py=0,clock=0,toastId;
const camPos=new THREE.Vector3(0,3,24),look=new THREE.Vector3(0,.5,0),goalPos=new THREE.Vector3(),goalLook=new THREE.Vector3();
let composer=null;
if(THREE.UnrealBloomPass){const gl2=R.capabilities.isWebGL2;composer=new THREE.EffectComposer(R,gl2&&!HP?new THREE.WebGLMultisampleRenderTarget(innerWidth,innerHeight):undefined);
 composer.setPixelRatio(Math.min(devicePixelRatio,HP?1.15:1.5));composer.renderTarget1.texture.encoding=composer.renderTarget2.texture.encoding=THREE.sRGBEncoding;
 composer.addPass(new THREE.RenderPass(scene,cam));composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.28,.35,.88));composer.addPass(new THREE.ShaderPass(THREE.CopyShader))}
let tourT=0,pathP,pathL;
function startTour(){const V=(a)=>new THREE.Vector3(...a);state='tour';tourT=0;frame();
 pathP=new THREE.CatmullRomCurve3([[0,2.5,11],[-3,1.6,4],[-3.5,2,-2],[0,2.4,-1],[3.5,2,-2],[2,2.6,3]].map(V).concat(goalPos.clone()),false,'centripetal');
 pathL=new THREE.CatmullRomCurve3([[0,1.5,-6],[-11,1.8,1],[-9,2,-7],[0,2,-9],[9,2,-7],[11,1,4]].map(V).concat(goalLook.clone()),false,'centripetal');
 $('#tour').style.display='none';$('#hint').textContent='Ketuk layar untuk melewati'}
function endTour(){state='room';frame();$('#tour').style.display='block';$('#hint').textContent='Ketuk cake, foto, surat, dan kotak musik'}
function frame(){const w=innerWidth,h=innerHeight,a=w/h,t=Math.tan(PI/8);R.setSize(w,h);cam.aspect=a;cam.fov=state=='tour'&&a<1?64:45;if(composer)composer.setSize(w,h);cam.updateProjectionMatrix();
 if(state=='door'||state=='opening'){const d=Math.max(12,3.6/(t*a));goalPos.set(0,.8,d);goalLook.set(0,.9,0)}
 else{const d=Math.max(7.5,2.75/(t*a));goalPos.set(0,.3+d*.45,d*.89);goalLook.set(0,.55,0)}}
addEventListener('resize',frame);frame();
function toast(s){const e=$('#toast');e.textContent=s;e.style.opacity=1;clearTimeout(toastId);toastId=setTimeout(()=>e.style.opacity=0,2200)}
function enter(){state='opening';$('#hint').textContent='';
 setTimeout(()=>$('#fade').style.opacity=1,1100);
 setTimeout(()=>{state='room';R.toneMappingExposure=.85;door.visible=false;room.visible=true;frame();camPos.copy(goalPos).multiplyScalar(1.5);look.copy(goalLook);$('#fade').style.opacity=0;$('#title').textContent=CONFIG.judulRuangan;startTour()},2000)}

/* musik: pakai lagu.mp3, kalau belum ada pakai melodi bawaan */
const audio=new Audio(CONFIG.lagu);audio.loop=true;let ac,timer,n=0;
function synth(){if(timer||!ac)return;const notes=[523,659,784,988,880,784,659,698,880,1047,988,784,659,587,659,523];
 timer=setInterval(()=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=notes[n++%notes.length];g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+1);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+1)},380)}
function toggleMusic(){playing=!playing;
 if(playing){const C=window.AudioContext||window.webkitAudioContext;if(C){ac=ac||new C();ac.resume()}
  const p=audio.play();if(p)p.catch(()=>{if(playing)synth()})}
 else{audio.pause();clearInterval(timer);timer=null}
 led.emissive.set(playing?0x9a0f2e:0);ledLight.intensity=playing?1.2:0;toast(playing?'Musik diputar':'Musik dijeda')}

let balikId;
function bukaFoto(i,foto){const o=$('#kartu'),k=$('#kartu .k');
 $('#kartu .foto').style.backgroundImage=foto;
 o.querySelectorAll('.judul').forEach(e=>e.textContent=CONFIG.caption[i]);$('#kartu .pesan').textContent=CONFIG.ucapan[i];
 k.style.transition='none';k.classList.remove('balik');o.style.display='flex';k.offsetWidth;k.style.transition='';
 clearTimeout(balikId);balikId=setTimeout(()=>k.classList.add('balik'),700)}
$('#kartu').onclick=e=>{clearTimeout(balikId);if(e.target.closest('.k'))$('#kartu .k').classList.toggle('balik');else $('#kartu').style.display='none'};
CONFIG.foto.forEach((src,i)=>{const f=document.createElement('figure'),d=document.createElement('div'),c=document.createElement('figcaption');d.textContent='♥';c.textContent=CONFIG.caption[i];f.append(d,c);$('#grid').append(f);
 f.onclick=()=>bukaFoto(i,d.style.backgroundImage);
 const im=new Image();im.onload=()=>{d.textContent='';d.style.backgroundImage=`url("${src}")`};im.src=src});
$('#big').onclick=()=>$('#big').style.display='none';
let tl,busy=false;
const el=(cls,parent,html='')=>{const d=document.createElement('div');d.className=cls;d.innerHTML=html;parent.append(d);return d};
const bunga=(x,y,r)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="#8a1030"/><path d="M${-r*.6} 0a${r*.6} ${r*.6} 0 1 1 ${r} ${r*.3}a${r*.35} ${r*.35} 0 1 1 ${-r*.6} ${-r*.4}" fill="none" stroke="#e9a5ae" stroke-width="1.4"/></g>`;
const orn=c=>`<svg class="orn ${c}" viewBox="0 0 100 100"><path d="M4 96C6 50 14 18 96 4M12 60q18-4 22-22M34 24q20 14 40-4" fill="none" stroke="#b08a4a" stroke-width="1.6"/>${[[10,48],[22,40],[48,9],[66,22],[8,72],[78,8]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="8" ry="3.6" fill="#4c6b3c" transform="rotate(${i*55} ${x} ${y})"/>`).join('')}${bunga(18,18,13)+bunga(39,13,8)+bunga(13,37,7)}</svg>`;
const pita='<svg class="pita" viewBox="0 0 120 40"><path d="M60 18C40-2 22 6 30 18s22 6 30 0c8 6 22 12 30 0s-10-20-30 0M58 20 42 38M62 20 78 38"/></svg>';
const ikon=['<path d="M6 30V22l6-10h22l7 10v8zM6 22h35"/><circle cx="14" cy="32" r="4"/><circle cx="34" cy="32" r="4"/>',
'<path d="M10 5h12v38H10zM26 9h12v34H26zM13 9h6v8h-6zM13 20h6v8h-6zM29 13h6v8h-6zM29 24h6v8h-6z"/>',
'<path d="M8 24h32v18H8zM8 31q4 5 8 0t8 0 8 0 8 0M24 24v-9M24 6q5 6 0 9-5-3 0-9"/>',
'<path d="M5 23h38q-2 17-19 18Q7 40 5 23zM16 17q-4-5 0-10M25 17q-4-5 0-10M34 17q-4-5 0-10"/>'];
let cdId;
function hitung(d,node){const jalan=()=>{let t=Math.max(0,(new Date(d.target)-Date.now())/1000|0);
 node.innerHTML=[[86400,'hari'],[3600,'jam'],[60,'menit'],[1,'detik']].map(([n,l])=>{const v=t/n|0;t%=n;return `<span><b>${String(v).padStart(2,'0')}</b><small>${l}</small></span>`}).join('')};
 clearInterval(cdId);jalan();cdId=setInterval(jalan,1000)}
function tutup(){$('#letter').classList.remove('on')}
function simpan(){busy=true;tl.tweenTo('sealed',{duration:2.6,ease:'power1.inOut',onComplete:()=>gsap.delayedCall(.5,()=>{busy=false;tutup()})})}
function openLetter(data){if(!window.gsap){toast('Animasi gagal dimuat, cek internet');return}
 const st=$('#stage');if(tl)tl.kill();gsap.killTweensOf('*');st.innerHTML='';busy=false;$('#letter').classList.add('on');
 const buku=data==CONFIG.undangan,vw=innerWidth,vh=innerHeight;
 const env=el('env',st,'<div class="shadow"></div><i class="back"></i><i class="fold l"></i><i class="fold r"></i><i class="fold b"></i><div class="flap"><i class="out"></i><i class="in"></i></div><span class="pin"></span>');
 env.style.setProperty('--c',buku?'#7d0c22':'#e6d3b1');
 const q=c=>env.querySelector(c),rect=env.getBoundingClientRect();
 const P=Math.min(340,vw*.485),W=buku?P*2:Math.min(440,vw*.92),H=buku?Math.min(vh-100,P*2.9):Math.min(vh-150,660);
 const card=el('card'+(buku?'':' paper'),env);
 card.style.cssText=`width:${W}px;height:${H}px;left:${(rect.width-W)/2}px;top:${(rect.height-H)/2}px`;
 let inner,leaves,step=0;
 if(!buku){card.innerHTML=orn('tl')+orn('tr')+'<div class="txt"><h2></h2><p></p></div>'+orn('bl')+orn('br')+'<div class="bm">❦ ♥ ❦</div>';card.querySelector('h2').textContent=data.judul;card.querySelector('p').textContent=data.isi}
 else{const d=data;card.style.fontSize=Math.min(P/15,H/39)+'px';inner=el('book',card);
  const base=el('leaf',inner),l2=el('leaf',inner),l1=el('leaf',inner),l0=el('leaf',inner);leaves=[l0,l1,l2];l0.style.zIndex=4;l1.style.zIndex=3;l2.style.zIndex=2;base.style.zIndex=1;
  el('pg inv',l0,`<h3>${d.judul}</h3><div class="mark">${d.untuk}</div>${pita}<div class="nav">ketuk untuk membuka</div>`);
  el('pg back2 inv',l0,`<div class="snap"><div style="background-image:url('${d.foto}')"></div></div><h3>${d.judulFoto}</h3>`);
  const [,tanggal,bulan]=d.tanggal.match(/(\d+) (.+)/)||[,'',d.tanggal];
  const info=el('pg inv',l1,`<div class="tgl"><strong>${tanggal}</strong><span class="pill">${bulan}</span></div><div class="mark">Mark<small>your calendar!</small></div><div class="cd"></div><div class="kam"><div style="background-image:url('${d.fotoTempat}')"></div></div><b>Lokasi</b><div class="lok"><span>${d.tempat}</span><img src="${d.qr}" alt="QR lokasi"></div><div class="waktu"><b>Waktu</b><span class="pill">${d.waktu}</span></div><div class="nav">ketuk untuk lanjut</div>`);
  hitung(d,info.querySelector('.cd'));
  info.querySelector('img').onclick=e=>{e.stopPropagation();$('#big img').src=d.qr;$('#big').style.display='flex'};
  el('pg back2 inv',l1,`<h3>Dress Code</h3><div>${d.dresscode}</div><div>${d.pria}</div><div>${d.wanita}</div>${pita}`);
  el('pg outfit',l2,`<img src="${d.fotoDresscode}" alt="Dresscode"><div class="nav">ketuk untuk lanjut</div>`);
  el('pg back2 inv',l2,`<h3>Rundown</h3><ul class="run">${d.rundown.map((r,i)=>`<li><svg viewBox="0 0 48 48">${ikon[i%4]}</svg><span>${r}</span></li>`).join('')}</ul><div class="nav">ketuk untuk menutup</div>`);
  el('pg inv',base,`${pita}<h3>${d.judulPenutup}</h3><div>${d.harapan}</div><div>${d.salam}</div><div class="nav">ketuk untuk menutup</div>`);
  const pgs=inner.querySelectorAll('.pg');
  inner.querySelectorAll('.inv').forEach(p=>p.insertAdjacentHTML('afterbegin','<i class="hati"></i><i class="hati bawah"></i>'));
  const pas=()=>pgs.forEach(p=>{let f=1;p.style.fontSize='';p.style.justifyContent='flex-start';
   while(p.scrollHeight>p.clientHeight+1&&f>.7){f-=.03;p.style.fontSize=f+'em'}p.style.justifyContent=''});
  pas();if(document.fonts)document.fonts.ready.then(pas);
  gsap.set(inner,{x:-P/2});
  const balik=(i,buka)=>{const l=leaves[i];busy=true;gsap.timeline({onComplete:()=>busy=false})
    .to(l,{rotationY:buka?-180:0,duration:1.1,ease:'power3.inOut'},0).set(l,{zIndex:buka?5+i:4-i},.55)};
  inner.onclick=()=>{if(busy||tl.isActive())return;
   if(step<3){if(!step)gsap.to(inner,{x:0,duration:1.1,ease:'power3.inOut'});balik(step,true);step++}
   else{busy=true;balik(2,false);gsap.delayedCall(.3,()=>balik(1,false));gsap.delayedCall(.6,()=>balik(0,false));gsap.to(inner,{x:-P/2,delay:.6,duration:1.1,ease:'power3.inOut'});gsap.delayedCall(1.9,simpan)}}}
 const small=Math.min(rect.width*.88/(buku?P:W),rect.height*.86/H),parts=env.querySelectorAll(':scope>:not(.card):not(.pin)');
 gsap.set(card,{scale:small});
 tl=gsap.timeline();
 tl.from(env,{y:-vh*.7,rotationZ:-12,duration:.7,ease:'power3.in'})
  .to(env,{y:12,rotationZ:2,duration:.14,ease:'power2.out'})
  .to(env,{y:0,rotationZ:0,duration:.7,ease:'elastic.out(1,.6)'})
  .addLabel('sealed')
  .to(q('.pin'),{scale:1.15,duration:.45,ease:'sine.inOut'})
  .to(q('.pin'),{x:60,y:90,rotation:160,autoAlpha:0,duration:.5,ease:'power3.in'})
  .to(q('.flap'),{rotationX:180,duration:.9,ease:'power3.inOut'},'-=.2')
  .set(q('.flap'),{zIndex:1},'-=.4')
  .to(card,{y:-rect.height*.82,duration:1,ease:'power2.inOut'})
  .to(parts,{y:vh,duration:.9,ease:'power3.in'})
  .to(card,{y:vh/2+10-rect.top-rect.height/2,scale:1,duration:1.2,ease:'power3.inOut'},'-=.75');}
document.querySelectorAll('.x').forEach(b=>b.onclick=()=>{if(b.parentNode.id=='letter'&&tl){tl.kill();busy=false}b.parentNode.classList.remove('on')});
const acts={
 cake(){lit=!lit;if(!lit){blow=0;toast('Huff… semoga harapanmu terkabul')}else toast('Lilin dinyalakan lagi')},
 photos(){$('#gallery').classList.add('on');$('#gallery').scrollTop=0},
 music:toggleMusic,
 surat(){read=true;openLetter(CONFIG.surat)},
 undangan(){read?openLetter(CONFIG.undangan):toast('Buka surat ucapan yang cream dulu ya')}};
const ray=new THREE.Raycaster();let down;
function hit(e){ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);
 const found=ray.intersectObjects(state=='door'?leaves:[room],true)[0];
 if(state=='door')return found?'door':null;
 for(let o=found&&found.object;o;o=o.parent)if(o.userData.act)return o.userData.act}
R.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];lastX=e.clientX});
R.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>12)return;
 if(state=='door')enter();else if(state=='tour')endTour();else if(state=='room'){const a=hit(e);if(a)acts[a]()}});
addEventListener('pointermove',e=>{if(e.buttons&&state=='room'){yaw=Math.max(-.45,Math.min(.45,yaw-(e.clientX-lastX)*.004));lastX=e.clientX}px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5;if(state=='room')R.domElement.style.cursor=hit(e)?'pointer':'default'});

function gabung(root,lewati){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),kel=new Map();
 (function cari(o){if(o!==root&&(lewati.includes(o)||o.userData.act))return;
  if(o.isMesh&&!o.isInstancedMesh&&!o.children.length&&!sway.includes(o)&&[roseGeo,leafGeo,bulbG].includes(o.geometry)){
   const k=o.geometry.uuid+o.material.uuid+o.castShadow;if(!kel.has(k))kel.set(k,[]);kel.get(k).push(o)}
  o.children.forEach(cari)})(root);
 kel.forEach(a=>{const m=new THREE.InstancedMesh(a[0].geometry,a[0].material,a.length);m.castShadow=a[0].castShadow;m.receiveShadow=true;m.frustumCulled=false;
  a.forEach((o,i)=>{m.setMatrixAt(i,new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));o.parent.remove(o)});root.add(m)})}
gabung(room,[]);gabung(door,leaves);leaves.forEach(l=>gabung(l,[]));
let lama='',segar=0;
let last=performance.now();
R.setAnimationLoop(now=>{const dt=Math.min((now-last)/1000,.05);last=now;clock+=dt;const k=1-Math.exp(-dt*1.7);
 // hentikan gambar 3D saat surat, galeri, atau kartu foto terbuka
 if(document.querySelector('.ov.on')||$('#kartu').style.display=='flex')return;
 if(state=='opening'){openT=Math.min(1,openT+dt/1.6);const o=openT*openT*(3-2*openT)*1.9;leaves[0].rotation.y=-o;leaves[1].rotation.y=o;goalPos.set(0,.3,2)}
 camPos.lerp(goalPos,k);look.lerp(goalLook,k);const a=state=='room'?yaw+px*.12+Math.sin(clock*.25)*.035:px*.06+Math.sin(clock*.3)*.02,c=Math.cos(a),n2=Math.sin(a);
 cam.position.set(camPos.x*c+camPos.z*n2,camPos.y-py*.3+Math.sin(clock*.5)*.05,camPos.z*c-camPos.x*n2);
 sway.forEach((m,i)=>m.scale.z=1+Math.sin(clock*1.3+i)*.18);
 fall.forEach((q,i)=>{q.position.y-=dt*(.25+i%5*.06);q.position.x+=Math.sin(clock+i)*dt*.25;q.rotation.x+=dt*(.5+i%3*.3);q.rotation.z+=dt*.4;if(q.position.y<-3)q.position.y=8});cam.lookAt(look);
 const f=1+Math.sin(clock*17)*.08+Math.sin(clock*29)*.05;
 if(lit){flame.visible=true;flame.scale.set(1,f,1);flame.rotation.z=Math.sin(clock*5)*.08;candle.intensity=1.4*f;glow.scale.setScalar(1.15*f)}
 else{blow+=dt;const b=Math.min(blow/.6,1);flame.visible=b<1;flame.rotation.z=-b*1.4;flame.scale.set((1-b)*(1+b),1-b,1-b);candle.intensity=1.4*(1-b)}
 smoke.forEach((s,i)=>{const t=blow-.35-i*.08,on=!lit&&t>0&&t<1.6;s.material.opacity=on?.55*(1-t/1.6):0;if(on){s.position.set(Math.sin(t*5+i)*.12*t,1.35+t*.8,-.5);s.scale.setScalar(1+t*1.5)}});
 halo.forEach((m,j)=>m.opacity=.82+Math.sin(clock*1.6+j*PI)*.18);
 if(playing)led.emissiveIntensity=1.4+Math.sin(clock*6)*.4;
 if(state=='tour'){tourT=Math.min(1,tourT+dt/26);const u=tourT*tourT*(3-2*tourT);pathP.getPoint(u,camPos);pathL.getPoint(u,look);cam.position.copy(camPos);cam.lookAt(look);if(tourT==1)endTour()}
 if(state+lit!=lama){lama=state+lit;segar=3}
 if(state=='opening'||segar>0){R.shadowMap.needsUpdate=true;segar--}
 composer?composer.render():R.render(scene,cam)});
