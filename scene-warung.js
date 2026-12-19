import * as THREE from 'three';
const W=540,H=960;
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'});
renderer.setSize(W,H);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
renderer.outputColorSpace=THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xcfe8f7,26,60);
const camera=new THREE.PerspectiveCamera(40,W/H,0.1,200);
const sun=new THREE.DirectionalLight(0xffe3b0,3.15);sun.position.set(8,11,7);sun.castShadow=true;
sun.shadow.mapSize.set(512,512);sun.shadow.camera.left=-13;sun.shadow.camera.right=13;sun.shadow.camera.top=13;sun.shadow.camera.bottom=-13;sun.shadow.bias=-0.0004;
scene.add(sun);const hemi=new THREE.HemisphereLight(0xd8ecff,0xa8845a,1.0);scene.add(hemi);
const fill=new THREE.DirectionalLight(0xffe6c4,0.55);fill.position.set(-6,5,9);scene.add(fill);
const lampLight=new THREE.PointLight(0xffb45e,0,14,1.6);lampLight.position.set(0,3,2); // tidak ditambah ke scene: hemat swiftshader, glow dari emissive lampu
const bolt={intensity:0};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const _matCache=new Map();const M=(c,r=0.72)=>{const k=c+'|'+r;if(!_matCache.has(k))_matCache.set(k,new THREE.MeshStandardMaterial({color:c,roughness:r}));return _matCache.get(k);};
function mesh(geo,c,x=0,y=0,z=0,r=0.72){const m=new THREE.Mesh(geo,M(c,r));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const _geoCache=new Map();const _geo=(k,make)=>{if(!_geoCache.has(k))_geoCache.set(k,make());return _geoCache.get(k);};
const box=(w,h,d,c,x,y,z)=>mesh(_geo(`b${w},${h},${d}`,()=>new THREE.BoxGeometry(w,h,d)),c,x,y,z);
const sph=(r,c,x,y,z,sx=1,sy=1,sz=1)=>{const m=mesh(_geo(`s${r}`,()=>new THREE.SphereGeometry(r,20,14)),c,x,y,z);m.scale.set(sx,sy,sz);return m;};
const cyl=(rt,rb,h,c,x,y,z,seg=20)=>mesh(_geo(`c${rt},${rb},${h},${seg}`,()=>new THREE.CylinderGeometry(rt,rb,h,seg)),c,x,y,z);
const cone=(r,h,c,x,y,z,seg=20)=>mesh(_geo(`k${r},${h},${seg}`,()=>new THREE.ConeGeometry(r,h,seg)),c,x,y,z);
const cap3=(r,len,c,x,y,z)=>mesh(_geo(`a${r},${len}`,()=>new THREE.CapsuleGeometry(r,len,5,12)),c,x,y,z);

// ===== v6: tekstur prosedural detail (daun asli, genteng, papan, tanah berbatu) =====
function canvasTex(w,h,draw,rx=1,ry=1){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 draw(cv.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);
 t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=1;return t;
}
let leafTexCache=null;
function leafClusterTex(){
 if(leafTexCache)return leafTexCache;
 leafTexCache=canvasTex(128,128,(g)=>{
  g.clearRect(0,0,128,128);
  for(let i=0;i<70;i++){
   const x=10+rnd()*108,y=10+rnd()*108,len=17+rnd()*23,wid=len*0.34,a=rnd()*Math.PI*2;
   const greens=['#2e6b27','#3c8433','#4c9a3e','#5cab4a','#357a2c','#6bb657'];
   g.save();g.translate(x,y);g.rotate(a);
   const gr=g.createLinearGradient(0,-len/2,0,len/2);
   gr.addColorStop(0,greens[i%6]);gr.addColorStop(1,greens[(i+2)%6]);
   g.fillStyle=gr;g.beginPath();
   g.moveTo(0,-len/2);g.quadraticCurveTo(wid,0,0,len/2);g.quadraticCurveTo(-wid,0,0,-len/2);g.fill();
   g.strokeStyle='rgba(20,60,18,.55)';g.lineWidth=1.6;
   g.beginPath();g.moveTo(0,-len/2);g.lineTo(0,len/2);g.stroke();
   g.restore();
  }
 });
 return leafTexCache;
}
let leafMatCache=null;
function leafMat(tint=0xffffff){
 return new THREE.MeshStandardMaterial({map:leafClusterTex(),color:tint,alphaTest:0.5,side:THREE.DoubleSide,roughness:0.92});
}
// tajuk pohon dari kartu daun bertekstur mengikuti bentuk tajuk nyata (bukan bola)
function leafCanopy(rx,ry,rz,count,cardScale,tint=0xffffff){count=Math.round(count*0.45);cardScale*=1.18;
 const geo=new THREE.PlaneGeometry(1,1);
 const inst=new THREE.InstancedMesh(geo,leafMat(tint),count);
 const d=new THREE.Object3D();
 for(let i=0;i<count;i++){
  const th=rnd()*Math.PI*2, ph=Math.acos(2*rnd()-1), rr=0.55+0.45*Math.pow(rnd(),0.6);
  d.position.set(Math.sin(ph)*Math.cos(th)*rx*rr,Math.cos(ph)*ry*rr,Math.sin(ph)*Math.sin(th)*rz*rr);
  d.rotation.set(rnd()*Math.PI,rnd()*Math.PI,rnd()*Math.PI);
  const sc=cardScale*(0.75+rnd()*0.6);d.scale.set(sc,sc,sc);
  d.updateMatrix();inst.setMatrixAt(i,d.matrix);
 }
 inst.castShadow=false;inst.receiveShadow=true;return inst;
}
function tileTex(base='#b34a2e',dark='#8a3520',light='#c95f3a'){
 return canvasTex(256,256,(g)=>{
  g.fillStyle=dark;g.fillRect(0,0,256,256);
  const rows=6,cols=6,rw=256/cols,rh=256/rows;
  for(let r=0;r<rows;r++)for(let c=-1;c<cols+1;c++){
   const x=c*rw+(r%2?rw/2:0),y=r*rh;
   const gr=g.createLinearGradient(x,y,x+rw,y);
   gr.addColorStop(0,dark);gr.addColorStop(0.45,light);gr.addColorStop(0.62,base);gr.addColorStop(1,dark);
   g.fillStyle=gr;g.beginPath();
   g.moveTo(x,y);g.lineTo(x+rw,y);g.lineTo(x+rw,y+rh*0.82);
   g.arc(x+rw/2,y+rh*0.82,rw/2,0,Math.PI);g.lineTo(x,y);g.fill();
   g.strokeStyle='rgba(60,20,10,.5)';g.lineWidth=2;g.stroke();
  }
 },3,2);
}
function plankTex(base='#e8dcc0',line='rgba(120,90,55,.55)'){
 return canvasTex(256,256,(g)=>{
  g.fillStyle=base;g.fillRect(0,0,256,256);
  for(let i=0;i<7;i++){const x=i*37;
   g.fillStyle=`rgba(255,255,255,${0.03+rnd()*0.05})`;g.fillRect(x,0,37,256);
   g.fillStyle=line;g.fillRect(x,0,2.5,256);
   for(let k=0;k<9;k++){g.strokeStyle='rgba(140,105,60,.28)';g.lineWidth=1.2;
    g.beginPath();const gx=x+5+rnd()*28;g.moveTo(gx,0);
    g.bezierCurveTo(gx+3,80,gx-3,170,gx+2,256);g.stroke();}
  }
 },2,1);
}
function texMesh(geo,tex,x=0,y=0,z=0,rough=0.92){
 const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:tex,roughness:rough}));
 m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;
}


function skyDome(top,bottom){
 const cv=document.createElement('canvas');cv.width=16;cv.height=256;const g=cv.getContext('2d');
 const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,top);gr.addColorStop(0.55,bottom);gr.addColorStop(1,bottom);
 g.fillStyle=gr;g.fillRect(0,0,16,256);
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;
 return new THREE.Mesh(new THREE.SphereGeometry(70,24,16),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false}));
}
function groundTex(base,speck1,speck2,cracks=false){
 const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');
 g.fillStyle=base;g.fillRect(0,0,512,512);
 for(let i=0;i<5200;i++){g.fillStyle=rnd()<0.5?speck1:speck2;g.globalAlpha=0.25+rnd()*0.5;
  g.fillRect(rnd()*256,rnd()*256,1+rnd()*3,1+rnd()*2);}
 g.globalAlpha=1;
 for(let i=0;i<420;i++){const x=rnd()*256,y=rnd()*256,r=1+rnd()*3;
  g.fillStyle=rnd()<0.5?'rgba(255,250,235,.5)':'rgba(70,55,35,.4)';
  g.beginPath();g.ellipse(x,y,r,r*0.65,rnd()*3,0,7);g.fill();}
 for(let i=0;i<260;i++){g.strokeStyle='rgba(60,90,40,.4)';g.lineWidth=1.4;
  const x=rnd()*512,y=rnd()*512;g.beginPath();g.moveTo(x,y);
  g.quadraticCurveTo(x+3,y-7,x+7,y-11);g.stroke();}
 if(cracks){g.strokeStyle='rgba(110,78,40,.75)';g.lineWidth=3;
  for(let i=0;i<26;i++){let x=rnd()*256,y=rnd()*256;g.beginPath();g.moveTo(x,y);
   for(let s=0;s<5;s++){x+=(rnd()-0.5)*65;y+=(rnd()-0.5)*65;g.lineTo(x,y);}g.stroke();}}
 const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(7,7);t.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.CircleGeometry(60,44),new THREE.MeshStandardMaterial({map:t,roughness:1}));
 m.rotation.x=-Math.PI/2;m.receiveShadow=true;return m;
}
function dirtPath(w=2.4,len=26,c=0xb08a5c){
 const cv=document.createElement('canvas');cv.width=256;cv.height=512;const g=cv.getContext('2d');
 g.fillStyle='#'+c.toString(16).padStart(6,'0');g.fillRect(0,0,256,512);
 for(let i=0;i<2600;i++){g.fillStyle=rnd()<0.5?'rgba(120,88,50,.5)':'rgba(214,182,130,.5)';
  g.fillRect(rnd()*256,rnd()*512,2+rnd()*5,2+rnd()*4);}
 for(let i=0;i<520;i++){const x=rnd()*256,y=rnd()*512,r=2.5+rnd()*6;
  g.fillStyle=rnd()<0.55?'rgba(232,220,196,.75)':'rgba(105,80,52,.65)';
  g.beginPath();g.ellipse(x,y,r,r*0.62,rnd()*3,0,7);g.fill();
  g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(x-r*0.3,y-r*0.25,r*0.45,r*0.28,0,0,7);g.fill();}
 g.fillStyle='rgba(90,64,36,.30)';g.fillRect(38,0,26,512);g.fillRect(192,0,26,512);
 const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,5);t.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,len),new THREE.MeshStandardMaterial({map:t,roughness:1,transparent:true,opacity:0.96}));
 m.rotation.x=-Math.PI/2;m.position.y=0.015;m.receiveShadow=true;return m;
}
function grassTufts(g,n=90,area=11,c1=0x4c9440,c2=0x6db354){n=Math.round(n*0.55);
 const bladeTex=canvasTex(128,128,(gg)=>{
  gg.clearRect(0,0,128,128);
  for(let i=0;i<26;i++){const x=8+rnd()*112,h=55+rnd()*68,bend=(rnd()-0.5)*36;
   gg.strokeStyle=['#3e8434','#55a047','#6db354','#2f6e2a'][i%4];gg.lineWidth=3.4;gg.lineCap='round';
   gg.beginPath();gg.moveTo(x,128);gg.quadraticCurveTo(x+bend*0.3,128-h*0.6,x+bend,128-h);gg.stroke();}
 });
 const geo=new THREE.PlaneGeometry(0.5,0.34);
 geo.translate(0,0.16,0);
 const mat=new THREE.MeshStandardMaterial({map:bladeTex,alphaTest:0.45,side:THREE.DoubleSide,roughness:0.95});
 const inst=new THREE.InstancedMesh(geo,mat,n*2);
 const d=new THREE.Object3D();
 for(let i=0;i<n;i++){const x=(rnd()-0.5)*area*2,z=-6+rnd()*11,sc=0.65+rnd()*0.8,ry=rnd()*Math.PI;
  for(let k=0;k<2;k++){d.position.set(x,0,z);d.rotation.set(0,ry+k*Math.PI/2,0);d.scale.set(sc,sc,sc);
   d.updateMatrix();inst.setMatrixAt(i*2+k,d.matrix);}}
 inst.receiveShadow=true;g.add(inst);
}
function flowers(g,n=26){
 const cols=[0xff7d9c,0xffd94d,0xffffff,0xff9a5c];
 for(let i=0;i<n;i++){const x=(rnd()-0.5)*13,z=-5+rnd()*9;
  g.add(cyl(0.02,0.02,0.3,0x3e7d32,x,0.15,z,6));
  const f=sph(0.085,cols[i%4],x,0.34,z);f.castShadow=false;g.add(f);}
}
function clouds(g,n=5,y=10.5){
 const list=[];
 for(let i=0;i<n;i++){const cl=new THREE.Group();
  const cm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.94,fog:false});
  [[0,0,0,1.25],[1.15,0.12,0,0.9],[-1.1,0.08,0,0.85],[0.45,0.42,0,0.8]].forEach(p=>{
   const s=new THREE.Mesh(new THREE.SphereGeometry(p[3],20,14),cm);
   s.position.set(p[0],p[1],p[2]);s.scale.y=0.52;cl.add(s);});
  cl.position.set(-15+i*7.5+rnd()*2,y+rnd()*2.2,-20-rnd()*7);cl.userData.x0=cl.position.x;
  g.add(cl);list.push(cl);}
 return list;
}
function hills(g,c=0x7fae6b){
 [[-15,-26,11,4.6],[2,-30,15,6],[16,-25,10,4]].forEach(p=>{
  const h=sph(p[2],c,p[0],-p[2]+p[3],p[1],1,1,0.55);h.castShadow=false;h.receiveShadow=false;g.add(h);});
}

function fence(g,x0,x1,z){
 for(let x=x0;x<=x1;x+=0.95){
  g.add(cyl(0.055,0.065,1.05,0x8aa653,x,0.52,z,10));
  g.add(cyl(0.062,0.062,0.07,0x6d8a3e,x,0.78,z,10));
  g.add(cyl(0.062,0.062,0.07,0x6d8a3e,x,0.34,z,10));}
 [0.82,0.52,0.24].forEach(y=>{
  const rail=cyl(0.038,0.038,x1-x0+0.5,0xa8b86a,(x0+x1)/2,y,z-0.03,10);
  rail.rotation.z=Math.PI/2;g.add(rail);});
}
function textPlane(txt,w,h,bg,fg,fs=96,border='#8a5a33'){
 const cv=document.createElement('canvas');cv.width=640;cv.height=Math.round(640*h/w);const g=cv.getContext('2d');
 g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);
 g.strokeStyle=border;g.lineWidth=14;g.strokeRect(7,7,cv.width-14,cv.height-14);
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
 const lines=txt.split('\n');
 g.font=`900 ${fs}px 'Noto Sans',sans-serif`;
 const maxW=Math.max(...lines.map(L=>g.measureText(L).width));
 if(maxW>cv.width-56){fs=Math.floor(fs*(cv.width-56)/maxW);g.font=`900 ${fs}px 'Noto Sans',sans-serif`;}
 lines.forEach((L,i)=>g.fillText(L,cv.width/2,cv.height/2+(i-(lines.length-1)/2)*fs*1.18));
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=1;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:0.85}));
 m.castShadow=true;return m;
}




function poseWalk(c,t,speed=5.4,amp=1){
 if(amp<0.02)return;
 const u=c.userData,ph=t*speed;
 const shaped=v=>Math.sign(v)*Math.pow(Math.abs(v),0.75);
 const w=shaped(Math.sin(ph)),wLag=shaped(Math.sin(ph-0.65)),wHead=Math.sin(ph-1.1);
 u.legL.rotation.x=w*0.98*amp;u.legR.rotation.x=-w*0.98*amp;
 u.legL.rotation.z=0.045*amp;u.legR.rotation.z=-0.045*amp;
 u.armL.rotation.x=-wLag*0.92*amp;u.armR.rotation.x=wLag*0.92*amp;
 u.armL.rotation.z=-0.34-Math.max(0,w)*0.14*amp;u.armR.rotation.z=0.34+Math.max(0,-w)*0.14*amp;
 if(u.elbowL){u.elbowL.rotation.x=-0.5-Math.max(0,-wLag)*0.75*amp;u.elbowR.rotation.x=-0.5-Math.max(0,wLag)*0.75*amp;
  u.elbowL.rotation.z=0.3;u.elbowR.rotation.z=-0.3;}
 u.torso.rotation.z=w*0.1*amp;u.torso.rotation.x=(0.17+Math.sin(ph*2)*0.045)*amp;
 u.torso.rotation.y=wLag*0.17*amp;
 u.torso.position.x=w*0.045*amp;
 u.headG.rotation.z=-wHead*0.075*amp;u.headG.rotation.y=wHead*0.1*amp;
 u.headG.rotation.x=(Math.sin(ph*2-0.8)*0.06-0.04)*amp;
 const bob=(0.5-0.5*Math.cos(ph*2))*0.11*amp;
 c.position.y=(c.userData.baseY||0)+bob;
 u.torso.scale.y=1-Math.max(0,Math.cos(ph*2))*0.035*amp;
 c.rotation.z=w*0.035*amp;
}
function durian(r=0.32){
 const g=new THREE.Group();
 g.add(sph(r,0x86a83a,0,0,0,1,1.18,1));
 const N=72,inst=new THREE.InstancedMesh(new THREE.ConeGeometry(r*0.2,r*0.52,7),M(0x67852c,0.85),N);
 const d=new THREE.Object3D(),up=new THREE.Vector3(0,1,0);
 for(let i=0;i<N;i++){const th=i*2.39996,ph=Math.acos(1-2*(i+0.5)/N);
  const dir=new THREE.Vector3(Math.sin(ph)*Math.cos(th),Math.cos(ph)*1.18,Math.sin(ph)*Math.sin(th)).normalize();
  d.position.copy(dir).multiplyScalar(r*1.02);
  d.quaternion.setFromUnitVectors(up,dir);d.updateMatrix();inst.setMatrixAt(i,d.matrix);}
 inst.castShadow=true;g.add(inst);
 g.add(cyl(0.035,0.05,r*0.75,0x6b4a2a,0,r*1.42,0,8));
 return g;
}
const leafBall=(r,c,x,y,z)=>sph(r,c,x,y,z,1,0.82,1);





const shots=[];
const ASSETS={};const CAT={};
function cup(x,y,z){
 const c=new THREE.Group();
 c.add(cyl(0.17,0.125,0.44,0xffffff,0,0.22,0,18));
 c.add(sph(0.175,0xf7c948,0,0.48,0));
 c.add(sph(0.11,0xffe9a8,0.05,0.6,0.03));
 const straw=cyl(0.028,0.028,0.52,0xc22e2e,0.11,0.62,0,8);straw.rotation.z=-0.22;c.add(straw);
 c.position.set(x,y,z);return c;
}
const bananaLeafMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:0.82,emissive:0x2a5c22,emissiveIntensity:0.5});
function bananaLeaf(len,wid,phase){
 const geo=new THREE.PlaneGeometry(1,1,10,20);
 const pos=geo.attributes.position,cols=[];
 const cDark=new THREE.Color(0x3a8f3c),cLight=new THREE.Color(0x63c455),cMid=new THREE.Color(0x8fce6a),tmp=new THREE.Color();
 const spineY=t=>len*(0.95*t-1.08*t*t),spineZ=t=>len*0.88*t;
 for(let v=0;v<pos.count;v++){
  const xn=pos.getX(v)*2,t=pos.getY(v)+0.5;
  let wf=Math.pow(Math.sin(Math.PI*Math.min(1,0.06+0.94*t)),0.68);
  if(t>0.88)wf*=Math.max(0.06,1-(t-0.88)/0.12*0.94);
  const px=xn*wid*0.5*wf;
  const py=spineY(t)-Math.abs(xn)*wid*0.17*wf+Math.sin(t*20+phase)*0.014*Math.abs(xn);
  const pz=spineZ(t)+Math.abs(xn)*0.025*wf;
  pos.setXYZ(v,px,py,pz);
  tmp.copy(xn<0?cDark:cLight);
  tmp.lerp(cMid,Math.max(0,1-Math.abs(xn)*3.2)*0.75);
  const stripe=0.94+0.06*Math.sin(t*46+phase);
  cols.push(tmp.r*stripe,tmp.g*stripe,tmp.b*stripe);
 }
 geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
 geo.computeVertexNormals();
 const g=new THREE.Group();
 const leaf=new THREE.Mesh(geo,bananaLeafMat);leaf.castShadow=false;leaf.receiveShadow=true;g.add(leaf);
 const pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push(new THREE.Vector3(0,spineY(t)+0.012,spineZ(t)));}
 const rib=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,0.027,6),M(0x8fce6a,0.8));
 rib.castShadow=true;g.add(rib);
 const pet=cyl(0.028,0.04,0.3,0x7fbf57,0,-0.02,-0.05,10);pet.rotation.x=Math.PI/2-0.35;g.add(pet);
 return g;
}
// ===== v3: iterasi mendekati referensi Siasat (builder baru, scene v6 & aset lama tidak diubah) =====
// Ciri referensi: kepala besar bulat lebar, wajah datar (mata setengah kelopak, hidung kecil,
// mulut kecil / tertawa terbuka), rambut sapuan menutup dahi, badan silinder panjang,
// lengan kurus kulit bersela dari badan dengan siku menekuk, kaki kurus panjang.

// ---------- KARAKTER v3 ----------
function faceV3(expr,skin,hairC,female=false){
 const g=new THREE.Group();
 const dark=0x201812;
 [-0.24,0.24].forEach(x=>{
  if(expr==='capek'){
   // mata tertutup melengkung ke atas seperti referensi tertawa
   const t=new THREE.Mesh(new THREE.TorusGeometry(0.095,0.028,8,22,Math.PI),M(dark,0.6));
   t.position.set(x,0.02,0.565);t.rotation.z=Math.PI;t.castShadow=false;g.add(t);
  }else{
   // mata oval putih, pupil di bawah, kelopak atas menutup separuh (datar, mengantuk santai)
   const w=sph(0.115,0xffffff,x,0.0,0.545,0.92,1.12,0.42);w.castShadow=false;g.add(w);
   const pu=sph(0.052,dark,x,-0.045,0.6,1,1.15,0.45);pu.castShadow=false;g.add(pu);
   const hl=sph(0.016,0xffffff,x+0.02,-0.02,0.63);hl.material=new THREE.MeshBasicMaterial({color:0xffffff});g.add(hl);
   const lid=sph(0.12,skin,x,0.085,0.55,0.98,0.72,0.45);lid.castShadow=false;g.add(lid);
   const line=new THREE.Mesh(new THREE.TorusGeometry(0.105,0.017,8,22,Math.PI),M(dark,0.6));
   line.position.set(x,0.028,0.6);line.castShadow=false;g.add(line);
   if(female){for(let i=0;i<3;i++){const lash=cap3(0.011,0.05,dark,x+(x<0?-1:1)*(0.09+i*0.012),0.045-i*0.035,0.585);
    lash.rotation.z=(x<0?1:-1)*(0.9-i*0.25);lash.castShadow=false;g.add(lash);}}
  }
  // alis tipis melengkung
  const brow=new THREE.Mesh(new THREE.TorusGeometry(0.1,0.02,8,20,Math.PI*0.85),M(hairC,0.7));
  brow.position.set(x,0.21,0.575);brow.rotation.z=Math.PI*0.075+(expr==='sedih'?(x<0?-0.5:0.5):expr==='kaget'?(x<0?0.25:-0.25):0);if(expr==='kaget')brow.position.y=0.27;brow.castShadow=false;g.add(brow);
 });
 // hidung kecil bulat, lebih terang dari kulit
 g.add(sph(0.068,0xc98a5a,0,-0.14,0.6,1,0.92,0.8));
 if(expr==='senang'||expr==='semangat'){
  // mulut tertawa terbuka: gelap, gigi atas, lidah
  const mo=sph(0.145,0x5e2418,0,-0.32,0.545,1.55,0.95,0.42);mo.castShadow=false;g.add(mo);
  const teeth=box(0.3,0.055,0.03,0xffffff,0,-0.255,0.6);teeth.castShadow=false;g.add(teeth);
  const tongue=sph(0.085,0xd96a6a,0,-0.385,0.585,1.35,0.55,0.4);tongue.castShadow=false;g.add(tongue);
 }else if(expr==='kaget'){
  const mo=sph(0.075,0x5e2418,0,-0.3,0.56,0.9,1.2,0.45);mo.castShadow=false;g.add(mo);
 }else{
  const t=new THREE.Mesh(new THREE.TorusGeometry(0.09,0.022,8,22,Math.PI*0.8),M(0x6b3220,0.6));
  const frown=(expr==='sedih'||expr==='capek');
  t.position.set(0,frown?-0.36:-0.26,0.585);t.rotation.z=frown?Math.PI*0.1:Math.PI+Math.PI*0.1;t.castShadow=false;g.add(t);
 }
 return g;
}
function hairV3(style,hairC){
 const g=new THREE.Group();
 // tudung rambut utama menutup atas+belakang kepala
 const cap=sph(0.66,hairC,0,0.16,-0.09,1.04,0.92,0.98);g.add(cap);
 if(style==='sapuan'){
  // poni sapuan miring menutup dahi seperti referensi
  const fringe=sph(0.56,hairC,0.1,0.46,0.28,1.12,0.5,0.78);fringe.rotation.z=-0.16;g.add(fringe);
  const side=sph(0.3,hairC,-0.52,0.12,0.16,0.62,1.05,0.9);g.add(side);
  for(let i=-1;i<=1;i++){const spike=cone(0.055,0.16,hairC,i*0.22+0.05,0.72,-0.02,8);
   spike.rotation.z=i*0.3;g.add(spike);}
 }else if(style==='cepak'){
  const top=sph(0.64,hairC,0,0.3,-0.04,1.02,0.72,0.96);g.add(top);
 }else if(style==='sanggul'){
  const fringe=sph(0.56,hairC,0,0.4,0.26,1.1,0.52,0.78);g.add(fringe);
  g.add(sph(0.24,hairC,0,0.62,-0.42,1,0.95,1)); // sanggul
  [-0.58,0.58].forEach(x=>g.add(sph(0.2,hairC,x,-0.05,-0.02,0.55,1.5,0.85))); // rambut sisi panjang
 }else if(style==='peci'){
  const peci=cyl(0.5,0.56,0.34,0x22242a,0,0.52,-0.02,26);peci.scale.z=0.92;g.add(peci);
  const top=sph(0.5,0x22242a,0,0.68,-0.02,1,0.32,0.92);g.add(top);
 }else if(style==='topi'){
  const crown=sph(0.6,0x2e6da8,0,0.34,-0.05,1.02,0.72,0.96);g.add(crown);
  const brim=cyl(0.42,0.46,0.05,0x245a8c,0,0.3,0.52,24);brim.scale.set(1,1,1.25);g.add(brim);
 }
 return g;
}
function characterV3(o={}){
 const shirt=o.shirt??0xf2762e,pants=o.pants??0x274b73,skin=o.skin??0xb57748,hairC=o.hair??0x1c1c22;
 const g=new THREE.Group();
 // kaki kurus panjang
 const legs={};
 [-1,1].forEach(side=>{
  const lg=new THREE.Group();lg.position.set(0.19*side,1.08,0);legs[side<0?'L':'R']=lg;
  lg.add(cap3(0.095,0.78,pants,0,-0.48,0));
  if(o.skirt){
   const shoe=sph(0.13,0x8a4a3a,0,-0.98,0.09,0.9,0.5,1.5);lg.add(shoe);
  }else{
   const shoe=new THREE.Group();shoe.position.set(0,-1.0,0.06);
   shoe.add(sph(0.14,o.shoe??0xf5f0e6,0,0.02,0.07,0.95,0.58,1.55));
   shoe.add(box(0.25,0.045,0.44,o.sole??0xc22e2e,0,-0.055,0.08));
   lg.add(shoe);
  }
  g.add(lg);
 });
 if(o.skirt){
  const sk=cyl(0.42,0.62,0.72,o.skirt,0,1.18,0,26);sk.scale.z=0.82;g.add(sk);
 }
 // badan silinder panjang, sedikit menyempit ke bahu
 const torso=new THREE.Group();torso.position.set(0,1.02,0);g.add(torso);
 const body=cyl(0.44,0.5,1.12,shirt,0,0.56,0,30);body.scale.z=0.8;torso.add(body);
 torso.add(sph(0.44,shirt,0,1.1,0,1.06,0.52,0.82));
 torso.add(sph(0.5,shirt,0,0.02,0,1,0.45,0.8));
 if(o.stripe!==null){
  const band=cyl(0.475,0.49,0.2,o.stripe??0x8a2f3a,0,0.68,0,30);band.scale.z=0.81;torso.add(band);
  const band2=cyl(0.49,0.5,0.075,0xf5f0e6,0,0.535,0,30);band2.scale.z=0.81;torso.add(band2);
 }
 if(o.hoodie){
  torso.add(box(0.035,1.0,0.03,0x333333,0,0.55,0.395));
  [-0.1,0.1].forEach(x=>{const str=cyl(0.02,0.02,0.46,0x2b2b30,x,0.82,0.41,8);
   str.rotation.z=x*0.55;torso.add(str);torso.add(sph(0.032,0xf5f0e6,x*1.3,0.58,0.42));});
  const pocket=box(0.46,0.22,0.045,shirt,0,0.2,0.39);torso.add(pocket);
  const collar=new THREE.Mesh(new THREE.TorusGeometry(0.22,0.055,12,28),M(shirt,0.8));
  collar.position.set(0,1.16,0);collar.rotation.x=Math.PI/2;collar.castShadow=true;torso.add(collar);
 }
 if(o.buttons){for(let i=0;i<4;i++)torso.add(sph(0.032,0xf5f0e6,0,0.95-i*0.22,0.4));}
 if(o.emblem){
  const emb=new THREE.Group();emb.position.set(0.24,0.92,0.38);
  emb.add(sph(0.085,0x7a9a2e,0,0,0,1,1.15,0.4));
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;
   const sp=cone(0.02,0.05,0x5d7a22,Math.cos(a)*0.085,Math.sin(a)*0.1,0.02,8);
   sp.rotation.z=a-Math.PI/2;emb.add(sp);}
  torso.add(emb);
 }
 // lengan kurus kulit, bahu bersela dari badan, siku menekuk
 function arm(side,pose){
  const ag=new THREE.Group();ag.position.set(0.56*side,1.02,0.02);
  // lengan baju pendek
  const sleeve=cyl(0.115,0.135,0.3,shirt,0.05*side,-0.1,0,16);sleeve.rotation.z=0.35*side;ag.add(sleeve);
  ag.add(sph(0.115,shirt,0,0.03,0,1.1,0.9,1));
  // lengan atas kulit kurus
  const upper=cap3(0.062,0.34,skin,0.13*side,-0.32,0);upper.rotation.z=0.32*side;ag.add(upper);
  const elbow=new THREE.Group();elbow.position.set(0.2*side,-0.52,0);ag.add(elbow);
  elbow.add(sph(0.062,skin,0,0,0));
  elbow.add(cap3(0.056,0.34,skin,0,-0.22,0));
  elbow.add(sph(0.095,skin,0,-0.47,0.01,0.9,1.1,0.9));
  elbow.add(sph(0.048,skin,0.065*side,-0.42,0.055));
  if(pose==='pinggang'){
   ag.rotation.z=0.78*side;
   elbow.rotation.z=-2.05*side;elbow.rotation.x=-0.12;
  }else if(pose==='lambai'){
   ag.rotation.z=2.5*side;elbow.rotation.z=-0.5*side;
  }else{
   ag.rotation.z=0.2*side;
   elbow.rotation.z=-0.3*side;elbow.rotation.x=-0.18;
  }
  ag.userData.elbow=elbow;torso.add(ag);return ag;
 }
 const armL=arm(-1,o.pose),armR=arm(1,o.pose);
 // leher pendek + kepala besar bulat lebar
 torso.add(cyl(0.17,0.21,0.34,skin,0,1.28,0,20));
 const headG=new THREE.Group();headG.position.set(0,1.38,0);torso.add(headG);
 headG.add(sph(0.63,skin,0,0.42,0,1.06,0.98,0.92));
 [-0.63,0.63].forEach(x=>headG.add(sph(0.11,skin,x,0.4,0,0.5,0.8,0.75)));
 const hair=hairV3(o.hairStyle||'sapuan',hairC);hair.position.y=0.42;headG.add(hair);
 const faces={};
 ['netral','senang','sedih','capek','semangat','kaget'].forEach(e=>{
  faces[e]=faceV3(e,skin,hairC,o.female);faces[e].visible=false;faces[e].position.y=0.42;headG.add(faces[e]);});
 const exprMap={smile:'senang',big:'semangat',sad:'sedih',flat:'netral',open:'kaget'};
 function setExpr(name){const key=exprMap[name]||name;
  Object.entries(faces).forEach(([k,f])=>f.visible=(k===key));}
 setExpr(o.expr||'netral');
 if(o.scale)g.scale.setScalar(o.scale);
 if(o.width)g.scale.x*=o.width;
 g.userData={armL,armR,elbowL:armL.userData.elbow,elbowR:armR.userData.elbow,
  legL:legs.L,legR:legs.R,headG,torso,setExpr,faces,HEAD_Y:1.38};
 return g;
}
ASSETS['dimas-depan-v3']=()=>characterV3({shirt:0xf2762e,stripe:0x8a2f3a,pants:0x1f6f6b,hoodie:true,emblem:true,expr:'netral'});
ASSETS['dimas-pinggang-v3']=()=>characterV3({shirt:0xf2762e,stripe:0x8a2f3a,pants:0x1f6f6b,hoodie:true,emblem:true,expr:'senang',pose:'pinggang'});
ASSETS['teman-biru-v3']=()=>characterV3({shirt:0x3f7fbf,stripe:null,pants:0x3a3a44,skin:0xa0683c,hairStyle:'topi',expr:'senang',pose:'pinggang',shoe:0x2b2b30,sole:0xf5f0e6,scale:1.03});
ASSETS['teman-hijau-v3']=()=>characterV3({shirt:0x2e7d5b,stripe:0xffd94d,pants:0x5b4632,skin:0x8a5a34,hairStyle:'cepak',expr:'senang',pose:'pinggang',shoe:0x2b2b30,sole:0xf5f0e6,scale:0.96,width:1.08});
ASSETS['pembeli-pink-v3']=()=>characterV3({shirt:0xd96a9b,stripe:null,pants:0xc98a5a,skin:0xc98a5a,hair:0x2b1a12,hairStyle:'sanggul',female:true,skirt:0x8a4a6e,buttons:true,expr:'senang',scale:0.95});
ASSETS['penduduk-ungu-v3']=()=>characterV3({shirt:0x8a5fc0,stripe:null,pants:0x333344,skin:0x9a6538,hairStyle:'peci',expr:'netral',shoe:0x2b2b30,sole:0xf5f0e6,width:1.12});
['dimas-depan-v3','dimas-pinggang-v3','teman-biru-v3','teman-hijau-v3','pembeli-pink-v3','penduduk-ungu-v3']
 .forEach(n=>CAT[n]='karakter');

// ---------- BANGUNAN v3 ----------
function tileTexV3(rx=6,ry=3){
 const t=tileTex('#b34a2e','#7e2f1c','#cf6a42');t.repeat.set(rx,ry);return t;
}
function gableRoofV3(w,d,h,tex){
 // atap pelana: dua bidang miring bertekstur genteng + bubungan + lis tepi bergelombang
 const g=new THREE.Group();
 const slope=Math.hypot(w/2,h),ang=Math.atan2(h,w/2);
 [-1,1].forEach(s=>{
  const p=texMesh(new THREE.BoxGeometry(slope+0.25,0.09,d+0.35),tex,s*w/4,h/2,0);
  p.rotation.z=-s*ang;g.add(p);
  // ujung genteng bergelombang di tepi bawah (depan terlihat dari kamera miring)
  for(let i=0;i<Math.round(d/0.32);i++){
   const gt=cyl(0.085,0.085,0.3,0xa83c26,s*(w/2+0.08),0.02,-d/2+0.18+i*0.32,8);
   gt.rotation.z=Math.PI/2;g.add(gt);}
 });
 const ridge=cyl(0.11,0.11,d+0.4,0x8a3520,0,h+0.05,0,10);ridge.rotation.x=Math.PI/2;g.add(ridge);
 return g;
}
function bambooPostV3(x,y,z,h,r=0.09){
 const g=new THREE.Group();g.position.set(x,y,z);
 g.add(cyl(r,r*1.1,h,0x8aa653,0,h/2,0,12));
 for(let i=1;i<Math.floor(h/0.62);i++)g.add(cyl(r*1.14,r*1.14,0.07,0x6d8a3e,0,i*0.62,0,12));
 return g;
}
function posRondaV3(){
 const g=new THREE.Group();
 // platform papan kayu di atas balok
 g.add(texMesh(new THREE.BoxGeometry(4.2,0.18,3.1),plankTex('#b07a3e'),0,0.72,0));
 g.add(texMesh(new THREE.BoxGeometry(4.2,0.55,3.1),plankTex('#8a5f33'),0,0.36,0));
 for(let i=0;i<9;i++)g.add(box(0.06,0.5,0.05,0x64431f,-1.9+i*0.475,0.36,1.57));
 // tiang bambu 4 sudut + 2 tengah belakang
 [[-1.95,-1.4],[1.95,-1.4],[-1.95,1.4],[1.95,1.4],[0,-1.4]].forEach(p=>g.add(bambooPostV3(p[0],0.8,p[1],2.5)));
 // pagar bambu belakang + samping, depan terbuka
 [1.25,1.65,2.05].forEach(y=>{
  const back=cyl(0.04,0.04,3.9,0xa8b86a,0,y,-1.4,10);back.rotation.z=Math.PI/2;g.add(back);
  [-1.95,1.95].forEach(x=>{const side=cyl(0.04,0.04,2.8,0xa8b86a,x,y,0,10);side.rotation.x=Math.PI/2;g.add(side);});
 });
 // bangku panjang papan di belakang
 g.add(texMesh(new THREE.BoxGeometry(3.6,0.12,0.55),plankTex('#9a683c'),0,1.18,-1.05));
 [[-1.6],[1.6]].forEach(p=>g.add(box(0.14,0.4,0.5,0x6b4a2a,p[0],0.95,-1.05)));
 // atap genteng lebar satu lapis seperti referensi
 const roof=gableRoofV3(5.0,3.9,1.35,tileTexV3(7,4));
 roof.position.y=3.3;roof.rotation.y=Math.PI/2;g.add(roof);
 // papan nama besar hijau tulisan putih, menggantung di depan
 const sign=textPlane('POS RONDA',2.5,0.58,'#1e4d3a','#ffffff',110,'#ffffff');
 sign.position.set(0,2.86,1.95);g.add(sign);
 [-1.05,1.05].forEach(x=>g.add(cyl(0.025,0.025,0.5,0x6b4a2a,x,3.35,1.95,8)));
 // kentongan bambu menggantung di tiang kanan
 const kent=cyl(0.11,0.13,0.85,0xa8b86a,1.95,2.2,1.55,12);g.add(kent);
 g.add(cyl(0.02,0.02,0.5,0x6b4a2a,1.95,2.85,1.5,8));
 return g;
}
function rumahV3(){
 const g=new THREE.Group();
 g.add(box(4.4,0.4,3.5,0xb8a888,0,0.2,0)); // fondasi
 // dinding papan vertikal bertekstur serat
 g.add(texMesh(new THREE.BoxGeometry(4.1,2.9,3.2),plankTex('#e8dcc0'),0,1.85,0));
 // tiang sudut kayu
 [[-2.02,-1.57],[2.02,-1.57],[-2.02,1.57],[2.02,1.57]].forEach(p=>g.add(box(0.18,2.9,0.18,0x8a5f33,p[0],1.85,p[1])));
 g.add(box(4.24,0.16,3.34,0x8a5f33,0,3.34,0)); // balok atas
 // atap pelana genteng, bubungan sejajar lebar rumah
 const roof=gableRoofV3(3.9,5.0,1.7,tileTexV3(6,7));
 roof.position.y=3.42;roof.rotation.y=Math.PI/2;g.add(roof);
 // segitiga dinding bawah atap (depan)
 const tri=new THREE.Shape();tri.moveTo(-1.6,0);tri.lineTo(1.6,0);tri.lineTo(0,1.5);tri.closePath();
 [-2.02,1.9].forEach(x=>{
  const triM=texMesh(new THREE.ExtrudeGeometry(tri,{depth:0.12,bevelEnabled:false}),plankTex('#e8dcc0'),x,3.42,0);
  triM.rotation.y=Math.PI/2;g.add(triM);});
 // pintu papan + kusen + gagang + anak tangga
 g.add(box(1.05,2.25,0.12,0x6b4a2a,-0.95,1.52,1.62));
 g.add(texMesh(new THREE.BoxGeometry(0.88,2.08,0.08),plankTex('#7d5527'),-0.95,1.52,1.67));
 g.add(sph(0.065,0xf7c948,-0.62,1.5,1.74));
 g.add(box(1.3,0.16,0.55,0x9a683c,-0.95,0.48,1.85));
 g.add(box(1.1,0.16,0.4,0x8a5f33,-0.95,0.3,2.0));
 // jendela krepyak cokelat seperti referensi (kisi miring putih-cokelat)
 [[0.95,2.15],[-0.95,2.95]].forEach(wp=>{
  g.add(box(1.05,1.1,0.1,0x5b3d20,wp[0],wp[1],1.62));
  for(let li=0;li<6;li++){const lv=box(0.88,0.1,0.05,li%2?0xf2ead8:0x8a5f33,wp[0],wp[1]-0.42+li*0.17,1.68);
   lv.rotation.x=0.6;g.add(lv);}
  g.add(box(0.08,1.0,0.06,0x5b3d20,wp[0],wp[1],1.7));
 });
 // jendela samping
 const side=box(0.1,1.0,1.0,0x5b3d20,2.07,2.1,0);g.add(side);
 for(let li=0;li<5;li++){const lv=box(0.05,0.1,0.85,li%2?0xf2ead8:0x8a5f33,2.13,1.75+li*0.18,0);
  lv.rotation.z=0.6;g.add(lv);}
 return g;
}
function lapakV3(signTxt='ES DURIAN',signBg='#fdf6e0',opts={}){
 const g=new THREE.Group();
 // meja konter papan
 g.add(texMesh(new THREE.BoxGeometry(3.6,1.1,1.5),plankTex('#9a683c'),0,0.62,0));
 for(let i=0;i<8;i++)g.add(box(0.07,1.05,0.05,0x64431f,-1.6+i*0.46,0.62,0.77));
 g.add(box(3.75,0.13,1.65,0x7d5527,0,1.23,0));
 // tiang + rak belakang
 [[-1.75,0.68],[1.75,0.68]].forEach(p=>g.add(cyl(0.07,0.07,3.35,0x6b4a2a,p[0],1.67,p[1],12)));
 [[-1.75,-0.68],[1.75,-0.68]].forEach(p=>g.add(cyl(0.07,0.07,3.0,0x6b4a2a,p[0],1.5,p[1],12)));
 g.add(box(3.4,0.09,0.45,0x9a683c,0,1.95,-0.55));
 // atap tenda garis miring
 for(let i=0;i<8;i++){const seg=texMesh(new THREE.BoxGeometry(0.54,0.07,2.2),
   i%2?plankTex('#f2ead8'):tileTex('#2e7fc2','#1e5a8a','#4a9ad4'),-1.89+i*0.54,3.42,0);
  seg.rotation.x=0.18;g.add(seg);}
 g.add(box(4.3,0.32,0.06,0x2e7fc2,0,3.18,1.05));
 const sign=textPlane(signTxt,3.5,0.72,signBg,'#4a2c10',100);
 sign.position.set(0,2.74,0.8);g.add(sign);
 if(opts.pecel){
  // warung pecel: panci besar, piring lele goreng, sambal, lalapan (tanpa gelas es/durian)
  const pot=cyl(0.42,0.38,0.5,0x9aa5ad,-1.25,1.56,0.3,22);g.add(pot);
  g.add(cyl(0.44,0.44,0.07,0x7d8891,-1.25,1.84,0.3,22));
  g.add(sph(0.07,0x333333,-1.25,1.92,0.3));
  for(let i=0;i<3;i++){const plate=cyl(0.34,0.24,0.07,0xf5f0e6,-0.25+i*0.78,1.34,0.5,18);g.add(plate);
   const f=lele(0.5,0x6b4a2a,0xc9a06a);f.position.set(-0.25+i*0.78,1.44,0.5);f.rotation.y=0.35;g.add(f);
   g.add(sph(0.11,0xc22e2e,0.02+i*0.78,1.42,0.68,1,0.55,1));
   g.add(sph(0.13,0x53a05a,-0.5+i*0.78,1.42,0.66,1,0.5,1));}
  for(let i=0;i<3;i++)g.add(cyl(0.16,0.12,0.3,0xf2b134,-0.7+i*0.7,2.16,-0.55,14));
 }else{
  for(let i=0;i<5;i++)g.add(cup(-1.35+i*0.68,1.3,0.45));
  for(let i=0;i<4;i++)g.add(cup(-1.1+i*0.72,2.0,-0.55));
  [-1.5,1.5].forEach(x=>{const d=durian(0.34);d.position.set(x,1.62,0.35);g.add(d);});
 }
 // lampu gantung
 g.add(cyl(0.02,0.02,0.4,0x333333,0,3.1,0.3,8));
 const lamp=sph(0.13,0xfff3b0,0,2.85,0.3);
 lamp.material=new THREE.MeshStandardMaterial({color:0xfff3b0,emissive:0xffdf7a,emissiveIntensity:0.7,roughness:0.3});
 g.add(lamp);g.userData.lampMat=lamp.material;g.userData.lamp=lamp;
 return g;
}
ASSETS['pos-ronda-v3']=()=>posRondaV3();
ASSETS['rumah-v3']=()=>rumahV3();
ASSETS['lapak-es-durian-v3']=()=>lapakV3();
['pos-ronda-v3','rumah-v3','lapak-es-durian-v3'].forEach(n=>CAT[n]='bangunan');

// ---------- TANAMAN v3: daun individual instanced, bukan kartu alpha ----------
let leafGeoCache=null;
function leafGeoV3(){
 if(leafGeoCache)return leafGeoCache;
 // satu helai daun memanjang melengkung, meruncing di ujung
 const geo=new THREE.PlaneGeometry(0.17,0.55,1,5);
 const pos=geo.attributes.position;
 for(let v=0;v<pos.count;v++){
  const x=pos.getX(v),y=pos.getY(v),t=y/0.55+0.5;
  const wf=Math.sin(Math.PI*Math.min(1,0.12+0.88*t));
  pos.setX(v,x*wf);
  pos.setZ(v,-Math.pow(t,2)*0.16+Math.abs(x)*0.35); // melengkung turun + lipatan V
 }
 geo.translate(0,0.27,0);geo.computeVertexNormals();
 leafGeoCache=geo;return geo;
}
const leafMatV3=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:0.9});
function leafClusterV3(clusters,count,leafScale=1,tint=0){count=Math.round(count*0.34);leafScale*=1.42;
 // clusters: [{p:[x,y,z],r:radius}] daun menempel di kulit gerombol, mengarah keluar+menjuntai
 const inst=new THREE.InstancedMesh(leafGeoV3(),leafMatV3,count);
 const d=new THREE.Object3D(),col=new THREE.Color();
 const greens=[0x2e6b27,0x3c8433,0x4c9a3e,0x5cab4a,0x357a2c,0x6bb657,0x2a5f24];
 for(let i=0;i<count;i++){
  const c=clusters[i%clusters.length];
  const th=rnd()*Math.PI*2,ph=Math.acos(2*rnd()-1),rr=c.r*(0.72+0.38*rnd());
  const px=c.p[0]+Math.sin(ph)*Math.cos(th)*rr;
  const py=c.p[1]+Math.cos(ph)*rr*0.78;
  const pz=c.p[2]+Math.sin(ph)*Math.sin(th)*rr;
  d.position.set(px,py,pz);
  // daun mengarah keluar dari pusat gerombol lalu menjuntai ke bawah
  d.lookAt(px*2-c.p[0],py-0.55,pz*2-c.p[2]);
  d.rotateX(-0.5-rnd()*0.7);d.rotateZ(rnd()*Math.PI*2);
  const sc=leafScale*(0.8+rnd()*0.55);d.scale.set(sc,sc*(0.9+rnd()*0.4),sc);
  d.updateMatrix();inst.setMatrixAt(i,d.matrix);
  col.setHex(greens[Math.floor(rnd()*greens.length)]);
  if(tint)col.lerp(new THREE.Color(tint),0.35);
  col.offsetHSL(0,0,(rnd()-0.5)*0.05);
  inst.setColorAt(i,col);
 }
 inst.castShadow=false;inst.receiveShadow=true;
 return inst;
}
function branchV3(g,from,dir,len,r0){
 // cabang meruncing dari titik from ke arah dir, kembalikan titik ujung
 const end=new THREE.Vector3(from[0]+dir[0]*len,from[1]+dir[1]*len,from[2]+dir[2]*len);
 const mid=new THREE.Vector3((from[0]+end.x)/2,(from[1]+end.y)/2,(from[2]+end.z)/2);
 const br=cyl(r0*0.45,r0,len,0x6e4f30,mid.x,mid.y,mid.z,9);
 br.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),
  new THREE.Vector3(dir[0],dir[1],dir[2]).normalize());
 g.add(br);
 return [end.x,end.y,end.z];
}
function pohonV3(h=5.2,fruits=9,tint=0){
 const g=new THREE.Group();
 const trunkH=h*0.52;
 const trunk=texMesh(new THREE.CylinderGeometry(h*0.028,h*0.06,trunkH,14),plankTex('#7a5a38'),0,trunkH/2,0);
 g.add(trunk);
 g.add(cyl(h*0.07,h*0.09,h*0.07,0x64462a,0,h*0.035,0,14));
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2+0.3;
  const rt=cone(h*0.035,h*0.13,0x6e4f30,Math.cos(a)*h*0.07,h*0.04,Math.sin(a)*h*0.07,8);
  rt.rotation.z=Math.cos(a)*0.8;rt.rotation.x=-Math.sin(a)*0.8;g.add(rt);}
 // cabang utama menyebar + ranting, gerombol daun di tiap ujung
 const clusters=[{p:[0,h*0.94,0],r:h*0.3}];
 const tips=[];
 for(let i=0;i<8;i++){
  const a=i/8*Math.PI*2+rnd()*0.5,tilt=0.5+rnd()*0.45;
  const dir=[Math.cos(a)*Math.sin(tilt),Math.cos(tilt),Math.sin(a)*Math.sin(tilt)];
  const tip=branchV3(g,[0,trunkH*0.92,0],dir,h*(0.34+rnd()*0.1),h*0.026);
  tips.push(tip);
  clusters.push({p:tip,r:h*(0.17+rnd()*0.05)});
  for(let k=0;k<2;k++){
   const a2=a+(rnd()-0.5)*1.1,t2=tilt+0.25+rnd()*0.3;
   const tip2=branchV3(g,tip,[Math.cos(a2)*Math.sin(t2),Math.cos(t2),Math.sin(a2)*Math.sin(t2)],h*0.18,h*0.013);
   clusters.push({p:tip2,r:h*0.13});
  }
 }
 clusters.push({p:[0,h*0.78,0],r:h*0.34});
 g.add(leafClusterV3(clusters,Math.round(h*360),h*0.125,tint));
 g.userData.fruits=[];
 // buah tersebar keliling tajuk di ketinggian bervariasi, menggantung dari tangkai
 for(let i=0;i<fruits;i++){
  const a=i*2.39996+0.9,rr=h*(0.3+((i*29)%10)/10*0.18);
  const fy=h*(0.58+((i*37)%10)/10*0.28);
  const d=durian(0.2);
  d.position.set(Math.cos(a)*rr,fy,Math.sin(a)*rr);
  d.rotation.z=Math.sin(i*3.1)*0.2;g.add(d);g.userData.fruits.push(d);
  g.add(cyl(0.018,0.018,0.3,0x6b4a2a,Math.cos(a)*rr,fy+0.32,Math.sin(a)*rr,6));
 }
 return g;
}
function bibitV3(){
 const g=new THREE.Group();
 g.add(cyl(0.36,0.42,0.64,0x232328,0,0.32,0,20));
 const rim=new THREE.Mesh(new THREE.TorusGeometry(0.36,0.045,10,26),M(0x34343c,0.85));
 rim.position.y=0.64;rim.rotation.x=Math.PI/2;rim.castShadow=true;g.add(rim);
 g.add(cyl(0.34,0.34,0.06,0x4a3826,0,0.64,0,20));
 g.add(cyl(0.03,0.055,1.1,0x6e4f30,0,1.15,0,10));
 const clusters=[{p:[0,2.05,0],r:0.5}];
 for(let i=0;i<5;i++){
  const a=i/5*Math.PI*2+0.4,tilt=0.65+rnd()*0.3;
  const tip=branchV3(g,[0,1.62,0],[Math.cos(a)*Math.sin(tilt),Math.cos(tilt),Math.sin(a)*Math.sin(tilt)],0.55,0.028);
  clusters.push({p:tip,r:0.34});
 }
 g.add(leafClusterV3(clusters,260,0.85));
 return g;
}
function pisangV3(){
 const g=new THREE.Group();
 // batang semu dari pelepah berlapis
 for(let i=0;i<4;i++){
  const seg=cyl(0.17-i*0.015,0.21-i*0.015,0.62,i%2?0x7cab52:0x6d9a4a,0,0.31+i*0.55,0,14);
  g.add(seg);
 }
 g.add(cyl(0.26,0.33,0.24,0x5d843e,0,0.12,0,14));
 g.add(sph(0.21,0x7cab52,0,2.28,0,1,0.8,1));
 // anakan di samping
 const pup=new THREE.Group();pup.position.set(0.55,0,0.3);pup.rotation.z=-0.12;
 pup.add(cyl(0.07,0.11,0.85,0x74a04f,0,0.42,0,12));
 for(let i=0;i<4;i++){const outer=new THREE.Group();outer.position.y=0.85;
  outer.rotation.y=i/4*Math.PI*2+0.5;
  const inner=new THREE.Group();inner.rotation.x=-0.5-i*0.12;
  inner.add(bananaLeaf(1.15,0.5,i*2.1));outer.add(inner);pup.add(outer);}
 g.add(pup);
 const pitches=[-0.85,-0.35,-0.62,0.02,-0.22,-0.75,0.1,-1.0,-0.48,-0.15];
 const lens=[2.3,2.55,2.1,2.4,2.2,2.0,2.35,1.85,2.45,2.15];
 for(let i=0;i<10;i++){
  const outer=new THREE.Group();outer.position.y=2.16+(i%3)*0.1;
  outer.rotation.y=i/10*Math.PI*2+0.62;
  const inner=new THREE.Group();inner.rotation.set(pitches[i],0,[-0.3,0.22,-0.15,0.35,-0.25,0.18,-0.35,0.1,-0.2,0.28][i]);
  inner.add(bananaLeaf(lens[i],0.92,i*1.7));
  outer.add(inner);g.add(outer);
 }
 // tandan pisang melengkung + jantung
 const bunch=new THREE.Group();bunch.position.set(-0.28,2.2,0.34);bunch.rotation.z=0.16;
 bunch.add(cyl(0.035,0.045,0.34,0x6d9a4a,0,-0.2,0,8));
 for(let row=0;row<4;row++)for(let i=0;i<7;i++){
  const a=i/7*Math.PI*2+row*0.45;
  const b=cap3(0.045,0.16,row<1?0xb9c95a:0xdcc84e,Math.cos(a)*0.14,-0.36-row*0.17,Math.sin(a)*0.14);
  b.rotation.set(Math.sin(a)*0.85,0,-Math.cos(a)*0.85);bunch.add(b);
 }
 const jantung=cone(0.12,0.34,0x7a3a5e,0,-1.18,0,12);jantung.rotation.x=Math.PI;bunch.add(jantung);
 g.add(bunch);
 return g;
}
function semakV3(){
 const g=new THREE.Group();
 g.add(leafClusterV3([
  {p:[0,0.62,0],r:0.95},{p:[0.8,0.45,0.25],r:0.62},{p:[-0.82,0.42,0.2],r:0.58},
  {p:[0.25,0.85,-0.3],r:0.6},{p:[-0.3,0.8,0.35],r:0.55}],950,0.95));
 // bunga kecil tersebar
 const cols=[0xff7d9c,0xffd94d,0xffffff];
 for(let i=0;i<16;i++){const a=rnd()*Math.PI*2,rr=0.5+rnd()*0.75;
  const f=sph(0.06,cols[i%3],Math.cos(a)*rr,0.55+rnd()*0.65,Math.sin(a)*rr*0.8);
  f.castShadow=false;g.add(f);}
 return g;
}
ASSETS['pohon-durian-dewasa-v3']=()=>pohonV3(5.4,10);
ASSETS['pohon-muda-v3']=()=>pohonV3(3.2,0);
ASSETS['bibit-v3']=()=>bibitV3();
ASSETS['pisang-v3']=()=>pisangV3();
ASSETS['semak-v3']=()=>semakV3();
['pohon-durian-dewasa-v3','pohon-muda-v3','bibit-v3','pisang-v3','semak-v3'].forEach(n=>CAT[n]='tanaman');

// ---------- BENDA v3 ----------
function motorBebekV3(color=0x2b63d8){
 // motor bebek desa (underbone): tameng kaki, lantai rendah, jok panjang, mesin terbuka
 const g=new THREE.Group();
 function wheel(x){
  const wg=new THREE.Group();wg.position.set(x,0.52,0);
  const tire=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.105,14,34),M(0x1c1c20,0.92));
  tire.castShadow=true;wg.add(tire);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.03,8,30),M(0xb9c2cc,0.4));
  wg.add(rim);
  wg.add(cyl(0.09,0.09,0.14,0x8a95a2,0,0,0,14)).children;
  const hub=cyl(0.09,0.09,0.14,0x8a95a2,0,0,0,14);hub.rotation.x=Math.PI/2;wg.add(hub);
  for(let i=0;i<6;i++){const sp=cyl(0.014,0.014,0.66,0xb9c2cc,0,0,0,6);
   sp.rotation.z=i*Math.PI/6;wg.add(sp);}
  g.add(wg);return wg;
 }
 const wF=wheel(1.08),wB=wheel(-1.08);g.userData={wF,wB};
 // tameng kaki depan membulat (ciri bebek)
 const shieldShape=new THREE.Shape();
 shieldShape.moveTo(0.55,0.55);
 shieldShape.quadraticCurveTo(0.92,0.6,0.97,1.0);
 shieldShape.quadraticCurveTo(1.0,1.38,0.86,1.58);
 shieldShape.quadraticCurveTo(0.74,1.7,0.64,1.56);
 shieldShape.quadraticCurveTo(0.52,1.2,0.5,0.8);
 shieldShape.quadraticCurveTo(0.5,0.6,0.55,0.55);
 const shield=new THREE.Mesh(new THREE.ExtrudeGeometry(shieldShape,
  {depth:0.3,bevelEnabled:true,bevelThickness:0.09,bevelSize:0.08,bevelSegments:3,curveSegments:14}),M(color,0.5));
 shield.position.z=-0.15;shield.castShadow=true;shield.receiveShadow=true;g.add(shield);
 // tulang tengah turun ke lantai kaki rendah
 const spine=cap3(0.13,0.55,color,0.38,0.78,0);spine.rotation.z=1.05;spine.scale.set(1,1,0.75);g.add(spine);
 const floor=box(0.62,0.07,0.52,0x2b2b30,0.12,0.52,0);g.add(floor);
 [-1,1].forEach(s=>{const peg=cyl(0.035,0.035,0.3,0x3a3f46,-0.28,0.55,0.34*s,10);
  peg.rotation.x=Math.PI/2;g.add(peg);});
 // mesin terbuka + blok silinder miring ke depan
 g.add(sph(0.27,0x6a747e,-0.18,0.55,0,1.3,0.85,0.9));
 const cylBlock=box(0.34,0.42,0.3,0x565f68,0.22,0.72,0);cylBlock.rotation.z=-0.5;g.add(cylBlock);
 for(let i=0;i<3;i++){const fin=box(0.4,0.045,0.36,0x454d55,0.3-i*0.09,0.82-i*0.13,0);
  fin.rotation.z=-0.5;g.add(fin);}
 // bodi belakang meruncing + jok panjang menyatu
 const rearShape=new THREE.Shape();
 rearShape.moveTo(-1.42,1.06);
 rearShape.quadraticCurveTo(-1.44,1.2,-1.24,1.24);
 rearShape.quadraticCurveTo(-0.7,1.24,-0.25,1.18);
 rearShape.quadraticCurveTo(0.05,1.16,0.08,0.98);
 rearShape.quadraticCurveTo(0.05,0.78,-0.3,0.72);
 rearShape.quadraticCurveTo(-0.95,0.74,-1.3,0.86);
 rearShape.quadraticCurveTo(-1.44,0.92,-1.42,1.06);
 const rear=new THREE.Mesh(new THREE.ExtrudeGeometry(rearShape,
  {depth:0.3,bevelEnabled:true,bevelThickness:0.09,bevelSize:0.08,bevelSegments:3,curveSegments:14}),M(color,0.5));
 rear.position.z=-0.15;rear.castShadow=true;rear.receiveShadow=true;g.add(rear);
 [-1,1].forEach(sd=>{
  const acc=cap3(0.07,0.55,0xeaf2ff,-0.78,1.04,0.25*sd);
  acc.rotation.z=Math.PI/2-0.1;acc.scale.set(0.6,1,0.2);g.add(acc);
  // tutup rantai sisi kiri, lengan ayun
  const arm=box(0.85,0.09,0.06,0x3a3f46,-0.68,0.55,0.2*sd);arm.rotation.z=0.05;g.add(arm);
 });
 const seat=cap3(0.18,1.05,0x2b2b30,-0.52,1.27,0);
 seat.rotation.z=Math.PI/2-0.03;seat.scale.set(0.68,1,1.25);g.add(seat);
 const seatNose=sph(0.15,0x2b2b30,0.12,1.22,0,1.3,0.6,1.1);g.add(seatNose);
 // rak belakang + lampu belakang
 for(let i=0;i<4;i++)g.add(box(0.4,0.035,0.06,0x8a95a2,-1.32,1.3,-0.18+i*0.12));
 g.add(sph(0.09,0xc22e2e,-1.48,1.1,0,0.55,0.9,1.5));
 // spakbor mengikuti ban
 function fender(x,rot,arc=1.9){
  const f=new THREE.Mesh(new THREE.TorusGeometry(0.58,0.075,10,26,arc),M(color,0.5));
  f.position.set(x,0.52,0);f.rotation.z=rot;f.scale.set(1,1,2.4);f.castShadow=true;g.add(f);
 }
 fender(1.08,0.35);fender(-1.08,0.85,2.1);
 // garpu depan teleskopik + segitiga + setang
 [-1,1].forEach(sd=>{
  const fork=cyl(0.038,0.042,1.15,0xb9c2cc,0.96,1.02,0.14*sd,10);fork.rotation.z=0.22;g.add(fork);
  const boot=cyl(0.055,0.055,0.4,0x2b2b30,1.02,0.72,0.14*sd,10);boot.rotation.z=0.22;g.add(boot);
  const shock=cyl(0.045,0.045,0.62,0xc22e2e,-1.0,0.88,0.2*sd,10);shock.rotation.z=-0.32;g.add(shock);
 });
 const stem=cyl(0.05,0.06,0.4,0x3a3f46,0.8,1.82,0,10);stem.rotation.z=0.22;g.add(stem);
 const cowl=sph(0.18,color,0.82,1.95,0,1.05,0.85,1.3);g.add(cowl);
 const bar=cyl(0.036,0.036,0.82,0x3a3f46,0.73,2.04,0,10);bar.rotation.x=Math.PI/2;g.add(bar);
 [-1,1].forEach(sd=>{
  const grip=cap3(0.055,0.15,0x2b2b30,0.73,2.04,0.45*sd);grip.rotation.x=Math.PI/2;g.add(grip);
  const stalk=cyl(0.018,0.018,0.2,0x3a3f46,0.71,2.15,0.42*sd,8);stalk.rotation.x=0.22*sd;g.add(stalk);
  const mir=new THREE.Group();mir.position.set(0.69,2.3,0.46*sd);mir.rotation.y=-0.5*sd;
  mir.add(sph(0.11,0x2b2b30,0,0,0,0.38,0.75,1.45));
  mir.add(sph(0.095,0xdfe9f2,-0.035,0,0,0.3,0.65,1.32));
  g.add(mir);
 });
 // lampu depan di batok
 const lampRim=new THREE.Mesh(new THREE.TorusGeometry(0.135,0.033,10,24),M(0xb9c2cc,0.4));
 lampRim.position.set(1.0,1.95,0);lampRim.rotation.y=Math.PI/2;lampRim.castShadow=true;g.add(lampRim);
 const lamp=sph(0.13,0xfff3b0,1.0,1.95,0,0.62,1,1);
 lamp.material=new THREE.MeshStandardMaterial({color:0xfff3b0,emissive:0xffdf7a,emissiveIntensity:0.6,roughness:0.3});
 g.add(lamp);
 [-1,1].forEach(sd=>g.add(sph(0.05,0xf2a03a,0.94,1.78,0.24*sd,0.8,0.9,0.9))); // sein
 // knalpot rendah sisi kanan + standar
 const header=cyl(0.042,0.042,0.6,0x8a95a2,-0.3,0.42,0.3,10);header.rotation.z=Math.PI/2-0.12;g.add(header);
 const muffler=cap3(0.1,0.55,0xb9c2cc,-0.92,0.5,0.32);
 muffler.rotation.z=Math.PI/2-0.07;muffler.scale.set(1,1,0.92);g.add(muffler);
 const tip=cyl(0.05,0.065,0.1,0x3a3f46,-1.3,0.53,0.32,12);tip.rotation.z=Math.PI/2-0.07;g.add(tip);
 const stand=cyl(0.026,0.026,0.62,0x3a3f46,-0.2,0.28,-0.3,8);
 stand.rotation.set(-0.5,0,0.35);g.add(stand);
 return g;
}
function emberPikulanV3(){
 const g=new THREE.Group();
 // pikulan bambu sedikit melengkung
 const pts=[];for(let i=0;i<=12;i++){const t=i/12;
  pts.push(new THREE.Vector3(-1.55+t*3.1,2.02-Math.sin(t*Math.PI)*0.07,0));}
 const pole=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,0.045,10),M(0xa8845a,0.85));
 pole.castShadow=true;g.add(pole);
 [-1.3,1.3].forEach(x=>{
  g.add(cyl(0.02,0.02,0.55,0x6b4a2a,x,1.7,0,8));
  const b=new THREE.Group();b.position.set(x,0.98,0);
  b.add(cyl(0.38,0.3,0.68,0x2e7fc2,0,0,0,22));
  [0.2,-0.05,-0.28].forEach(y=>{
   const rib=new THREE.Mesh(new THREE.TorusGeometry(0.385-(0.2-y)*0.09,0.022,8,26),M(0x256aa8,0.6));
   rib.position.y=y;rib.rotation.x=Math.PI/2;rib.castShadow=true;b.add(rib);});
  const rim=new THREE.Mesh(new THREE.TorusGeometry(0.38,0.045,10,26),M(0x2e7fc2,0.6));
  rim.position.y=0.34;rim.rotation.x=Math.PI/2;rim.castShadow=true;b.add(rim);
  const water=cyl(0.35,0.35,0.05,0xa8dcf5,0,0.31,0,22);
  water.material=new THREE.MeshStandardMaterial({color:0xa8dcf5,roughness:0.15});
  b.add(water);
  const handle=new THREE.Mesh(new THREE.TorusGeometry(0.37,0.028,8,24,Math.PI),M(0x555f6a,0.5));
  handle.position.y=0.35;handle.castShadow=true;b.add(handle);
  g.add(b);
 });
 return g;
}
function gerobakV3(){
 const g=new THREE.Group();
 g.add(texMesh(new THREE.BoxGeometry(2.6,1.05,1.35),plankTex('#9a683c'),0,1.18,0));
 g.add(box(2.78,0.13,1.52,0x7d5527,0,1.77,0));
 for(let i=0;i<6;i++)g.add(box(0.07,1.0,0.05,0x64431f,-1.1+i*0.44,1.18,0.7));
 g.add(box(2.62,0.1,0.06,0x64431f,0,1.62,0.7));
 [-1,1].forEach(s=>{
  const wg=new THREE.Group();wg.position.set(-0.72,0.62,0.8*s);
  const tire=new THREE.Mesh(new THREE.TorusGeometry(0.53,0.085,12,30),M(0x2b2b30,0.9));tire.castShadow=true;wg.add(tire);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(0.46,0.03,8,28),M(0x9a683c,0.8));wg.add(rim);
  for(let i=0;i<6;i++){const sp=cyl(0.022,0.022,0.92,0x8a5f33,0,0,0,8);
   sp.rotation.z=i*Math.PI/6;wg.add(sp);}
  wg.add(sph(0.13,0x6b4a2a,0,0,0));g.add(wg);
  const leg=cyl(0.05,0.05,0.9,0x6b4a2a,1.08,0.45,0.52*s,10);leg.rotation.z=0.16;g.add(leg);
  const handle=cyl(0.045,0.045,1.2,0x8a5a33,1.82,1.28,0.52*s,10);handle.rotation.z=Math.PI/2-0.2;g.add(handle);
  g.add(cyl(0.055,0.055,1.75,0x6b4a2a,-1.22,2.62,0.64*s,10));
  g.add(cyl(0.055,0.055,1.75,0x6b4a2a,1.22,2.62,0.64*s,10));
 });
 const axle=cyl(0.045,0.045,1.7,0x555f6a,-0.72,0.62,0,10);axle.rotation.x=Math.PI/2;g.add(axle);
 for(let i=0;i<6;i++){const seg=texMesh(new THREE.BoxGeometry(0.54,0.07,1.9),
   i%2?plankTex('#f2ead8'):tileTex('#2e7fc2','#1e5a8a','#4a9ad4'),-1.35+i*0.54,3.56,0);
  seg.rotation.x=0.15;g.add(seg);}
 const s=textPlane('ES DURIAN',2.3,0.56,'#fdf6e0','#4a2c10',96);s.position.set(0,3.12,0.8);g.add(s);
 for(let i=0;i<4;i++)g.add(cup(-0.95+i*0.62,1.85,0.38));
 const d1=durian(0.33);d1.position.set(-0.88,2.18,-0.35);g.add(d1);
 const d2=durian(0.29);d2.position.set(-0.18,2.13,-0.4);g.add(d2);
 const d3=durian(0.26);d3.position.set(0.85,2.1,-0.38);g.add(d3);
 return g;
}
function pisauV3(){
 const g=new THREE.Group();
 // pisau okulasi kecil: gagang kayu + bilah pendek melengkung + sarung di samping
 const handle=cyl(0.13,0.16,1.15,0x8a5a33,-0.95,0,0,18);handle.rotation.z=Math.PI/2;g.add(handle);
 [-1.35,-1.12,-0.88].forEach(x=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(0.148,0.026,8,22),M(0x64431f,0.8));
  ring.position.set(x,0,0);ring.rotation.y=Math.PI/2;ring.castShadow=true;g.add(ring);});
 const bolster=cyl(0.16,0.16,0.2,0xb9c2cc,-0.3,0,0,18);bolster.rotation.z=Math.PI/2;g.add(bolster);
 const shape=new THREE.Shape();
 shape.moveTo(0,-0.15);shape.lineTo(1.05,-0.11);
 shape.quadraticCurveTo(1.5,-0.02,1.72,0.3);
 shape.quadraticCurveTo(1.0,0.22,0,0.15);shape.closePath();
 const blade=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,
  {depth:0.05,bevelEnabled:true,bevelThickness:0.014,bevelSize:0.014,bevelSegments:1}),
  new THREE.MeshStandardMaterial({color:0xd7dee6,roughness:0.25,metalness:0.7}));
 blade.position.set(-0.18,0,-0.025);blade.castShadow=true;g.add(blade);
 // garis mata pisau terang
 const edge=box(1.35,0.03,0.065,0xf2f6fa,0.55,-0.125,0);edge.rotation.z=0.06;g.add(edge);
 g.rotation.z=0.3;
 return g;
}
function durianUtuhV3(){
 const g=new THREE.Group();
 g.add(sph(0.56,0x86a83a,0,0,0,1,1.16,1));
 const N=150,inst=new THREE.InstancedMesh(new THREE.ConeGeometry(0.085,0.26,7),M(0x67852c,0.85),N);
 const d=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),col=new THREE.Color();
 for(let i=0;i<N;i++){const th=i*2.39996,ph=Math.acos(1-2*(i+0.5)/N);
  const dir=new THREE.Vector3(Math.sin(ph)*Math.cos(th),Math.cos(ph)*1.16,Math.sin(ph)*Math.sin(th)).normalize();
  d.position.copy(dir).multiplyScalar(0.57);
  d.quaternion.setFromUnitVectors(up,dir);
  const sc=0.85+((i*37)%10)/10*0.4;d.scale.set(sc,sc,sc);
  d.updateMatrix();inst.setMatrixAt(i,d.matrix);
  col.setHex(i%5?0x67852c:0x86a83a);inst.setColorAt(i,col);}
 inst.castShadow=true;g.add(inst);
 const stem=cyl(0.05,0.075,0.42,0x6b4a2a,0,0.82,0,10);stem.rotation.z=0.08;g.add(stem);
 return g;
}
function durianBelahV3(){
 const g=new THREE.Group();
 const shell=sph(0.62,0x86a83a,0,0,-0.14,1,1.18,0.6);g.add(shell);
 for(let i=0;i<56;i++){const a=i/56*Math.PI*2;
  const sp=cone(0.065,0.24,0x67852c,Math.cos(a)*0.6,Math.sin(a)*0.71,-0.18,7);
  sp.rotation.z=a-Math.PI/2;g.add(sp);}
 for(let i=0;i<26;i++){const a=rnd()*Math.PI*2,rr=0.35+rnd()*0.3;
  const sp=cone(0.06,0.2,0x67852c,Math.cos(a)*rr,Math.sin(a)*rr*1.15,-0.42,7);
  sp.rotation.x=-Math.PI/2.4;g.add(sp);}
 g.add(sph(0.52,0xfdf3d0,0,0,0.12,0.88,1.06,0.4));
 // daging beruas dengan garis tengah
 [[-0.23,0.26],[0.23,0.26],[-0.23,-0.27],[0.23,-0.27],[0,0.0]].forEach(p=>{
  g.add(sph(0.215,0xf7d774,p[0],p[1],0.3,0.92,1.18,0.6));
  g.add(sph(0.1,0xffe9a8,p[0]-0.05,p[1]+0.08,0.42,0.8,1.1,0.4));});
 g.add(cyl(0.045,0.065,0.4,0x6b4a2a,0,0.84,-0.12,8));
 return g;
}
ASSETS['motor-v3']=()=>motorBebekV3();
ASSETS['ember-pikulan-v3']=()=>emberPikulanV3();
ASSETS['gerobak-v3']=()=>gerobakV3();
ASSETS['pisau-okulasi-v3']=()=>pisauV3();
ASSETS['durian-belah-v3']=()=>durianBelahV3();
ASSETS['durian-utuh-v3']=()=>durianUtuhV3();
['motor-v3','ember-pikulan-v3','gerobak-v3','pisau-okulasi-v3','durian-belah-v3','durian-utuh-v3']
 .forEach(n=>CAT[n]='benda');

// ===== v4: durian bertekstur kuning-kuningan (koreksi user 2026-12-19) =====
// "Durian nya itu kurang tekstur nya harus ada kuning kuning nya"
// Kulit: hijau kecoklatan kekuningan bergradasi + bintik kuning/coklat + garis ruas,
// duri piramida rapat bergradasi pangkal zaitun gelap -> ujung kuning kecoklatan,
// sela antar duri kekuningan. Daging belah kuning emas + biji coklat + kulit dalam krem.
// Mengganti fungsi durian() global agar pohon/lapak/gerobak ikut memakai versi baru.

let durianSkinTexCache=null;
function durianSkinTex(){
 if(durianSkinTexCache)return durianSkinTexCache;
 durianSkinTexCache=canvasTex(256,256,(g,w,h)=>{
  // dasar gradasi hijau zaitun -> kuning kehijauan -> coklat kekuningan
  const gr=g.createLinearGradient(0,0,0,h);
  gr.addColorStop(0,'#66782a');gr.addColorStop(0.35,'#7c8c31');
  gr.addColorStop(0.62,'#8f9438');gr.addColorStop(0.85,'#7f8132');gr.addColorStop(1,'#656e2b');
  g.fillStyle=gr;g.fillRect(0,0,w,h);
  // bercak besar kuning & coklat kekuningan (kulit durian matang tidak polos)
  const blotch=['rgba(205,170,62,.38)','rgba(185,142,50,.34)','rgba(218,188,82,.30)',
   'rgba(140,116,44,.34)','rgba(105,116,38,.40)','rgba(224,200,105,.26)'];
  for(let i=0;i<140;i++){
   const x=rnd()*w,y=rnd()*h,r=14+rnd()*52;
   const rg=g.createRadialGradient(x,y,0,x,y,r);
   const c=blotch[i%blotch.length];
   rg.addColorStop(0,c);rg.addColorStop(1,'rgba(0,0,0,0)');
   g.fillStyle=rg;g.beginPath();g.ellipse(x,y,r,r*(0.55+rnd()*0.6),rnd()*3.14,0,6.29);g.fill();
  }
  // bintik kasar kecil kuning/coklat/gelap = tekstur sela duri
  const dots=['rgba(226,198,105,.42)','rgba(196,160,66,.45)','rgba(132,104,42,.45)',
   'rgba(82,90,32,.5)','rgba(238,218,140,.32)'];
  for(let i=0;i<2600;i++){
   g.fillStyle=dots[i%dots.length];
   const x=rnd()*w,y=rnd()*h,r=0.6+rnd()*1.7;
   g.beginPath();g.arc(x,y,r,0,6.29);g.fill();
  }
  // garis ruas memanjang (5 juring) coklat kekuningan gelap, sedikit bergelombang
  g.strokeStyle='rgba(105,88,34,.55)';g.lineWidth=5;g.lineCap='round';
  for(let s=0;s<5;s++){
   const x0=(s+0.5)/5*w;g.beginPath();
   for(let y=0;y<=h;y+=16){const x=x0+Math.sin(y*0.02+s*1.7)*7;y===0?g.moveTo(x,y):g.lineTo(x,y);}
   g.stroke();
   g.strokeStyle='rgba(226,198,96,.35)';g.lineWidth=2;
   g.beginPath();
   for(let y=0;y<=h;y+=16){const x=x0+6+Math.sin(y*0.02+s*1.7)*7;y===0?g.moveTo(x,y):g.lineTo(x,y);}
   g.stroke();g.strokeStyle='rgba(105,88,34,.55)';g.lineWidth=5;
  }
 },2,1);
 return durianSkinTexCache;
}
let durianFleshTexCache=null;
function durianFleshTex(){
 if(durianFleshTexCache)return durianFleshTexCache;
 durianFleshTexCache=canvasTex(128,128,(g,w,h)=>{
  const gr=g.createLinearGradient(0,0,w,h);
  gr.addColorStop(0,'#f8d95e');gr.addColorStop(0.5,'#f3c53f');gr.addColorStop(1,'#eaa92c');
  g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let i=0;i<90;i++){ // serat/kerut lembut daging
   const x=rnd()*w,y=rnd()*h,r=8+rnd()*30;
   const rg=g.createRadialGradient(x,y,0,x,y,r);
   rg.addColorStop(0,i%2?'rgba(255,240,170,.34)':'rgba(220,160,40,.24)');
   rg.addColorStop(1,'rgba(0,0,0,0)');
   g.fillStyle=rg;g.beginPath();g.ellipse(x,y,r,r*0.5,rnd()*3.14,0,6.29);g.fill();
  }
  g.strokeStyle='rgba(205,145,35,.16)';g.lineWidth=1.5;
  for(let i=0;i<14;i++){const y=rnd()*h;g.beginPath();g.moveTo(0,y);
   g.quadraticCurveTo(w/2,y+(rnd()-0.5)*36,w,y+(rnd()-0.5)*20);g.stroke();}
 });
 return durianFleshTexCache;
}
// geometri duri piramida (4 sisi) bergradasi warna pangkal->ujung
function durianSpikeGeo(baseR,height){
 const geo=new THREE.ConeGeometry(baseR,height,4,3);
 geo.rotateY(Math.PI/4); // sisi datar menghadap keluar, terbaca piramida
 const pos=geo.attributes.position,cols=[];
 const cBase=new THREE.Color(0x4e5a20),cMid=new THREE.Color(0x828c33),
       cTip=new THREE.Color(0xc7a94a),c=new THREE.Color();
 for(let i=0;i<pos.count;i++){
  const t=THREE.MathUtils.clamp((pos.getY(i)+height/2)/height,0,1);
  if(t<0.55)c.copy(cBase).lerp(cMid,t/0.55);else c.copy(cMid).lerp(cTip,(t-0.55)/0.45);
  cols.push(c.r,c.g,c.b);
 }
 geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
 return geo;
}
const durianSpikeMat=new THREE.MeshStandardMaterial({
 vertexColors:true,roughness:0.92,flatShading:true});
function durianStem(r){
 const g=new THREE.Group();
 const stem=cyl(r*0.09,r*0.14,r*0.72,0x7a5527,0,r*1.42,0,12);
 stem.material=new THREE.MeshStandardMaterial({color:0x7a5527,roughness:0.95});
 stem.rotation.z=0.07;g.add(stem);
 for(let i=0;i<3;i++){ // ruas tangkai coklat
  const ring=new THREE.Mesh(new THREE.TorusGeometry(r*(0.1-i*0.01),r*0.016,8,20),M(0x5d3f1c,0.95));
  ring.position.set(-Math.sin(0.07)*r*(0.18+i*0.2),r*(1.24+i*0.2),0);
  ring.rotation.x=Math.PI/2;ring.rotation.z=0.07;ring.castShadow=true;g.add(ring);
 }
 const top=cyl(r*0.085,r*0.09,r*0.05,0xa8843f,-Math.sin(0.07)*r*0.72,r*1.78,0,12);
 top.rotation.z=0.07;g.add(top); // potongan tangkai kekuningan
 return g;
}
function durianV4(r=0.32){
 const g=new THREE.Group();
 // badan bertekstur (map + bump dari tekstur yang sama)
 const skin=durianSkinTex();
 const core=new THREE.Mesh(new THREE.SphereGeometry(r,26,18),
  new THREE.MeshStandardMaterial({map:skin,bumpMap:skin,bumpScale:r*0.6,roughness:0.94}));
 core.scale.set(1,1.18,1);core.castShadow=true;core.receiveShadow=true;g.add(core);
 // duri piramida rapat
 const N=Math.round(THREE.MathUtils.clamp(r*520,100,280));
 const inst=new THREE.InstancedMesh(durianSpikeGeo(r*0.105,r*0.34),durianSpikeMat,N);
 const d=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),col=new THREE.Color();
 const tintA=new THREE.Color(0xffffff),tintB=new THREE.Color(0xffe9a0),tintC=new THREE.Color(0xd8c078);
 for(let i=0;i<N;i++){
  const th=i*2.39996,ph=Math.acos(1-2*(i+0.5)/N);
  const dir=new THREE.Vector3(Math.sin(ph)*Math.cos(th),Math.cos(ph)*1.18,Math.sin(ph)*Math.sin(th)).normalize();
  // posisi di permukaan ellipsoid, pangkal duri sedikit tenggelam
  d.position.set(dir.x*r*0.97,dir.y*r*1.15,dir.z*r*0.97);
  d.quaternion.setFromUnitVectors(up,dir);
  d.rotateY(((i*53)%10)/10*Math.PI); // putaran acak semu agar tidak seragam
  const sc=0.82+((i*37)%10)/10*0.42;
  d.scale.set(sc,sc*(0.9+((i*29)%10)/10*0.35),sc);
  d.updateMatrix();inst.setMatrixAt(i,d.matrix);
  const t=((i*41)%10)/10;
  col.copy(tintA).lerp(t<0.6?tintB:tintC,t*0.45); // variasi kekuningan antar duri
  inst.setColorAt(i,col);
 }
 inst.castShadow=false;inst.receiveShadow=true;g.add(inst);
 g.add(durianStem(r));
 return g;
}
// ganti durian global: pohon, lapak, gerobak otomatis memakai kulit baru
durian=durianV4;

function durianUtuhV4(){return durianV4(0.56);}
function durianBelahV4(){
 const g=new THREE.Group();
 const skin=durianSkinTex();
 // cangkang belakang bertekstur
 const shell=new THREE.Mesh(new THREE.SphereGeometry(0.62,26,18),
  new THREE.MeshStandardMaterial({map:skin,bumpMap:skin,bumpScale:0.35,roughness:0.94}));
 shell.position.z=-0.14;shell.scale.set(1,1.18,0.62);
 shell.castShadow=true;shell.receiveShadow=true;g.add(shell);
 // duri piramida rapat di cangkang belakang + keliling tepi belahan
 const dirs=[];
 for(let i=0;i<200;i++){
  const th=i*2.39996,ph=Math.acos(1-2*(i+0.5)/200);
  const dir=new THREE.Vector3(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th));
  if(dir.z<0.28)dirs.push(dir);
 }
 const inst=new THREE.InstancedMesh(durianSpikeGeo(0.062,0.21),durianSpikeMat,dirs.length+48);
 const d=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),col=new THREE.Color();
 const tintA=new THREE.Color(0xffffff),tintB=new THREE.Color(0xffe9a0);
 dirs.forEach((dir,i)=>{
  d.position.set(dir.x*0.6,dir.y*0.71,-0.14+dir.z*0.36);
  const n=new THREE.Vector3(dir.x,dir.y*0.85,dir.z*1.5).normalize();
  d.quaternion.setFromUnitVectors(up,n);
  d.rotateY(((i*53)%10)/10*Math.PI);
  const sc=0.85+((i*37)%10)/10*0.35;d.scale.set(sc,sc,sc);
  d.updateMatrix();inst.setMatrixAt(i,d.matrix);
  col.copy(tintA).lerp(tintB,((i*41)%10)/10*0.45);inst.setColorAt(i,col);
 });
 for(let i=0;i<48;i++){ // tepi belahan: duri mengarah keluar radial
  const a=i/48*Math.PI*2;
  const dir=new THREE.Vector3(Math.cos(a),Math.sin(a),0.12).normalize();
  d.position.set(Math.cos(a)*0.6,Math.sin(a)*0.71,-0.06);
  d.quaternion.setFromUnitVectors(up,dir);
  d.rotateY(((i*31)%10)/10*Math.PI);
  const sc=0.8+((i*17)%10)/10*0.3;d.scale.set(sc,sc,sc);
  d.updateMatrix();inst.setMatrixAt(dirs.length+i,d.matrix);
  col.copy(tintA).lerp(tintB,((i*23)%10)/10*0.45);inst.setColorAt(dirs.length+i,col);
 }
 inst.castShadow=false;inst.receiveShadow=true;g.add(inst);
 // kulit dalam putih krem bertekstur lembut
 const inner=new THREE.Mesh(new THREE.SphereGeometry(0.53,24,16),
  new THREE.MeshStandardMaterial({color:0xf6ead0,roughness:0.85,
   bumpMap:durianFleshTex(),bumpScale:0.12}));
 inner.position.z=0.1;inner.scale.set(0.9,1.08,0.42);
 inner.castShadow=true;inner.receiveShadow=true;g.add(inner);
 // sekat antar juring krem
 [[0,0,0],[-0.02,0,0.9],[0.02,0,-0.9]].forEach(s=>{
  const sept=box(0.045,1.02,0.1,0xe9d9b4,s[0],s[1],0.3);
  sept.rotation.z=s[2];sept.material=new THREE.MeshStandardMaterial({color:0xe9d9b4,roughness:0.9});
  g.add(sept);
 });
 // daging kuning emas tebal mengkilap lembut + highlight pucat
 const fleshMat=new THREE.MeshStandardMaterial({map:durianFleshTex(),
  bumpMap:durianFleshTex(),bumpScale:0.05,roughness:0.42});
 const pods=[[-0.24,0.28,0.24],[0.24,0.28,0.24],[-0.24,-0.29,0.23],[0.24,-0.29,0.23],[0,0.0,0.26]];
 pods.forEach((p,i)=>{
  const pod=new THREE.Mesh(new THREE.SphereGeometry(p[2],20,14),fleshMat);
  pod.position.set(p[0],p[1],0.3);pod.scale.set(0.94,1.22,0.66);
  pod.rotation.z=(i%2?1:-1)*0.1;pod.castShadow=true;pod.receiveShadow=true;g.add(pod);
  const hl=sph(p[2]*0.3,0xfff3c0,p[0]-0.06,p[1]+0.12,0.45,0.75,1.1,0.3);
  hl.material=new THREE.MeshStandardMaterial({color:0xfff0b0,roughness:0.25,
   emissive:0xffdf7a,emissiveIntensity:0.12,transparent:true,opacity:0.55});
  hl.castShadow=false;g.add(hl);
 });
 // biji coklat mengintip di sela daging
 [[-0.02,0.4,0.33],[0.29,-0.03,0.34],[-0.31,-0.06,0.33],[0.03,-0.46,0.33]].forEach(p=>{
  const seed=sph(0.068,0x7a4a22,p[0],p[1],p[2],0.85,1.25,0.55);
  seed.material=new THREE.MeshStandardMaterial({color:0x7a4a22,roughness:0.32});
  seed.rotation.z=p[0]*1.2;g.add(seed);
  const sh=sph(0.022,0xc99a5e,p[0]-0.02,p[1]+0.035,p[2]+0.035,0.8,1.2,0.4);
  sh.castShadow=false;g.add(sh);
 });
 const stem=durianStem(0.56);stem.position.z=-0.14;g.add(stem);
 return g;
}
ASSETS['durian-utuh-v4']=()=>durianUtuhV4();
ASSETS['durian-belah-v4']=()=>durianBelahV4();
ASSETS['pohon-durian-dewasa-v4']=()=>pohonV3(5.4,10);
ASSETS['lapak-es-durian-v4']=()=>lapakV3();
ASSETS['gerobak-v4']=()=>gerobakV3();
CAT['durian-utuh-v4']='benda';CAT['durian-belah-v4']='benda';
CAT['pohon-durian-dewasa-v4']='tanaman';CAT['lapak-es-durian-v4']='bangunan';
CAT['gerobak-v4']='benda';

// ===== WRAPPER ASET TERKUNCI (lock 2026-12-19) =====
function character(o={}){
 const opts={...o};
 if(o.shirt===0xf2762e){opts.hoodie=true;opts.emblem=true;opts.stripe=0x8a2f3a;}
 else if(o.shirt===0xd96a9b){opts.hairStyle='sanggul';opts.female=true;opts.skirt=0x8a4a6e;opts.buttons=true;opts.stripe=null;}
 else if(o.shirt===0x3f7fbf){opts.hairStyle='topi';opts.stripe=null;opts.shoe=0x2b2b30;opts.sole=0xf5f0e6;}
 else if(o.shirt===0x53a05a){opts.hairStyle='cepak';opts.width=1.08;opts.shoe=0x2b2b30;opts.sole=0xf5f0e6;}
 else if(o.shirt===0x8a5fc0){opts.hairStyle='peci';opts.width=1.12;opts.stripe=null;opts.shoe=0x2b2b30;opts.sole=0xf5f0e6;}
 const inner=characterV3(opts);inner.scale.setScalar(0.88);
 if(opts.width)inner.scale.x*=opts.width;
 const g=new THREE.Group();g.add(inner);g.userData=inner.userData;
 ALLCHARS.push(g);return g;
}
function tree(h=5,fruits=0,canopyCols=null){
 const inner=pohonV3(h,fruits,canopyCols?0xd8e6a0:0);inner.scale.setScalar(0.92);
 const g=new THREE.Group();g.add(inner);g.userData=inner.userData;
 ALLTREES.push(g);return g;
}
function seedling(s=1){const g=bibitV3();g.scale.setScalar(0.8*s);return g;}
function bananaPlant(s=1){const g=pisangV3();g.scale.setScalar(0.8*s);ALLTREES.push(g);return g;}
function house(x,z,wall,roofC,s=1){
 const g=rumahV3();g.position.set(x,0,z);g.scale.setScalar(0.96*s);return g;
}
function motor(color=0x2456c8){
 const inner=motorBebekV3(color);inner.scale.setScalar(0.96);
 const g=new THREE.Group();g.add(inner);g.userData=inner.userData;return g;
}
function stall(sign,signBg,roofC=0xc8452c){return lapakV3(sign,signBg);}
function bucket(c=0x2e7fc2){
 const g=new THREE.Group();
 g.add(cyl(0.38,0.3,0.68,c,0,0,0,20));
 [0.2,-0.05,-0.28].forEach(y=>{
  const rib=new THREE.Mesh(new THREE.TorusGeometry(0.385-(0.2-y)*0.09,0.022,8,24),M(0x256aa8,0.6));
  rib.position.y=y;rib.rotation.x=Math.PI/2;rib.castShadow=true;g.add(rib);});
 const rim=new THREE.Mesh(new THREE.TorusGeometry(0.38,0.045,10,24),M(c,0.6));
 rim.position.y=0.34;rim.rotation.x=Math.PI/2;rim.castShadow=true;g.add(rim);
 const water=cyl(0.35,0.35,0.05,0xa8dcf5,0,0.31,0,20);
 water.material=new THREE.MeshStandardMaterial({color:0xa8dcf5,roughness:0.15});
 g.add(water);
 const handle=new THREE.Mesh(new THREE.TorusGeometry(0.37,0.028,8,22,Math.PI),M(0x555f6a,0.5));
 handle.position.y=0.35;handle.castShadow=true;g.add(handle);
 return g;
}
function poleV3(){
 const pts=[];for(let i=0;i<=12;i++){const t=i/12;
  pts.push(new THREE.Vector3(-1.35+t*2.7,-Math.sin(t*Math.PI)*0.07,0));}
 const pole=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,0.045,8),M(0xa8845a,0.85));
 pole.castShadow=true;return pole;
}

function newShot(skyTop,skyBot,fogC){
 const g=new THREE.Group();g.visible=false;scene.add(g);
 g.add(skyDome(skyTop,skyBot));
 const s={g,fog:fogC,anim:null,card:null};shots.push(s);return s;
}
const heroOpts={shirt:0xf2762e,stripe:0x8a2f3a,pants:0x1f6f6b};
const driftClouds=(cl,t)=>cl.forEach((c,i)=>{c.position.x=c.userData.x0+((t*0.22+i*3.7)%9)-4.5;});
const clamp01=v=>Math.max(0,Math.min(1,v));
const easeIO=v=>{v=clamp01(v);return v<0.5?2*v*v:1-Math.pow(-2*v+2,2)/2;};
const easeOut=v=>1-Math.pow(1-clamp01(v),3);
const easeBack=v=>{v=clamp01(v);const c=1.9;return 1+(c+1)*Math.pow(v-1,3)+c*Math.pow(v-1,2);};
const seg=(t,a,b)=>easeIO((t-a)/(b-a));
const lerp=(a,b,k)=>a+(b-a)*k;
const segBack=(t,a,b)=>easeBack((t-a)/(b-a));
const segOut=(t,a,b)=>easeOut((t-a)/(b-a));
// anticipation: mundur kecil dulu lalu melesat melewati target dan menetap
function segAnt(t,a,b){const v=clamp01((t-a)/(b-a));
 if(v<0.28)return -0.14*Math.sin(v/0.28*Math.PI*0.5);
 const w=(v-0.28)/0.72;return -0.14+1.14*easeBack(w);}
const pulse=(t,a,b)=>Math.sin(clamp01((t-a)/(b-a))*Math.PI);
const cyc=(t,p,ph=0)=>(((t/p+ph)%1)+1)%1;
const ALLCHARS=[];const ALLTREES=[];const BIRDS=[];
function addBirds(g,n=3,y=8.6){
 for(let i=0;i<n;i++){const b=new THREE.Group();
  const wm=new THREE.MeshBasicMaterial({color:0x33506b,side:THREE.DoubleSide});
  [-1,1].forEach(sd=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(0.62,0.2),wm);
   w.position.x=0.3*sd;b.add(w);b.userData[sd<0?'wl':'wr']=w;});
  b.userData={...b.userData,ph:i*2.3,y:y+i*0.7,sp:0.55+i*0.13};
  g.add(b);BIRDS.push(b);}
}
function animBirds(t){BIRDS.forEach(b=>{const u=b.userData;
 const x=-14+((t*u.sp+u.ph*4)%30);
 b.position.set(x,u.y+Math.sin(t*1.3+u.ph)*0.35,-13-u.ph);
 const flap=Math.sin(t*9+u.ph)*0.75;
 u.wl.rotation.z=flap;u.wr.rotation.z=-flap;});}
// v5: pose direset netral sebelum anim tiap frame -> renderFrame idempoten, tidak ada rotasi menumpuk
function resetPoses(){ALLCHARS.forEach(c=>{const u=c.userData;
 u.torso.rotation.set(0,0,0);u.torso.scale.set(1,1,1);u.torso.position.set(0,1.02,0);
 u.headG.rotation.set(0,0,0);u.headG.position.set(0,u.HEAD_Y,0);u.headG.scale.set(1,1,1);
 u.armL.rotation.set(-0.18,0,-0.3);u.armR.rotation.set(-0.18,0,0.3);
 if(u.elbowL){u.elbowL.rotation.set(-0.58,0,0.38);u.elbowR.rotation.set(-0.58,0,-0.38);}
 u.legL.rotation.set(0,0,0.04);u.legR.rotation.set(0,0,-0.04);
 c.rotation.z=0;c.position.y=c.userData.baseY||0;});}
function idleAll(t){ALLCHARS.forEach((c,i)=>{
 const u=c.userData,ph=i*1.73;
 const br=Math.sin(t*2.3+ph);
 u.torso.scale.x*=1+br*0.022;u.torso.scale.y*=1+br*0.03;u.torso.scale.z*=1+br*0.022;
 const shift=Math.sin(t*0.85+ph); // pindah tumpuan berat
 u.torso.rotation.z+=shift*0.035;u.torso.position.x+=shift*0.025;
 u.headG.position.y=u.HEAD_Y+Math.sin(t*2.3+ph)*0.022;
 u.headG.rotation.z+=Math.sin(t*1.2+ph)*0.035-shift*0.02;
 u.headG.rotation.y+=Math.sin(t*0.47+ph*2.1)*0.09+Math.sin(t*1.63+ph)*0.025; // lirik-lirik
 u.headG.rotation.x+=Math.sin(t*0.9+ph)*0.03;
 u.armL.rotation.x+=Math.sin(t*1.7+ph)*0.075;u.armR.rotation.x+=Math.cos(t*1.55+ph)*0.075;
 u.armL.rotation.z+=Math.sin(t*1.3+ph)*0.03;u.armR.rotation.z+=Math.cos(t*1.45+ph)*0.03;
 if(u.elbowL){u.elbowL.rotation.x+=Math.sin(t*2.0+ph)*0.07;u.elbowR.rotation.x+=Math.cos(t*1.85+ph)*0.07;}
 const blinkPhase=cyc(t,3.4,ph*0.37);
 const blink=blinkPhase<0.032?0.1:1;
 Object.values(u.faces).forEach(f=>{if(f.visible)f.scale.y=blink;});
});}
function swayTrees(t){const gust=0.6+0.4*Math.sin(t*0.37)+0.25*Math.sin(t*1.13);
 ALLTREES.forEach((tr,i)=>{
  tr.rotation.z=Math.sin(t*1.05+i*1.4)*0.022*gust+Math.sin(t*2.6+i)*0.006;
  tr.rotation.x=Math.cos(t*0.83+i*2.1)*0.012*gust;});}

function moneyBill(){const g=new THREE.Group();
 const b=box(0.62,0.3,0.02,0x7fc97f,0,0,0);g.add(b);
 const t=textPlane('Rp',0.34,0.2,'#e8f7e8','#1e6b2e',90);t.position.z=0.02;g.add(t);return g;}
function rootSystem(){
 const g=new THREE.Group();
 const mat=M(0x8a6a44,0.95),mat2=M(0xa8845a,0.95);
 for(let i=0;i<7;i++){
  const a=(i/7)*Math.PI*2+0.25, dx=Math.cos(a), dz=Math.sin(a)*0.35;
  const pts=[new THREE.Vector3(dx*0.25,0.25,1.55+dz*0.3),
   new THREE.Vector3(dx*0.85,-0.55,1.8+dz*0.5),
   new THREE.Vector3(dx*1.55,-1.45,1.95+dz*0.6),
   new THREE.Vector3(dx*2.25,-2.5,2.0+dz*0.6)];
  const tube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),14,0.11,7),mat);
  tube.castShadow=false;g.add(tube);
  for(let j=0;j<3;j++){const bp=pts[1+j];
   const bpts=[bp,new THREE.Vector3(bp.x+dx*0.45+(j-1)*0.3,bp.y-0.55,bp.z+0.08),
    new THREE.Vector3(bp.x+dx*0.8+(j-1)*0.55,bp.y-1.15,bp.z+0.1)];
   const br=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bpts),8,0.045,6),mat2);
   br.castShadow=false;g.add(br);}
 }
 // akar tunggang tengah
 const tap=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
  new THREE.Vector3(0,0.3,1.6),new THREE.Vector3(0.12,-1.1,1.85),new THREE.Vector3(-0.08,-2.5,1.95),new THREE.Vector3(0.05,-3.3,2.0)]),12,0.15,8),mat);
 tap.castShadow=false;g.add(tap);
 return g;}
// ===== ASET BARU LELE BIOFLOK (se-gaya terkunci) =====
function lele(s=1,col=0x4a5560,belly=0x9aa5a0){
 const g=new THREE.Group();
 const body=cap3(0.16,0.62,col,0,0,0);body.rotation.z=Math.PI/2;body.scale.set(1,1,0.82);g.add(body);
 const bel=sph(0.15,belly,0.02,-0.07,0,2.2,0.75,0.8);g.add(bel);
 const head=sph(0.2,col,0.42,0.01,0,1.05,0.78,1.15);g.add(head);
 // ekor pipih
 const tail=cone(0.2,0.42,col,-0.62,0,0,14);tail.rotation.z=Math.PI/2;tail.scale.set(1,1,0.28);g.add(tail);
 g.userData.tail=tail;
 // sirip punggung + dada
 const fin=cone(0.13,0.5,col,-0.08,0.17,0,10);fin.rotation.z=1.25;fin.scale.z=0.25;g.add(fin);
 [-1,1].forEach(sd=>{
  const pf=cone(0.09,0.26,col,0.28,-0.1,0.17*sd,10);pf.rotation.x=sd*1.1;pf.scale.z=0.4;g.add(pf);
  g.add(sph(0.035,0x14181c,0.52,0.09,0.13*sd));
  g.add(sph(0.013,0xffffff,0.545,0.105,0.145*sd));
  // kumis lele
  for(let i=0;i<2;i++){
   const pts=[new THREE.Vector3(0.58,-0.03-i*0.05,0.1*sd),
    new THREE.Vector3(0.78,-0.08-i*0.09,0.2*sd),
    new THREE.Vector3(0.94,-0.2-i*0.12,0.3*sd)];
   const w=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),8,0.012,5),M(0x2e363d,0.8));
   g.add(w);
  }
 });
 // mulut
 const mouth=new THREE.Mesh(new THREE.TorusGeometry(0.09,0.016,8,18,Math.PI),M(0x2e363d,0.8));
 mouth.position.set(0.6,-0.05,0);mouth.rotation.set(0,Math.PI/2,Math.PI);g.add(mouth);g.userData.mouth=mouth;
 g.traverse(o=>{o.castShadow=false;});
 g.scale.setScalar(s);return g;
}
function kolamTerpal(r=2.25,h=1.05){
 const g=new THREE.Group();
 // rangka kawat + terpal biru
 const wall=new THREE.Mesh(new THREE.CylinderGeometry(r,r*0.97,h,36,1,true),
  new THREE.MeshStandardMaterial({color:0x1f6fb8,roughness:0.55,side:THREE.DoubleSide}));
 wall.position.y=h/2;wall.castShadow=true;wall.receiveShadow=true;g.add(wall);
 const inner=new THREE.Mesh(new THREE.CylinderGeometry(r*0.96,r*0.94,h*0.96,36,1,true),
  new THREE.MeshStandardMaterial({color:0x174a7d,roughness:0.7,side:THREE.BackSide}));
 inner.position.y=h/2;g.add(inner);
 // garis jahitan terpal
 [0.25,0.55,0.85].forEach(f=>{
  const ring=new THREE.Mesh(new THREE.TorusGeometry(r+0.012,0.018,8,44),M(0x185a96,0.6));
  ring.position.y=h*f;ring.rotation.x=Math.PI/2;g.add(ring);});
 const rim=new THREE.Mesh(new THREE.TorusGeometry(r,0.055,10,44),M(0x2b86cf,0.5));
 rim.position.y=h;rim.rotation.x=Math.PI/2;rim.castShadow=true;g.add(rim);
 // tiang rangka keliling
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2;
  g.add(cyl(0.035,0.035,h+0.12,0x8a8f96,Math.cos(a)*(r+0.05),(h+0.12)/2,Math.sin(a)*(r+0.05),8));}
 // air (warna bisa dianimasi)
 const waterMat=new THREE.MeshStandardMaterial({color:0x3f7d5a,roughness:0.18,transparent:true,opacity:0.94});
 const water=new THREE.Mesh(new THREE.CircleGeometry(r*0.95,36),waterMat);
 water.rotation.x=-Math.PI/2;water.position.y=h-0.14;water.receiveShadow=true;g.add(water);
 // busa bioflok
 const foam=new THREE.Group();
 for(let i=0;i<30;i++){const a=rnd()*Math.PI*2,rr=Math.sqrt(rnd())*r*0.88;
  const b=sph(0.035+rnd()*0.06,0xf3ead2,Math.cos(a)*rr,h-0.1,Math.sin(a)*rr,1,0.45,1);
  b.castShadow=false;foam.add(b);}
 foam.visible=false;g.add(foam);
 const ripples=[];
 for(let i=0;i<4;i++){const rm=new THREE.MeshBasicMaterial({color:0xeaf7ff,transparent:true,opacity:0.5,side:THREE.DoubleSide});
  const ring=new THREE.Mesh(new THREE.RingGeometry(0.42,0.5,30),rm);
  ring.rotation.x=-Math.PI/2;ring.position.set((rnd()-0.5)*r*1.1,h-0.09,(rnd()-0.5)*r*1.1);
  ring.userData.ph=rnd();g.add(ring);ripples.push(ring);}
 const bubbles=new THREE.Group();
 for(let i=0;i<14;i++){const a=rnd()*Math.PI*2,rr=Math.sqrt(rnd())*r*0.8;
  const b=sph(0.025+rnd()*0.035,0xeaf7ff,Math.cos(a)*rr,h-0.3,Math.sin(a)*rr);
  b.material=new THREE.MeshBasicMaterial({color:0xeaf7ff,transparent:true,opacity:0.75});
  b.castShadow=false;b.userData={ph:rnd(),sp:0.25+rnd()*0.4,x:b.position.x,z:b.position.z};
  bubbles.add(b);}
 g.add(bubbles);
 g.userData={water,waterMat,foam,r,h,ripples,bubbles};
 return g;
}
function jaringPanen(){
 const g=new THREE.Group();
 const rim=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.045,10,32),M(0x6b4a2a,0.7));
 rim.rotation.x=Math.PI/2;rim.castShadow=true;g.add(rim);
 const netMat=new THREE.MeshBasicMaterial({color:0xd8e4d8,wireframe:true,transparent:true,opacity:0.55});
 const net=new THREE.Mesh(new THREE.ConeGeometry(0.6,0.85,14,5,true),netMat);
 net.position.y=-0.43;net.rotation.x=Math.PI;g.add(net);
 const pole=cyl(0.04,0.045,2.3,0xa8845a,0,0.55,-0.62,10);pole.rotation.x=0.5;g.add(pole);
 g.userData.net=net;return g;
}
function timbangan(){
 const g=new THREE.Group();
 g.add(box(0.95,0.16,0.8,0x3f7fbf,0,0.08,0));
 g.add(box(0.8,0.1,0.66,0x2b5a8a,0,0.2,0));
 const post=cyl(0.05,0.06,1.15,0x8a8f96,0,0.78,-0.18,10);g.add(post);
 const dial=cyl(0.42,0.42,0.14,0xf5f0e6,0,1.55,-0.18,28);dial.rotation.x=Math.PI/2;g.add(dial);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.035,10,32),M(0xc22e2e,0.55));
 ring.position.set(0,1.55,-0.1);g.add(ring);
 for(let i=0;i<9;i++){const a=-2.2+i*0.55;
  g.add(box(0.035,0.11,0.02,0x333333,Math.sin(a)*0.33,1.55+Math.cos(a)*0.33,-0.09));}
 const needle=box(0.035,0.34,0.025,0xc22e2e,0,0.13,0);
 const needleG=new THREE.Group();needleG.position.set(0,1.55,-0.08);needleG.add(needle);
 needleG.add(sph(0.05,0x333333,0,0,0.01));g.add(needleG);
 const arm=box(0.08,0.08,0.85,0x8a8f96,0,1.98,0.12);g.add(arm);
 const hook=cyl(0.018,0.018,0.4,0x555f6a,0,1.76,0.48,8);g.add(hook);
 g.userData.needle=needleG;return g;
}
function emberPakan(){
 const g=bucket(0x2e7fc2);
 for(let i=0;i<16;i++){const a=rnd()*Math.PI*2,rr=rnd()*0.24;
  g.add(sph(0.055,0x8a5a33,Math.cos(a)*rr,0.37+rnd()*0.05,Math.sin(a)*rr));}
 const scoop=new THREE.Group();scoop.position.set(0.3,0.48,0.15);scoop.rotation.z=-0.5;
 scoop.add(cyl(0.14,0.11,0.16,0xf2b134,0,0,0,16));
 scoop.add(box(0.3,0.035,0.07,0xd89a26,0.24,0.05,0));
 for(let i=0;i<6;i++)scoop.add(sph(0.04,0x8a5a33,(rnd()-0.5)*0.16,0.1,(rnd()-0.5)*0.16));
 g.add(scoop);g.userData.scoop=scoop;return g;
}
function kantongBibit(){
 const g=new THREE.Group();
 const bagMat=new THREE.MeshStandardMaterial({color:0xcfeafb,roughness:0.15,transparent:true,opacity:0.45});
 const bag=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.38,0.85,20),bagMat);
 bag.castShadow=true;g.add(bag);
 const wat=cyl(0.33,0.36,0.55,0x4a9ad4,0,-0.1,0,20);
 wat.material=new THREE.MeshStandardMaterial({color:0x7fc4e8,roughness:0.2,transparent:true,opacity:0.75});g.add(wat);
 const knot=cone(0.1,0.22,0xcfeafb,0,0.52,0,12);g.add(knot);
 const fish=[];
 for(let i=0;i<5;i++){const f=lele(0.42,0x2e363d);f.position.set((rnd()-0.5)*0.35,-0.25+rnd()*0.4,(rnd()-0.5)*0.35);
  f.rotation.y=rnd()*Math.PI*2;g.add(f);fish.push(f);}
 g.userData.fish=fish;return g;
}
function karungIkan(){
 const g=new THREE.Group();
 const sack=sph(0.5,0xd8c9a0,0,0.42,0,1,0.95,0.9);g.add(sack);
 g.add(cyl(0.2,0.3,0.28,0xc9b586,0,0.92,0,16));
 const tie=new THREE.Mesh(new THREE.TorusGeometry(0.21,0.035,8,20),M(0x8a5a33,0.8));
 tie.position.y=0.84;tie.rotation.x=Math.PI/2;g.add(tie);
 for(let i=0;i<3;i++){const f=lele(0.55);f.position.set(-0.25+i*0.25,0.78,0.3);
  f.rotation.set(0.4,i*0.8,0.5);g.add(f);}
 return g;
}
function percikan(n=14,col=0xbfe6f7){
 const g=new THREE.Group();const drops=[];
 for(let i=0;i<n;i++){const d=sph(0.045,col,0,0,0);d.castShadow=false;
  d.userData={a:i/n*Math.PI*2,sp:0.7+rnd()*0.8};g.add(d);drops.push(d);}
 g.userData.drops=drops;return g;
}
function animPercikan(g,k){
 g.visible=k>0&&k<1;
 g.userData.drops.forEach(d=>{const u=d.userData;
  d.position.set(Math.cos(u.a)*k*u.sp,Math.sin(k*Math.PI)*0.55*k+0.05,Math.sin(u.a)*k*u.sp*0.6);
  const sc=1-k*0.5;d.scale.set(sc,sc*1.4,sc);});
}
function animKolam(kolam,t,baseY=null,bubbleAmt=1){
 const u=kolam.userData;
 if(baseY!==null)u.water.position.y=baseY+Math.sin(t*2.6)*0.012;
 u.foam.rotation.y=t*0.05;u.foam.position.y=Math.sin(t*2.2)*0.015;
 u.ripples.forEach(ring=>{const k=cyc(t,2.3,ring.userData.ph);
  const sc=0.35+k*1.7;ring.scale.set(sc,sc,sc);
  ring.material.opacity=0.5*(1-k);ring.position.y=u.water.position.y+0.015;});
 u.bubbles.visible=bubbleAmt>0.03;
 u.bubbles.children.forEach(b=>{const k=cyc(t,1/b.userData.sp,b.userData.ph);
  b.position.set(b.userData.x+Math.sin(t*3+b.userData.ph*9)*0.03,
   u.water.position.y-0.34+k*0.36,b.userData.z);
  const sc=(0.6+k*0.7)*bubbleAmt;b.scale.set(sc,sc,sc);});
}
function ikanBerenang(g,kolam,t,n=7,s=0.75,col=0x4a5560,dead=false){
 if(!g.userData.fish){
  g.userData.fish=[];
  for(let i=0;i<n;i++){const f=lele(s*(0.8+rnd()*0.45),dead?0x8a9296:col);
   f.userData={a:rnd()*Math.PI*2,r:0.4+rnd()*0.85,sp:(0.4+rnd()*0.45)*(i%2?1:-1),ph:rnd()*7,leapP:2.4+rnd()*2.2};
   g.add(f);g.userData.fish.push(f);}
 }
 const topY=kolam.userData.h-0.22;
 g.userData.fish.forEach((f,i)=>{const u=f.userData;
  if(dead){
   f.position.set(Math.cos(u.a)*u.r,topY+0.06+Math.sin(t*1.2+u.ph)*0.015,Math.sin(u.a)*u.r);
   f.rotation.set(0,-u.a,Math.PI*0.92);
  }else{
   const a=u.a+t*u.sp;
   let y=topY-0.02+Math.sin(t*2.4+u.ph)*0.055;
   let pitch=Math.sin(t*6.5+u.ph)*0.13;
   const lk=cyc(t,u.leapP,u.ph*0.31);
   if(i%3===0&&lk<0.16){const k=lk/0.16; // lompat keluar air
    y+=Math.sin(k*Math.PI)*0.5;pitch+=Math.cos(k*Math.PI)*0.85;}
   f.position.set(Math.cos(a)*u.r,y,Math.sin(a)*u.r);
   f.rotation.y=-a+(u.sp>0?0:Math.PI)+Math.sin(t*7+u.ph)*0.16;
   f.rotation.z=pitch;
   f.rotation.x=Math.sin(t*5.2+u.ph)*0.1;
   if(f.userData.tail)f.userData.tail.rotation.y=Math.sin(t*10+u.ph)*0.55;
   if(f.userData.mouth){const ms=1+Math.max(0,Math.sin(t*3.1+u.ph))*0.35;f.userData.mouth.scale.set(ms,ms,ms);}
  }});
}
// ===== SCENE LELE BIOFLOK =====
function setArm(c,side,rz,rx,erz,erx){
 const u=c.userData;
 if(side<0){u.armL.rotation.z=rz;u.armL.rotation.x=rx;u.elbowL.rotation.z=erz;u.elbowL.rotation.x=erx;}
 else{u.armR.rotation.z=rz;u.armR.rotation.x=rx;u.elbowR.rotation.z=erz;u.elbowR.rotation.x=erx;}
}
function posePinggang(c,k=1){
 if(k<0.02)return;
 setArm(c,-1,lerp(-0.3,-0.62,k),-0.18,lerp(0.38,1.6,k),-0.2);
 setArm(c,1,lerp(0.3,0.62,k),-0.18,lerp(-0.38,-1.6,k),-0.2);
}
function poseSilang(c,k=1){ // tangan bersilang di dada, bosan menunggu
 setArm(c,-1,lerp(-0.34,-0.55,k),lerp(0,-0.62,k),lerp(0.3,1.35,k),lerp(-0.3,-0.85,k));
 setArm(c,1,lerp(0.34,0.55,k),lerp(0,-0.72,k),lerp(-0.3,-1.35,k),lerp(-0.3,-0.7,k));
}
function gesturNgomong(c,t,k=1){ // tangan kanan ngomong, kepala ikut
 if(k<0.02)return;
 const u=c.userData,w=Math.sin(t*5.2)*k;
 setArm(c,1,lerp(0.3,0.62,k),-0.95+w*0.35,lerp(-0.38,-0.6,k)+w*0.2,-0.35);
 u.headG.rotation.z+=Math.sin(t*5.2-0.6)*0.06*k;
 u.headG.rotation.x+=Math.max(0,Math.sin(t*2.6))*0.07*k;
}
function lingkungan(g,houseX=-3.9,opts={}){
 g.add(groundTex('#7fae56','#679a45','#93c26e'));
 const path=dirtPath(2.6,30);path.position.set(0.7,0.015,2.5);path.rotation.z=0.05;g.add(path);
 hills(g);const cl=clouds(g,5);grassTufts(g,70);flowers(g,16);
 g.add(house(houseX,-7.6,0xf2e3c2,0xa03c28,1.02));
 g.add(house(5.2,-8.6,0xd8ecf7,0x8a5a33,0.92));
 const t1=tree(5.0);t1.position.set(4.6,0,-4.8);g.add(t1);
 const t2=tree(4.2);t2.position.set(-5.6,0,-4.0);g.add(t2);
 const bp=bananaPlant(1.1);bp.position.set(-4.4,0,-2.2);g.add(bp);
 fence(g,-6.5,-2.6,-4.8);fence(g,3.0,6.5,-4.8);
 if(opts.birds!==false)addBirds(g,3,8.8);
 return cl;
}
const temanBiru=()=>character({shirt:0x3f7fbf,stripe:0xffffff,pants:0x444455,skin:0xb57748});
const temanHijau=()=>character({shirt:0x53a05a,stripe:0xffd94d,pants:0x6b4a2a,skin:0xa0683c});
const penjual=()=>character({shirt:0x8a5fc0,stripe:0xffffff,pants:0x333344,skin:0x9a6538});
const ibuPink=()=>character({shirt:0xd96a9b,stripe:0xffffff,pants:0xc98a5a,skin:0xc98a5a});

// ===== LELE V2 struktur baru (resep what-if: beat bervariasi, tiap kalimat gambar, shot size berganti) =====

function gerobakAngkut(){const g=new THREE.Group();
 g.add(texMesh(new THREE.BoxGeometry(2.5,0.28,1.45),plankTex('#9a683c'),0,0.92,0));
 [-0.62,0.62].forEach(z=>{g.add(box(2.5,0.5,0.08,0x7d5527,0,1.28,z));});
 [-1.2,1.2].forEach(x=>g.add(box(0.08,0.5,1.3,0x7d5527,x,1.28,0)));
 [-1,1].forEach(s=>{const wg=new THREE.Group();wg.position.set(-0.65,0.58,0.82*s);
  const tire=new THREE.Mesh(new THREE.TorusGeometry(0.5,0.08,12,30),M(0x2b2b30,0.9));tire.castShadow=true;wg.add(tire);
  for(let i=0;i<6;i++){const sp=cyl(0.022,0.022,0.9,0x8a5f33,0,0,0,8);sp.rotation.z=i*Math.PI/6;wg.add(sp);}
  wg.add(sph(0.12,0x6b4a2a,0,0,0));g.add(wg);(g.userData.wheels=g.userData.wheels||[]).push(wg);
  const h=cyl(0.045,0.045,1.25,0x8a5a33,1.75,1.05,0.5*s,10);h.rotation.z=Math.PI/2-0.18;g.add(h);
  const leg=cyl(0.05,0.05,0.85,0x6b4a2a,1.05,0.42,0.5*s,10);g.add(leg);});
 return g;}
function warungPecel(){const g=lapakV3('PECEL LELE','#fdf6e0',{pecel:true});
 const cover=sign('PECEL LELE',0,3.34,0.95,3.05,'#fdf6e0','#8a4a1e');g.add(cover);
 // tali + papan kecil menu di tiang, terbaca dari dekat
 const menu=sign('LELE + SAMBAL',1.62,2.05,0.78,1.35,'#1e4d3a','#ffffff');menu.rotation.z=-0.04;g.add(menu);
 return g;}
const senior=()=>character({shirt:0x53a05a,stripe:0xffd94d,pants:0x6b4a2a,skin:0x8a5a34});
function rain(g,n=170){
 const geo=new THREE.CylinderGeometry(0.009,0.009,0.62,5);
 const mat=new THREE.MeshBasicMaterial({color:0xd6efff,transparent:true,opacity:0.55});
 const inst=new THREE.InstancedMesh(geo,mat,n);
 inst.frustumCulled=false;
 const drops=[];
 for(let i=0;i<n;i++)drops.push({x:(rnd()-0.5)*14,y:2+rnd()*6.5,z:-3.5+rnd()*6,sp:6+rnd()*4.5});
 inst.userData.drops=drops;g.add(inst);return inst;}
const _rainDummy=new THREE.Object3D();
function animRain(inst,t){const drops=inst.userData.drops;
 for(let i=0;i<drops.length;i++){const u=drops[i];
  _rainDummy.position.set(u.x+((t*1.35)%3)-1.5,8.5-((8.5-u.y+t*u.sp)%7.5),u.z);
  _rainDummy.rotation.set(0,0,0.3);_rainDummy.updateMatrix();
  inst.setMatrixAt(i,_rainDummy.matrix);}
 inst.instanceMatrix.needsUpdate=true;}
function splashRings(g,n=16,area=9,zc=1.2){const grp=new THREE.Group();
 for(let i=0;i<n;i++){const rm=new THREE.MeshBasicMaterial({color:0xeaf7ff,transparent:true,opacity:0.55,side:THREE.DoubleSide});
  const ring=new THREE.Mesh(new THREE.RingGeometry(0.13,0.17,20),rm);
  ring.rotation.x=-Math.PI/2;
  ring.position.set((rnd()-0.5)*area,0.035,zc+(rnd()-0.5)*5);
  ring.userData.ph=rnd();grp.add(ring);}
 // genangan mengkilap
 for(let i=0;i<5;i++){const p=new THREE.Mesh(new THREE.CircleGeometry(0.55+rnd()*0.6,22),
   new THREE.MeshStandardMaterial({color:0x9fc8de,roughness:0.08,transparent:true,opacity:0.75}));
  p.rotation.x=-Math.PI/2;p.position.set((rnd()-0.5)*8,0.028,zc+(rnd()-0.5)*4.5);
  p.scale.y=0.55;p.receiveShadow=true;grp.add(p);}
 g.add(grp);return grp;}
function animSplashRings(grp,t){grp.children.forEach(ring=>{
 if(!ring.userData.ph&&ring.userData.ph!==0)return;
 const k=cyc(t,0.85,ring.userData.ph);const sc=0.4+k*1.9;
 ring.scale.set(sc,sc,sc);ring.material.opacity=0.55*(1-k);});}
function steam(g,x,y,z,n=9,scale=1,col=0xffffff){const grp=new THREE.Group();grp.position.set(x,y,z);
 for(let i=0;i<n;i++){const m=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.3,depthWrite:false});
  const p=new THREE.Mesh(new THREE.SphereGeometry(0.16,12,10),m);
  p.userData={ph:i/n,drift:(rnd()-0.5)*0.3};grp.add(p);}
 grp.userData.scale=scale;g.add(grp);return grp;}
function animSteam(grp,t){const sc=grp.userData.scale||1;
 grp.children.forEach(p=>{const k=cyc(t,2.6,p.userData.ph);
  p.position.set(p.userData.drift*k+Math.sin(t*2+p.userData.ph*9)*0.05*k,k*1.15*sc,0);
  const s=(0.55+k*1.7)*sc;p.scale.set(s,s*0.82,s);
  p.material.opacity=0.34*Math.sin(k*Math.PI);});}
function sign(txt,x,y,z,w=2.6,bg='#fdf6e0',fg='#8a4a1e'){const p=textPlane(txt,w,w*0.28,bg,fg,105);p.position.set(x,y,z);return p;}
function walk(c,t,amp=1){poseWalk(c,t,5.6,amp);}
// ===== LELE V3: gerak hidup (anticipation/overshoot, jalan+bob, idle, kedip),
// sub-cut kamera close-up tiap beat, lingkungan hidup, cahaya per adegan =====
// Struktur & timing sama dengan v2 (audit kalimat VO tetap berlaku).
function uangKipas(){const g=new THREE.Group();
 for(let i=0;i<5;i++){const b=moneyBill();b.position.set((i-2)*0.13,Math.abs(i-2)*-0.03,0);
  b.rotation.z=(i-2)*0.28;g.add(b);}
 return g;}
function ikanJatuh(n=5,s=0.4){const g=new THREE.Group();g.userData.fish=[];
 for(let i=0;i<n;i++){const f=lele(s,0x3c4650);f.userData.ph=i/n;g.add(f);g.userData.fish.push(f);}
 return g;}
function animIkanJatuh(g,t,from,to,active){
 g.visible=active;if(!active)return;
 g.userData.fish.forEach(f=>{const k=cyc(t,0.55,f.userData.ph);
  f.position.set(lerp(from[0],to[0],k),lerp(from[1],to[1],k)+Math.sin(k*Math.PI)*0.35,lerp(from[2],to[2],k));
  f.rotation.set(0,2.4,-0.7+k*1.1);});}
function butirPakan(n=16){const g=new THREE.Group();g.userData.dots=[];
 for(let i=0;i<n;i++){const d=sph(0.04,0x8a5a33,0,0,0);d.castShadow=false;
  d.userData={ph:rnd(),ox:(rnd()-0.5)*0.9,oz:(rnd()-0.5)*0.9};g.add(d);g.userData.dots.push(d);}
 return g;}
function animButirPakan(g,t,t0,from,to){
 const k0=(t-t0)/0.5;g.visible=k0>0&&k0<1.6;if(!g.visible)return;
 g.userData.dots.forEach(d=>{const k=clamp01(k0-d.userData.ph*0.25);
  d.position.set(lerp(from[0],to[0]+d.userData.ox,k),
   lerp(from[1],to[1],k)+Math.sin(k*Math.PI)*0.85,lerp(from[2],to[2]+d.userData.oz,k));
  d.visible=k>0&&k<1;});}

// ===== WARUNG ANTIUTANG v1: aset baru selevel terkunci =====
function canvasPlane(w,h,draw){
 const cv=document.createElement('canvas');cv.width=640;cv.height=Math.round(640*h/w);
 draw(cv.getContext('2d'),cv.width,cv.height);
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:0.85}));
 m.castShadow=true;return m;
}
function warungKelontong(){
 const g=new THREE.Group();
 // dinding belakang + samping
 g.add(texMesh(new THREE.BoxGeometry(6.6,3.6,0.22),plankTex('#f2e3c2'),0,1.8,-1.75));
 [-3.25,3.25].forEach(x=>g.add(texMesh(new THREE.BoxGeometry(0.22,3.6,3.6),plankTex('#e8d5ae'),x,1.8,0)));
 // lantai teras
 g.add(box(7.0,0.18,4.3,0xb8a888,0,0.09,0.15));
 // tiang depan
 [-3.15,-1.05,1.05,3.15].forEach(x=>g.add(box(0.17,3.7,0.17,0x8a5f33,x,1.85,1.72)));
 g.add(box(6.7,0.2,0.22,0x8a5f33,0,3.68,1.72));
 // atap genteng miring ke depan
 const roof=texMesh(new THREE.BoxGeometry(7.3,0.14,4.7),tileTexV3(8,4),0,4.12,-0.1);
 roof.rotation.x=0.21;g.add(roof);
 const roof2=texMesh(new THREE.BoxGeometry(7.3,0.12,2.4),tileTexV3(8,3),0,4.62,-1.85);
 roof2.rotation.x=-0.42;g.add(roof2);
 g.add(cyl(0.11,0.11,7.3,0xa03c28,0,4.78,-1.05,12)).children;
 g.children[g.children.length-1].rotation.z=Math.PI/2;
 // papan nama
 const nama=textPlane('WARUNG KELONTONG',4.6,0.78,'#1e6b4a','#ffffff',92,'#14503a');
 nama.position.set(0,3.28,1.86);g.add(nama);
 // rak sembako belakang: 3 tingkat penuh barang warna-warni
 const cols=[0xc22e2e,0xf2b134,0x2e7fc2,0x53a05a,0xd96a9b,0xf2762e,0x8a5fc0,0x2e9e8a];
 for(let r=0;r<3;r++){
  const y=1.55+r*0.62;
  g.add(box(5.9,0.08,0.5,0x9a683c,0,y-0.3,-1.42));
  for(let i=0;i<13;i++){
   const x=-2.7+i*0.45+((r*7+i*3)%3)*0.03;
   if((i+r)%4===3){ // botol
    g.add(cyl(0.09,0.1,0.42,cols[(i+r*3)%8],x,y-0.05,-1.42,12));
    g.add(cyl(0.035,0.05,0.14,cols[(i+r*3)%8],x,y+0.23,-1.42,10));
    g.add(cyl(0.04,0.04,0.05,0x333333,x,y+0.32,-1.42,10));
   }else{ // kotak / kaleng
    g.add(box(0.3,0.44,0.3,cols[(i*2+r)%8],x,y-0.04,-1.42));
    g.add(box(0.31,0.12,0.31,0xffffff,x,y+0.02,-1.42));
   }
  }
 }
 // etalase kaca kiri: toples permen + telur
 const etalase=new THREE.Group();etalase.position.set(-2.15,0,0.55);g.add(etalase);
 etalase.add(box(1.9,0.95,0.95,0x7d5527,0,0.62,0));
 const kaca=new THREE.Mesh(new THREE.BoxGeometry(1.86,0.78,0.9),
  new THREE.MeshStandardMaterial({color:0xbfe6f7,roughness:0.08,transparent:true,opacity:0.32}));
 kaca.position.set(0,1.48,0);etalase.add(kaca);
 etalase.add(box(1.94,0.07,0.98,0x8a5f33,0,1.9,0));
 for(let i=0;i<4;i++){
  const jar=cyl(0.17,0.17,0.5,cols[i*2],-0.66+i*0.44,1.38,0.1,16);etalase.add(jar);
  etalase.add(cyl(0.18,0.18,0.07,0xc22e2e,-0.66+i*0.44,1.67,0.1,16));
  for(let j=0;j<5;j++)etalase.add(sph(0.055,cols[(i+j)%8],-0.72+i*0.44+(j%3)*0.09,1.22+Math.floor(j/3)*0.16,0.32));
 }
 for(let i=0;i<6;i++)etalase.add(sph(0.085,0xf2d5ae,0.45+(i%3)*0.2,1.18+Math.floor(i/3)*0.13,-0.28,0.9,1.1,0.9));
 // karung beras + galon kanan
 [[2.55,0.5],[2.05,0.85]].forEach((p,i)=>{
  const karung=sph(0.42,i?0xf5f0e6:0xe8dcc0,p[0],0.55,p[1],1,1.25,0.85);g.add(karung);
  g.add(cyl(0.2,0.26,0.22,0xd8c8a8,p[0],1.12,p[1],14));
  const lab=textPlane('BERAS',0.5,0.24,'#ffffff','#1e6b4a',80);lab.position.set(p[0],0.62,p[1]+0.37);g.add(lab);
 });
 const galon=cyl(0.3,0.34,0.95,0x7fc4e8,3.0,0.66,-0.5,18);g.add(galon);
 g.add(cyl(0.1,0.16,0.3,0x7fc4e8,3.0,1.28,-0.5,14));
 // meja kasir depan tengah-kanan
 const meja=new THREE.Group();meja.position.set(0.75,0,0.85);g.add(meja);
 meja.add(texMesh(new THREE.BoxGeometry(2.7,1.05,1.0),plankTex('#9a683c'),0,0.7,0));
 meja.add(box(2.85,0.11,1.12,0x6b4a2a,0,1.28,0));
 for(let i=0;i<6;i++)meja.add(box(0.07,0.95,0.05,0x64431f,-1.15+i*0.46,0.7,0.52));
 g.userData.meja=meja;
 // lampu gantung dua, berkedip halus
 g.userData.lampMats=[];
 [-1.8,1.8].forEach(x=>{
  g.add(cyl(0.018,0.018,0.5,0x333333,x,3.45,0.9,8));
  const lamp=sph(0.14,0xfff3b0,x,3.14,0.9);
  lamp.material=new THREE.MeshStandardMaterial({color:0xfff3b0,emissive:0xffdf7a,emissiveIntensity:0.75,roughness:0.3});
  g.add(lamp);g.userData.lampMats.push(lamp.material);
  const shade=cone(0.3,0.24,0x1e6b4a,x,3.32,0.9,20);g.add(shade);
 });
 // kipas angin dinding berputar
 const kipas=new THREE.Group();kipas.position.set(-3.05,2.75,-0.4);kipas.rotation.y=Math.PI/2.4;g.add(kipas);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.035,10,32),M(0x9aa5ad,0.5));kipas.add(ring);
 const blades=new THREE.Group();kipas.add(blades);
 for(let i=0;i<3;i++){const b=sph(0.3,0xd8e2ea,0,0.2,0,0.55,1,0.12);
  const hold=new THREE.Group();hold.rotation.z=i*Math.PI*2/3;hold.add(b);blades.add(hold);}
 blades.add(sph(0.11,0x555f6a,0,0,0.03));
 g.userData.kipas=blades;
 return g;
}
function papanDilarang(){
 const g=new THREE.Group();
 [-0.62,0.62].forEach(x=>g.add(cyl(0.05,0.06,1.7,0x6b4a2a,x,0.85,0,10)));
 const p=textPlane('DILARANG\nNGUTANG',1.85,1.05,'#fff6f0','#c22e2e',118,'#c22e2e');
 p.position.set(0,1.95,0.03);g.add(p);
 const back=box(1.9,1.1,0.06,0x8a5f33,0,1.95,-0.03);g.add(back);
 // lingkaran coret
 const ring=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.045,10,36),
  new THREE.MeshStandardMaterial({color:0xc22e2e,roughness:0.5,emissive:0x8a1414,emissiveIntensity:0.35}));
 ring.position.set(0,1.95,0.09);g.add(ring);
 const slash=box(0.09,0.85,0.03,0xc22e2e,0,1.95,0.09);slash.rotation.z=0.7;g.add(slash);
 return g;
}
function bukuUtang(){
 const g=new THREE.Group();
 g.add(box(0.52,0.68,0.07,0x8a2f3a,0,0,0));
 g.add(box(0.47,0.62,0.03,0xfff8e8,0.015,0,0.045));
 const t=textPlane('BUKU\nUTANG',0.44,0.3,'#fff8e8','#8a2f3a',86,'#d8b88a');
 t.position.set(0.015,0.1,0.065);g.add(t);
 for(let i=0;i<3;i++)g.add(box(0.36,0.025,0.012,0xb8a888,0.015,-0.14-i*0.09,0.065));
 return g;
}
function stikerQRIS(w=0.62){
 return canvasPlane(w,w*1.18,(g,W,H)=>{
  g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
  g.fillStyle='#c22e2e';g.fillRect(0,0,W,H*0.16);
  g.fillStyle='#ffffff';g.font='900 92px sans-serif';g.textAlign='center';
  g.fillText('QRIS',W/2,H*0.125);
  // pola QR sederhana
  let s=13;const rnd2=()=>{s=(s*16807)%2147483647;return s/2147483647;};
  const n=13,cell=W*0.72/n,x0=W*0.14,y0=H*0.24;
  g.fillStyle='#1c1c22';
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(rnd2()>0.52)g.fillRect(x0+i*cell,y0+j*cell,cell*0.92,cell*0.92);
  [[0,0],[n-3,0],[0,n-3]].forEach(p=>{
   g.fillStyle='#1c1c22';g.fillRect(x0+p[0]*cell,y0+p[1]*cell,cell*3,cell*3);
   g.fillStyle='#ffffff';g.fillRect(x0+(p[0]+0.5)*cell,y0+(p[1]+0.5)*cell,cell*2,cell*2);
   g.fillStyle='#1c1c22';g.fillRect(x0+(p[0]+1)*cell,y0+(p[1]+1)*cell,cell,cell);});
  g.fillStyle='#333333';g.font='700 44px sans-serif';
  g.fillText('SCAN DI SINI',W/2,H*0.95);
 });
}
function kasirOtomatis(){
 const g=new THREE.Group();
 g.add(box(0.95,1.15,0.8,0x2e4a5e,0,0.58,0));
 g.add(box(1.0,0.1,0.85,0x1c2f3d,0,1.2,0));
 // layar miring
 const layar=new THREE.Group();layar.position.set(0,1.62,-0.08);layar.rotation.x=-0.28;g.add(layar);
 layar.add(box(0.92,0.72,0.08,0x1c1c22,0,0,0));
 const scr=canvasPlane(0.8,0.6,(c,W,H)=>{
  c.fillStyle='#123524';c.fillRect(0,0,W,H);
  c.fillStyle='#7dffb0';c.font='900 120px monospace';c.textAlign='center';
  c.fillText('Rp0',W/2,H*0.48);
  c.font='700 52px monospace';c.fillStyle='#c8ffe0';
  c.fillText('TUNAI / QRIS',W/2,H*0.78);
 });
 scr.position.z=0.05;layar.add(scr);
 // slot uang + laci
 g.add(box(0.55,0.06,0.04,0x111111,0,0.98,0.42));
 g.add(box(0.8,0.34,0.05,0x3d6076,0,0.42,0.41));
 g.add(sph(0.05,0xf7c948,0,0.42,0.46));
 // tombol angka
 for(let r=0;r<3;r++)for(let i=0;i<4;i++)
  g.add(box(0.11,0.07,0.04,[0xf5f0e6,0xf2b134,0x53a05a,0xc22e2e][i],-0.3+i*0.2,0.78-r*0.13,0.42));
 const qr=stikerQRIS(0.52);qr.position.set(0.62,1.05,0.3);qr.rotation.y=0.5;g.add(qr);
 // lampu status
 const lamp=sph(0.07,0x53e08a,-0.38,1.32,0.3);
 lamp.material=new THREE.MeshStandardMaterial({color:0x53e08a,emissive:0x2ea85e,emissiveIntensity:1.2,roughness:0.3});
 g.add(lamp);g.userData.lampMat=lamp.material;
 return g;
}
function robotKasir(){
 const g=new THREE.Group();
 const metal=0xb8c4cc,dark=0x3d4a54;
 // alas roda
 g.add(cyl(0.46,0.52,0.22,dark,0,0.14,0,24));
 [-0.3,0.3].forEach(x=>{const w=cyl(0.14,0.14,0.1,0x22242a,x,0.14,0.42,18);w.rotation.x=Math.PI/2;g.add(w);});
 // badan membulat
 const body=sph(0.52,metal,0,0.95,0,1,1.18,0.88);g.add(body);
 g.add(cyl(0.4,0.46,0.5,0x8fa4b0,0,0.5,0,24));
 // layar dada: tulisan KASIR + lampu
 const dada=canvasPlane(0.62,0.4,(c,W,H)=>{
  c.fillStyle='#16232e';c.fillRect(0,0,W,H);
  c.fillStyle='#ffd94d';c.font='900 130px sans-serif';c.textAlign='center';
  c.fillText('KASIR',W/2,H*0.62);
 });
 dada.position.set(0,1.08,0.45);dada.rotation.x=-0.12;g.add(dada);
 const lamp=sph(0.075,0xc22e2e,0,0.72,0.47);
 lamp.material=new THREE.MeshStandardMaterial({color:0xc22e2e,emissive:0xa01818,emissiveIntensity:1.1,roughness:0.3});
 g.add(lamp);g.userData.lampMat=lamp.material;
 // kepala kotak layar, mata datar tak berperasaan
 const head=new THREE.Group();head.position.set(0,1.95,0);g.add(head);g.userData.head=head;
 head.add(box(0.88,0.72,0.66,metal,0,0,0));
 head.add(box(0.74,0.56,0.05,0x16232e,0,0,0.34));
 [-0.19,0.19].forEach(x=>{
  const eye=box(0.2,0.045,0.03,0x7dffb0,x,0.08,0.375);
  eye.material=new THREE.MeshStandardMaterial({color:0x7dffb0,emissive:0x3ddc84,emissiveIntensity:1.4});
  head.add(eye);
 });
 const mouth=box(0.3,0.04,0.03,0x7dffb0,0,-0.16,0.375);
 mouth.material=new THREE.MeshStandardMaterial({color:0x7dffb0,emissive:0x3ddc84,emissiveIntensity:1.2});
 head.add(mouth);g.userData.mouth=mouth;
 [-0.5,0.5].forEach(x=>{const ear=cyl(0.11,0.11,0.1,0xf2b134,x,0,0,16);ear.rotation.z=Math.PI/2;head.add(ear);});
 const ant=cyl(0.025,0.025,0.42,dark,0.28,0.55,0,8);ant.rotation.z=-0.25;head.add(ant);
 const antBall=sph(0.07,0xc22e2e,0.34,0.78,0);
 antBall.material=new THREE.MeshStandardMaterial({color:0xc22e2e,emissive:0xa01818,emissiveIntensity:1.2});
 head.add(antBall);g.userData.antMat=antBall.material;
 // lengan mekanik bersendi
 g.userData.arms={};
 [-1,1].forEach(side=>{
  const sh=new THREE.Group();sh.position.set(0.52*side,1.28,0.05);g.add(sh);
  sh.add(sph(0.14,0xf2b134,0,0,0));
  const up=cyl(0.07,0.07,0.55,metal,0.1*side,-0.28,0,14);up.rotation.z=0.35*side;sh.add(up);
  const el=new THREE.Group();el.position.set(0.2*side,-0.55,0);sh.add(el);
  el.add(sph(0.1,dark,0,0,0));
  el.add(cyl(0.06,0.06,0.5,metal,0,-0.25,0,14));
  // capit dua jari
  [-1,1].forEach(f=>{const fg=box(0.05,0.26,0.05,dark,0.07*f,-0.6,0);fg.rotation.z=0.25*f;el.add(fg);});
  sh.rotation.z=0.25*side;el.rotation.x=-0.3;
  g.userData.arms[side<0?'L':'R']={sh,el};
 });
 return g;
}
function pisangBuah(){
 const g=new THREE.Group();
 for(let i=0;i<5;i++){
  const b=new THREE.Group();b.rotation.z=-0.5+i*0.25;b.rotation.y=(i-2)*0.3;
  for(let j=0;j<4;j++){
   const segm=cap3(0.072-j*0.007,0.13,j%2?0xf2c134:0xf7d154,Math.sin(j*0.55)*0.09,j*0.13,0);
   segm.rotation.z=-j*0.32;b.add(segm);
  }
  b.add(cyl(0.03,0.04,0.12,0x6b8a2e,0,-0.08,0,8));
  g.add(b);
 }
 return g;
}
function singkongBuah(){
 const g=new THREE.Group();
 [[0,0,0.15],[-0.16,-0.05,-0.2],[0.16,-0.04,0.5]].forEach(p=>{
  const s=new THREE.Group();s.position.set(p[0],p[1],0);s.rotation.z=p[2];
  const body=cap3(0.09,0.55,0x8a5a3a,0,0,0);body.scale.set(1,1,0.9);s.add(body);
  s.add(cone(0.07,0.3,0x7a4c2e,0,-0.48,0,12)).children;
  s.children[s.children.length-1].rotation.x=Math.PI;
  const cut=cyl(0.085,0.085,0.04,0xfff6e0,0,0.4,0,16);s.add(cut);
  const daun=cone(0.09,0.34,0x53a05a,0.05,0.58,0,10);daun.rotation.z=-0.5;s.add(daun);
  for(let i=0;i<4;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(0.092,0.012,8,20),M(0x6b4226,0.9));
   ring.position.y=-0.25+i*0.18;ring.rotation.x=Math.PI/2;s.add(ring);}
  g.add(s);
 });
 return g;
}
function pemindai(){
 const g=new THREE.Group();
 const frame=0x2e4a5e;
 [-0.85,0.85].forEach(x=>{
  g.add(box(0.24,2.5,0.5,frame,x,1.25,0));
  g.add(box(0.34,0.16,0.7,0x1c2f3d,x,0.08,0));
  const strip=box(0.06,2.1,0.06,0x7dffb0,x+(x<0?0.14:-0.14),1.3,0.2);
  strip.material=new THREE.MeshStandardMaterial({color:0x7dffb0,emissive:0x3ddc84,emissiveIntensity:1.0});
  g.add(strip);
 });
 g.add(box(1.95,0.34,0.55,frame,0,2.62,0));
 const label=textPlane('PEMINDAI',1.3,0.3,'#16232e','#7dffb0',92,'#3ddc84');
 label.position.set(0,2.62,0.29);g.add(label);
 // tirai sinar scan
 const beam=new THREE.Mesh(new THREE.PlaneGeometry(1.5,2.35),
  new THREE.MeshBasicMaterial({color:0xff5a4a,transparent:true,opacity:0.16,side:THREE.DoubleSide,depthWrite:false}));
 beam.position.set(0,1.28,0);g.add(beam);g.userData.beam=beam;
 const scanLine=box(1.5,0.05,0.03,0xff3b30,0,1.6,0.02);
 scanLine.material=new THREE.MeshBasicMaterial({color:0xff3b30,transparent:true,opacity:0.9});
 g.add(scanLine);g.userData.scanLine=scanLine;
 const lamp=sph(0.09,0x53e08a,0,2.95,0);
 lamp.material=new THREE.MeshStandardMaterial({color:0x53e08a,emissive:0x2ea85e,emissiveIntensity:1.3});
 g.add(lamp);g.userData.lampMat=lamp.material;
 return g;
}
function tandaStatus(ok=true){
 const g=new THREE.Group();
 const col=ok?0x2ea85e:0xc22e2e;
 const ring=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.07,12,36),
  new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:0.45,roughness:0.4}));
 g.add(ring);
 if(ok){
  const a=box(0.09,0.34,0.05,col,-0.11,-0.05,0);a.rotation.z=0.7;g.add(a);
  const b=box(0.09,0.55,0.05,col,0.1,0.03,0);b.rotation.z=-0.55;g.add(b);
 }else{
  [0.7,-0.7].forEach(r=>{const x=box(0.09,0.6,0.05,col,0,0,0);x.rotation.z=r;g.add(x);});
 }
 return g;
}
function pintuOtomatis(){
 const g=new THREE.Group();
 [-1.35,1.35].forEach(x=>g.add(box(0.26,3.1,0.4,0x3d4a54,x,1.55,0)));
 g.add(box(2.95,0.42,0.45,0x2e4a5e,0,3.28,0));
 const label=textPlane('PINTU OTOMATIS',2.1,0.34,'#16232e','#7dffb0',84,'#3ddc84');
 label.position.set(0,3.28,0.24);g.add(label);
 const sensor=sph(0.09,0xc22e2e,0,3.02,0.24);
 sensor.material=new THREE.MeshStandardMaterial({color:0xc22e2e,emissive:0xa01818,emissiveIntensity:1.3});
 g.add(sensor);g.userData.sensorMat=sensor.material;
 g.userData.doors=[];
 [-1,1].forEach(side=>{
  const d=new THREE.Group();d.position.set(0.62*side,0,0);g.add(d);
  const glass=new THREE.Mesh(new THREE.BoxGeometry(1.22,2.95,0.07),
   new THREE.MeshStandardMaterial({color:0xa8dcf5,roughness:0.08,transparent:true,opacity:0.38}));
  glass.position.y=1.52;d.add(glass);
  d.add(box(1.26,0.14,0.1,0x8fa4b0,0,3.0,0));
  d.add(box(1.26,0.2,0.1,0x8fa4b0,0,0.12,0));
  d.add(box(0.1,2.95,0.1,0x8fa4b0,-0.58*side,1.52,0));
  const stiker=textPlane('GESER',0.55,0.22,'#ffffff','#2e4a5e',80);
  stiker.position.set(0,1.7,0.06);d.add(stiker);
  g.userData.doors.push(d);
 });
 // gembok besar muncul saat terkunci
 const lock=new THREE.Group();lock.position.set(0,2.78,0.24);lock.scale.setScalar(1.3);g.add(lock);
 lock.add(box(0.52,0.44,0.16,0xf2b134,0,-0.1,0));
 const shackle=new THREE.Mesh(new THREE.TorusGeometry(0.2,0.055,10,24,Math.PI),M(0x8fa4b0,0.4));
 shackle.position.y=0.12;lock.add(shackle);
 lock.add(cyl(0.07,0.07,0.05,0x333333,0,-0.05,0.09,14)).children;
 lock.children[lock.children.length-1].rotation.x=Math.PI/2;
 lock.visible=false;g.userData.lock=lock;
 return g;
}
function kalenderTanggalTua(){
 const p=canvasPlane(1.15,1.45,(c,W,H)=>{
  c.fillStyle='#ffffff';c.fillRect(0,0,W,H);
  c.fillStyle='#c22e2e';c.fillRect(0,0,W,H*0.17);
  c.fillStyle='#ffffff';c.font='900 84px sans-serif';c.textAlign='center';
  c.fillText('KALENDER',W/2,H*0.125);
  c.font='800 58px sans-serif';let d=1;
  for(let r=0;r<5;r++)for(let i=0;i<7;i++){
   if(d>31)break;
   const x=W*(0.11+i*0.13),y=H*(0.3+r*0.135);
   c.fillStyle=d>=28?'#c22e2e':'#333333';
   c.fillText(String(d),x,y);
   if(d===28){c.strokeStyle='#c22e2e';c.lineWidth=10;
    c.beginPath();c.ellipse(x,y-22,52,44,0,0,Math.PI*2);c.stroke();}
   d++;
  }
  c.fillStyle='#c22e2e';c.font='900 64px sans-serif';
  c.fillText('TANGGAL TUA!',W/2,H*0.96);
 });
 const g=new THREE.Group();g.add(p);
 g.add(box(1.2,1.5,0.05,0xd8c8a8,0,0,-0.04));
 return g;
}
function layarRaksasa(){
 const g=new THREE.Group();
 g.add(box(4.7,3.15,0.18,0x1c1c22,0,0,0));
 const scr=canvasPlane(4.42,2.9,(c,W,H)=>{
  c.fillStyle='#2a0e0e';c.fillRect(0,0,W,H);
  c.fillStyle='#ffd94d';c.font='900 66px sans-serif';c.textAlign='center';
  c.fillText('DAFTAR UTANG',W/2,H*0.16);
  c.font='800 43px monospace';c.textAlign='left';
  const rows=[['BU LASTRI','Rp 250.000'],['PAK UDI','Rp 175.000'],['MBAK RINA','Rp 320.000'],['BANG ASEP','Rp 140.000'],['BU SARI','Rp 210.000']];
  rows.forEach((r,i)=>{
   const y=H*(0.32+i*0.135);
   c.fillStyle=i%2?'#ffb0a0':'#ffffff';
   c.fillText(r[0],W*0.06,y);
   c.textAlign='right';c.fillStyle='#ffd94d';
   c.fillText(r[1],W*0.96,y);c.textAlign='left';
  });
 });
 scr.position.z=0.11;g.add(scr);g.userData.scr=scr;
 [-1.8,1.8].forEach(x=>g.add(cyl(0.07,0.09,1.3,0x3d4a54,x,-2.1,0,12)));
 const lamp=sph(0.09,0xc22e2e,2.12,1.4,0.12);
 lamp.material=new THREE.MeshStandardMaterial({color:0xc22e2e,emissive:0xa01818,emissiveIntensity:1.4});
 g.add(lamp);g.userData.lampMat=lamp.material;
 return g;
}
function cangkirKopi(){
 const g=new THREE.Group();
 g.add(cyl(0.21,0.16,0.3,0xffffff,0,0.15,0,20));
 g.add(cyl(0.19,0.19,0.04,0x4a2c14,0,0.3,0,20));
 const handle=new THREE.Mesh(new THREE.TorusGeometry(0.13,0.035,10,24,Math.PI),M(0xffffff,0.5));
 handle.position.set(0.23,0.16,0);handle.rotation.z=-Math.PI/2;g.add(handle);
 g.add(cyl(0.3,0.24,0.04,0xf2e3c2,0,0.02,0,20));
 // jari tangan melingkari gagang (kulit Dimas) — grip terlihat nempel
 for(let i=0;i<3;i++){const f=cap3(0.032,0.1,0xb57748,0.34,0.24-i*0.085,0.02);
  f.rotation.x=Math.PI/2.3;f.rotation.z=0.35;g.add(f);}
 const ibu=cap3(0.034,0.11,0xb57748,0.26,0.3,0.13);ibu.rotation.set(0.7,0,0.9);g.add(ibu);
 return g;
}
function kucingOren(){
 const g=new THREE.Group();
 const oren=0xf28c3a,gelap=0xd96f22,krim=0xfff0dc;
 const bodyG=new THREE.Group();g.add(bodyG);g.userData.bodyG=bodyG;
 const body=sph(0.52,oren,0,0.3,0,1.35,0.62,0.95);bodyG.add(body);
 bodyG.add(sph(0.4,krim,0.1,0.18,0.18,1.2,0.5,0.8));
 // belang punggung
 for(let i=0;i<4;i++){
  const stripe=box(0.09,0.05,0.55,gelap,-0.45+i*0.3,0.58-Math.abs(i-1.5)*0.05,0);
  stripe.rotation.z=(i-1.5)*0.18;bodyG.add(stripe);
 }
 // kepala rebah di kaki depan
 const head=new THREE.Group();head.position.set(0.72,0.34,0.12);g.add(head);g.userData.head=head;
 head.add(sph(0.34,oren,0,0,0,1,0.92,0.95));
 head.add(sph(0.2,krim,0.16,-0.12,0.14,1,0.7,0.9));
 [-0.17,0.17].forEach(z=>{
  const ear=cone(0.13,0.26,oren,-0.08,0.34,z,12);ear.rotation.x=z>0?-0.25:0.25;head.add(ear);
  const inner=cone(0.07,0.16,0xf2a8b8,-0.02,0.32,z,10);inner.rotation.x=z>0?-0.25:0.25;head.add(inner);
 });
 // mata terpejam melengkung + hidung + mulut kecil
 [-0.13,0.15].forEach(z=>{
  const eye=new THREE.Mesh(new THREE.TorusGeometry(0.055,0.014,8,18,Math.PI),M(0x4a2c14,0.6));
  eye.position.set(0.3,0.03,z);eye.rotation.set(0,Math.PI/2,Math.PI);head.add(eye);
 });
 head.add(sph(0.04,0xd96a7a,0.36,-0.1,0.01,0.7,0.6,1));
 // kaki depan terjulur, kaki belakang lipat
 [0.22,-0.05].forEach(z=>{
  const paw=cap3(0.09,0.42,oren,0.78,0.1,z);paw.rotation.z=Math.PI/2-0.12;g.add(paw);
  g.add(sph(0.1,krim,1.08,0.08,z,1.2,0.6,1));
 });
 g.add(sph(0.24,oren,-0.55,0.18,0.38,1.1,0.6,0.8));
 // ekor melingkar, ujung bergerak sesekali
 const tailPts=[new THREE.Vector3(-0.68,0.22,-0.1),new THREE.Vector3(-0.95,0.14,0.25),
  new THREE.Vector3(-0.7,0.1,0.62),new THREE.Vector3(-0.25,0.1,0.72)];
 const tail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tailPts),20,0.075,10),M(oren,0.85));
 tail.castShadow=true;g.add(tail);
 const tip=new THREE.Group();tip.position.set(-0.25,0.1,0.72);g.add(tip);g.userData.tip=tip;
 const tipSeg=cap3(0.07,0.3,gelap,0.18,0.02,0.05);tipSeg.rotation.z=Math.PI/2-0.3;tip.add(tipSeg);
 tip.add(sph(0.085,krim,0.38,0.08,0.08));
 // Zzz melayang
 g.userData.zzz=[];
 for(let i=0;i<3;i++){
  const z=textPlane('Z',0.22+i*0.1,0.22+i*0.1,'rgba(0,0,0,0)','#5a7aa8',120,'rgba(0,0,0,0)');
  z.material.transparent=true;z.position.set(0.85,0.85,0.15);g.add(z);g.userData.zzz.push(z);
 }
 return g;
}
function hatiKecil(s=1){
 const shape=new THREE.Shape();
 shape.moveTo(0,-0.22);
 shape.bezierCurveTo(-0.34,0.02,-0.26,0.34,-0.12,0.34);
 shape.bezierCurveTo(-0.03,0.34,0,0.26,0,0.2);
 shape.bezierCurveTo(0,0.26,0.03,0.34,0.12,0.34);
 shape.bezierCurveTo(0.26,0.34,0.34,0.02,0,-0.22);
 const m=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:0.08,bevelEnabled:true,bevelSize:0.03,bevelThickness:0.03}),
  new THREE.MeshStandardMaterial({color:0xe85a8a,emissive:0xa02858,emissiveIntensity:0.4,roughness:0.5}));
 m.scale.setScalar(s);m.castShadow=false;return m;
}
function lingkunganWarung(g){
 g.add(groundTex('#8ab86a','#6f9a50','#9cc47e'));
 const path=dirtPath(3.4,26);path.position.set(0,0.015,5.5);g.add(path);
 hills(g);const cl=clouds(g,5);grassTufts(g,60);flowers(g,14);
 g.add(house(-6.4,-6.5,0xf2e3c2,0xa03c28,0.95));
 g.add(house(6.6,-7.2,0xd8ecf7,0x8a5a33,0.88));
 const t1=tree(5.0);t1.position.set(5.3,0,-3.4);g.add(t1);
 const t2=tree(4.3);t2.position.set(-5.7,0,-2.8);g.add(t2);
 const bp=bananaPlant(1.05);bp.position.set(-4.7,0,-0.6);g.add(bp);
 fence(g,-7,-4.2,-4.6);fence(g,4.2,7,-4.6);
 addBirds(g,3,8.8);
 return cl;
}
const tetanggaBiru=()=>character({shirt:0x3f7fbf,stripe:0xffffff,pants:0x444455,skin:0xb57748});
const tetanggaHijau=()=>character({shirt:0x53a05a,stripe:0xffd94d,pants:0x6b4a2a,skin:0xa0683c});
const tetanggaUngu=()=>character({shirt:0x8a5fc0,stripe:0xffffff,pants:0x333344,skin:0x9a6538});
const tetanggaPink=()=>character({shirt:0xd96a9b,stripe:0xffffff,pants:0xc98a5a,skin:0xc98a5a});
// pose bantu (semua diguard pemanggil: hanya diterapkan setelah beat mulai)
function poseMohon(c,t,k=1){ // dua tangan memohon di dada, badan condong
 if(k<0.02)return;const u=c.userData;
 setArm(c,-1,lerp(-0.3,-0.46,k),lerp(-0.18,-0.92,k),lerp(0.38,1.1,k),lerp(-0.58,-0.55,k));
 setArm(c,1,lerp(0.3,0.46,k),lerp(-0.18,-0.92,k),lerp(-0.38,-1.1,k),lerp(-0.58,-0.55,k));
 u.torso.rotation.x+=0.14*k+Math.sin(t*3.4)*0.03*k;
 u.headG.rotation.z+=Math.sin(t*2.2)*0.08*k;
}
function poseTunjuk(c,side,k=1){ // menunjuk lawan bicara
 if(k<0.02)return;
 if(side>0)setArm(c,1,lerp(0.3,0.42,k),lerp(-0.18,-1.5,k),lerp(-0.38,-0.08,k),lerp(-0.58,-0.08,k));
 else setArm(c,-1,lerp(-0.3,-0.42,k),lerp(-0.18,-1.5,k),lerp(0.38,0.08,k),lerp(-0.58,-0.08,k));
}
function poseAngkat(c,side,k=1){ // angkat properti ke depan setinggi dada
 if(k<0.02)return;
 if(side>0)setArm(c,1,lerp(0.3,0.52,k),lerp(-0.18,-1.28,k),lerp(-0.38,-0.4,k),lerp(-0.58,-0.4,k));
 else setArm(c,-1,lerp(-0.3,-0.52,k),lerp(-0.18,-1.28,k),lerp(0.38,0.4,k),lerp(-0.58,-0.4,k));
}
function poseKetuk(c,t,k=1){ // mengetuk pintu bergantian
 if(k<0.02)return;
 const w=Math.sin(t*9)*k;
 setArm(c,1,lerp(0.3,0.44,k),lerp(-0.18,-1.55,k)+w*0.32,lerp(-0.38,-0.75,k),lerp(-0.58,-0.45,k));
 setArm(c,-1,lerp(-0.3,-0.44,k),lerp(-0.18,-1.42,k)-w*0.32,lerp(0.38,0.75,k),lerp(-0.58,-0.45,k));
}

// v2: jalan menghadap persis arah gerak (yaw = arah velocity), belok mulus ke endYaw di akhir
const yawOf=(dx,dz)=>Math.atan2(dx,dz);
function blendYaw(a,b,k){let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return a+d*k;}
function moveWalk(c,t,from,to,k,amp=1,endYaw=null){
 c.position.x=lerp(from[0],to[0],k);c.position.z=lerp(from[1],to[1],k);
 const dirYaw=yawOf(to[0]-from[0],to[1]-from[1]);
 c.rotation.y=(endYaw===null)?dirYaw:blendYaw(dirYaw,endYaw,seg(k,0.72,1));
 if(k>0&&k<1)walk(c,t,amp);
}
function poseTanganSantai(c,t,k=1){ // lengan turun menekuk, gestur halus, tidak T-pose
 if(k<0.02)return;
 setArm(c,-1,lerp(-0.3,-0.4,k),-0.3+Math.sin(t*2.1)*0.09*k,lerp(0.38,0.55,k),-0.72+Math.sin(t*2.6)*0.08*k);
 setArm(c,1,lerp(0.3,0.4,k),-0.3+Math.cos(t*1.9)*0.09*k,lerp(-0.38,-0.55,k),-0.72+Math.cos(t*2.4)*0.08*k);
}

// ===== ADEGAN WARUNG ANTIUTANG (timing dari draft VO gTTS 1.35x + whisper) =====
function setWarung(g){
 const cl=lingkunganWarung(g);
 const war=warungKelontong();war.position.set(0,0,-1.6);g.add(war);
 return {war,cl};
}
function animWarungHidup(war,t){
 war.userData.lampMats.forEach((m,i)=>{m.emissiveIntensity=0.72+Math.sin(t*19+i*2)*0.07+Math.sin(t*6.3+i)*0.08;});
 war.userData.kipas.rotation.z=t*14;
}
// S1 hook: pasang papan DILARANG NGUTANG, tetangga nyelonong "Catat dulu!"
{const s=newShot('#5ea9dd','#cfeaf7',0xbfe0f2),g=s.g;const {war,cl}=setWarung(g);
 const papan=papanDilarang();papan.position.set(-1.5,0,1.55);papan.rotation.y=0.18;g.add(papan);
 const dimas=character(heroOpts);dimas.position.set(-0.35,0,1.5);dimas.rotation.y=-1.35;g.add(dimas);
 const tet=tetanggaBiru();tet.position.set(5.2,0,2.9);tet.rotation.y=yawOf(0.85-5.2,1.95-2.9);g.add(tet);
 const buku=bukuUtang();buku.visible=false;g.add(buku);
 const palu=new THREE.Group();
 palu.add(cyl(0.035,0.04,0.55,0x8a5a33,0,0,0,10));
 palu.add(box(0.3,0.13,0.13,0x555f6a,0,0.3,0));palu.visible=false;g.add(palu);
 s.card=lt=>lt<2.9?'<div class="big red">DILARANG NGUTANG!</div>':null;
 s.anim=t=>{driftClouds(cl,t);animWarungHidup(war,t);
  // Dimas memasang papan: angkat, palu mengetuk tiang, papan pop overshoot
  const pasang=segBack(t,0.55,1.5);
  papan.scale.setScalar(Math.max(0.01,pasang));
  papan.rotation.z=Math.sin(t*2.1)*0.02*seg(t,1.5,2.2);
  if(t<3.3){poseAngkat(dimas,-1,seg(t,0.4,0.9)*(1-seg(t,2.7,3.3)));
   palu.visible=t>0.7&&t<2.7;
   palu.position.set(-0.62,2.15+Math.sin(t*10)*0.07,1.72);
   palu.rotation.z=-0.7+Math.sin(t*10)*0.45;
   if(t>=0.9)setArm(dimas,1,1.15,-0.9+Math.sin(t*10)*0.4,-0.5,-0.3);
   dimas.userData.setExpr('semangat');
  }
  // bangga: sistem antiutang sederhana
  if(t>=3.3){posePinggang(dimas,seg(t,3.3,3.9));dimas.userData.setExpr('senang');
   dimas.rotation.y=blendYaw(-1.35,0.25,seg(t,3.3,4.0));
   dimas.position.y=Math.abs(Math.sin(t*4.2))*0.05*seg(t,3.3,3.8)*(1-seg(t,5.6,6.2));}
  // masalahnya: tetangga nyelonong masuk melewati papan
  const masuk=segOut(t,6.3,8.6);
  moveWalk(tet,t,[5.2,2.9],[0.85,1.95],masuk,1.05,-0.35);
  if(t>=8.6)tet.position.y=0;
  if(t>=8.9){ // "Catat dulu, besok saya bayar!" angkat buku utang + gestur janji
   poseAngkat(tet,-1,seg(t,8.9,9.45));
   buku.visible=true;
   buku.position.set(0.32,2.05+Math.sin(t*3.1)*0.04,2.25);
   buku.rotation.set(-0.15,0.3,Math.sin(t*3.1)*0.08);
   gesturNgomong(tet,t,seg(t,9.5,10.0));
   tet.userData.setExpr('senang');
   tet.userData.headG.rotation.z+=Math.sin(t*4.4)*0.07;
  }
  if(t>=9.4){dimas.userData.setExpr('kaget');posePinggang(dimas,0);
   dimas.userData.headG.rotation.y=Math.sin(t*7)*0.16*seg(t,9.4,10.0); // geleng tak percaya
   dimas.position.x=lerp(-0.35,-0.7,seg(t,9.4,10.2));}
  if(t>=11.2)dimas.userData.setExpr('sad');
 };
}
// S2 kasir otomatis tunai/QRIS, tetangga merayu penjaga
{const s=newShot('#5ea9dd','#cfeaf7',0xbfe0f2),g=s.g;const {war,cl}=setWarung(g);
 const papan=papanDilarang();papan.position.set(-3.15,0,0.5);papan.rotation.y=0.55;g.add(papan);
 const kasir=kasirOtomatis();kasir.position.set(3.4,0,1.9);g.add(kasir);
 const dimas=character(heroOpts);dimas.position.set(2.35,0,2.15);dimas.rotation.y=yawOf(0.1-2.35,0.75-2.15);g.add(dimas);
 const penjaga=tetanggaPink();penjaga.position.set(-1.4,0,-0.85);penjaga.rotation.y=0.35;g.add(penjaga);
 const tet=tetanggaPink();tet.position.set(-4.6,0,2.7);tet.rotation.y=yawOf(-1.15+4.6,1.15-2.7);g.add(tet);
 const uang=moneyBill();uang.visible=false;g.add(uang);
 const hati=[];for(let i=0;i<5;i++){const h=hatiKecil(0.8);h.visible=false;g.add(h);hati.push(h);}
 s.anim=t=>{driftClouds(cl,t);animWarungHidup(war,t);
  // Dimas mendorong kasir otomatis ke meja
  const dorong=seg(t,0.35,1.9);
  kasir.position.x=lerp(3.4,1.15,dorong);kasir.position.z=lerp(1.9,-0.55,seg(t,1.2,2.2));
  kasir.position.y=lerp(0,1.34,segBack(t,1.7,2.45));
  kasir.rotation.y=lerp(-0.5,0.12,dorong);
  const jalanD=seg(t,0.35,2.3);
  dimas.position.x=lerp(2.35,0.1,jalanD);
  dimas.position.z=lerp(2.15,0.75,seg(t,1.2,2.3));
  dimas.rotation.y=blendYaw(yawOf(0.1-2.35,0.75-2.15),0.55,seg(t,2.1,2.7));
  if(jalanD>0&&jalanD<1){walk(dimas,t,0.8);
   if(t>=0.5){poseAngkat(dimas,-1,0.9);poseAngkat(dimas,1,0.9);}}
  // hanya tunai + QRIS: uang masuk slot, lampu hijau berkedip senang
  if(t>=2.6){posePinggang(dimas,seg(t,2.6,3.1));dimas.userData.setExpr('senang');
   uang.visible=t<3.75;
   const ku=seg(t,2.7,3.55);
   uang.position.set(lerp(-0.15,1.15,ku),lerp(2.0,2.32,ku)+Math.sin(ku*Math.PI)*0.25,lerp(0.7,-0.1,ku));
   uang.rotation.z=ku*2.2;
   kasir.userData.lampMat.emissiveIntensity=1.1+Math.max(0,Math.sin(t*9))*1.6*seg(t,3.4,3.8);
  }
  // tapi: tetangga datang merayu penjaga warung
  const datang=segOut(t,4.55,6.0);
  moveWalk(tet,t,[-4.6,2.7],[-1.55,1.35],datang,1.05,2.35);
  if(t>=6.0){poseMohon(tet,t,seg(t,6.0,6.5));tet.userData.setExpr('senang');
   tet.userData.headG.rotation.z+=0.14; // kepala miring manis
   hati.forEach((h,i)=>{h.visible=true;const k=cyc(t,1.7,i/5);
    h.position.set(-1.35+Math.sin(k*6+i)*0.3,2.2+k*1.15,1.15);
    h.scale.setScalar((0.5+k*0.7)*(1-k*0.35));h.rotation.y=t*2+i;});
   // penjaga goyah: senyum, badan condong, tangan hampir mengambil buku
   penjaga.userData.setExpr('senang');
   penjaga.userData.torso.rotation.x+=0.13*seg(t,6.2,7.0);
   penjaga.userData.headG.rotation.z+=Math.sin(t*2.6)*0.09;
   if(t>=6.4)poseAngkat(penjaga,1,seg(t,6.4,7.3)*0.75);
   dimas.userData.setExpr('kaget');
   dimas.userData.headG.rotation.y=Math.sin(t*8)*0.14*seg(t,6.3,6.9);
  }
 };
}
// S3 robot kasir tak berperasaan, tetangga bawa pisang + singkong
{const s=newShot('#5ea9dd','#cfeaf7',0xbfe0f2),g=s.g;const {war,cl}=setWarung(g);
 const papan=papanDilarang();papan.position.set(-2.7,0,1.7);papan.rotation.y=0.3;g.add(papan);
 const kasir=kasirOtomatis();kasir.position.set(-0.5,1.34,-0.55);kasir.rotation.y=0.12;g.add(kasir);
 const robot=robotKasir();robot.position.set(4.8,0,1.3);robot.rotation.y=yawOf(1.15-4.8,0.55-1.3);g.add(robot);
 const dimas=character(heroOpts);dimas.position.set(-1.7,0,0.7);dimas.rotation.y=0.6;g.add(dimas);
 const tet=tetanggaHijau();tet.position.set(-4.8,0,2.8);tet.rotation.y=yawOf(-0.55+4.8,1.95-2.8);g.add(tet);
 const pisang=pisangBuah();pisang.visible=false;g.add(pisang);
 const singkong=singkongBuah();singkong.visible=false;g.add(singkong);
 const tolak=tandaStatus(false);tolak.visible=false;tolak.position.set(1.15,3.15,0.9);g.add(tolak);
 s.anim=t=>{driftClouds(cl,t);animWarungHidup(war,t);
  // menggantinya: kasir lama digeser pergi, robot meluncur masuk
  kasir.position.x=lerp(-0.5,-3.4,seg(t,0.5,1.6));
  kasir.rotation.z=seg(t,0.5,1.6)*0.12;
  const masuk=segOut(t,0.7,2.1);
  robot.position.x=lerp(4.8,1.15,masuk);robot.position.z=lerp(1.3,0.55,masuk);
  robot.rotation.y=blendYaw(yawOf(1.15-4.8,0.55-1.3),0.15,seg(t,1.8,2.4));
  robot.position.y=Math.abs(Math.sin(t*11))*0.03*(masuk>0&&masuk<1?1:0);
  robot.userData.head.rotation.y=Math.sin(t*1.4)*0.14; // pindai datar kiri-kanan
  robot.userData.antMat.emissiveIntensity=0.8+Math.max(0,Math.sin(t*5))*1.2;
  if(t>=2.2){posePinggang(dimas,seg(t,2.2,2.7));dimas.userData.setExpr('senang');}
  // tapi tetangga membawa pisang dan singkong
  const datang=segOut(t,3.7,5.2);
  moveWalk(tet,t,[-4.8,2.8],[-0.55,1.95],datang,1.05,2.02);
  if(t>=5.1){poseAngkat(tet,-1,seg(t,5.1,5.6));poseAngkat(tet,1,seg(t,5.5,6.0));
   // dua tangan menjulur menyodorkan ke robot (jauh dari mulut): arah tet->robot (0.77,-0.64)
   const sodor=seg(t,5.1,5.9);
   pisang.visible=true;singkong.visible=true;
   pisang.scale.setScalar(1.55);
   pisang.position.set(lerp(0.05,0.52,sodor),1.92+Math.sin(t*3.3)*0.045,lerp(2.05,1.8,sodor));
   pisang.rotation.set(0.35,2.26,0.8+Math.sin(t*3.3)*0.1);
   singkong.scale.setScalar(1.3);
   singkong.position.set(lerp(-0.35,0.08,sodor),1.74+Math.cos(t*3.0)*0.045,lerp(1.5,1.02,sodor));
   singkong.rotation.set(0,2.26,0.35+Math.cos(t*3.0)*0.08);
   tet.userData.setExpr('senang');
  }
  // robot menolak datar: geleng mekanik patah-patah, lampu merah, capit menyilang
  if(t>=6.5){const k=seg(t,6.5,7.0);
   robot.userData.head.rotation.y=Math.round(Math.sin(t*6.5)*2)/2*0.42*k;
   robot.userData.lampMat.emissiveIntensity=1.4+Math.sin(t*14)*1.1;
   robot.userData.arms.L.sh.rotation.z=lerp(0.25,-0.85,k);
   robot.userData.arms.R.sh.rotation.z=lerp(-0.25,0.85,k);
   robot.userData.arms.L.el.rotation.x=lerp(-0.3,-1.5,k);
   robot.userData.arms.R.el.rotation.x=lerp(-0.3,-1.5,k);
   tolak.visible=true;tolak.scale.setScalar(Math.max(0.01,segBack(t,6.6,7.15)));
   tolak.rotation.z=Math.sin(t*5)*0.08;
   tet.userData.setExpr('kaget');
   tet.position.y=Math.abs(Math.sin(t*6))*0.04;
   dimas.userData.setExpr('senang');
  }
 };
}
// S4 pemindai hanya uang resmi, tetangga mengajak berutang balik
{const s=newShot('#5ea9dd','#cfeaf7',0xbfe0f2),g=s.g;const {war,cl}=setWarung(g);
 const papan=papanDilarang();papan.position.set(-2.85,0,1.8);papan.rotation.y=0.35;g.add(papan);
 const scan=pemindai();scan.position.set(0.55,0,0.75);scan.rotation.y=0.08;g.add(scan);
 const dimas=character(heroOpts);dimas.position.set(-1.85,0,0.55);dimas.rotation.y=0.75;g.add(dimas);
 const tet=tetanggaUngu();tet.position.set(-0.55,0,2.6);tet.rotation.y=0.25;g.add(tet);
 const pisang=pisangBuah();g.add(pisang);
 const uang=moneyBill();uang.visible=false;g.add(uang);
 const tolak=tandaStatus(false);tolak.visible=false;tolak.position.set(0.55,3.55,1.0);g.add(tolak);
 const terima=tandaStatus(true);terima.visible=false;terima.position.set(0.55,3.55,1.0);g.add(terima);
 const buku=bukuUtang();buku.visible=false;g.add(buku);
 s.anim=t=>{driftClouds(cl,t);animWarungHidup(war,t);
  scan.userData.scanLine.position.y=1.35+Math.sin(t*3.6)*0.95;
  scan.userData.beam.material.opacity=0.12+Math.max(0,Math.sin(t*7))*0.1;
  // Dimas memasang pemindai: dorong + tepuk bangga
  scan.position.x=lerp(2.9,0.55,segOut(t,0.3,1.5));
  if(t<1.9){poseAngkat(dimas,1,seg(t,0.3,0.7)*(1-seg(t,1.5,1.9)));
   dimas.position.x=lerp(-1.85,-1.35,seg(t,0.3,1.5));}
  // pisang dicoba: sinar merah, ditolak
  const coba=seg(t,1.7,2.5);
  pisang.position.set(lerp(-1.05,0.55,coba),lerp(1.95,1.75,coba),lerp(2.85,0.95,coba));
  pisang.rotation.z=Math.sin(t*3.2)*0.1;
  if(t>=1.6)poseAngkat(tet,-1,seg(t,1.6,2.0));
  if(t>=2.5&&t<3.6){tolak.visible=true;tolak.scale.setScalar(Math.max(0.01,segBack(t,2.5,2.95)));
   scan.userData.lampMat.color.setHex(0xc22e2e);scan.userData.lampMat.emissive.setHex(0xa01818);
   scan.userData.lampMat.emissiveIntensity=1.5+Math.sin(t*14)*1.0;
   pisang.position.y=1.75-Math.abs(Math.sin(t*9))*0.06;
   tet.userData.setExpr('kaget');}
  // uang resmi: sinar hijau, diterima
  if(t>=3.55){tolak.visible=false;uang.visible=true;
   const ku=seg(t,3.55,4.15);
   uang.position.set(lerp(-1.5,0.55,ku),lerp(2.2,1.8,ku)+Math.sin(ku*Math.PI)*0.3,lerp(1.2,0.95,ku));
   uang.rotation.z=ku*1.6;
   terima.visible=t>=4.15;terima.scale.setScalar(Math.max(0.01,segBack(t,4.15,4.55)));
   scan.userData.lampMat.color.setHex(0x53e08a);scan.userData.lampMat.emissive.setHex(0x2ea85e);
   scan.userData.lampMat.emissiveIntensity=1.6;
   scan.userData.beam.material.color.setHex(0x53e08a);
   posePinggang(dimas,seg(t,3.8,4.3));dimas.userData.setExpr('senang');
   pisang.position.y=lerp(1.75,0.35,seg(t,3.6,4.2)); // pisang ditaruh menyerah
  }
  // tapi mereka mengajak berutang balik: tunjuk Dimas, sodorkan buku ke arahnya
  if(t>=4.7){tet.rotation.y=lerp(0.25,-0.55,seg(t,4.7,5.15));
   poseTunjuk(tet,1,seg(t,4.85,5.3));
   gesturNgomong(tet,t,seg(t,5.35,5.8)*0.7);
   buku.visible=true;
   const kb=segBack(t,5.0,5.6);
   buku.position.set(lerp(-0.2,-1.05,kb),2.0+Math.sin(t*3.4)*0.04,lerp(2.5,1.35,kb));
   buku.rotation.set(-0.1,-0.5,0.1);
   tet.userData.setExpr('senang');
   dimas.userData.setExpr('kaget');
   dimas.position.x=lerp(-1.35,-1.95,seg(t,5.1,5.8)); // mundur menghindar
   dimas.userData.headG.rotation.y=Math.sin(t*8)*0.15;
   if(t>=5.3){poseAngkat(dimas,-1,0.8);poseAngkat(dimas,1,0.8);} // tangan menolak
  }
 };
}
// S5 pintu otomatis hanya terbuka setelah utang lama dilunasi
{const s=newShot('#6db3e2','#d6eef8',0xc4e2f2),g=s.g;const {war,cl}=setWarung(g);
 const papan=papanDilarang();papan.position.set(-2.9,0,1.85);papan.rotation.y=0.35;g.add(papan);
 const pintu=pintuOtomatis();pintu.position.set(0.75,0,1.15);g.add(pintu);
 const dimas=character(heroOpts);dimas.position.set(-1.6,0,0.6);dimas.rotation.y=0.8;g.add(dimas);
 const tet=tetanggaBiru();tet.position.set(0.75,0,3.1);tet.rotation.y=Math.PI;g.add(tet);
 const buku=bukuUtang();g.add(buku);
 const uang=uangKipas();uang.visible=false;g.add(uang);
 const tolak=tandaStatus(false);tolak.visible=false;tolak.position.set(0.75,3.95,1.5);g.add(tolak);
 const terima=tandaStatus(true);terima.visible=false;terima.position.set(0.75,3.95,1.5);g.add(terima);
 s.anim=t=>{driftClouds(cl,t);animWarungHidup(war,t);
  // pintu dipasang meluncur turun pop
  pintu.position.y=lerp(2.6,0,segBack(t,0.35,1.45));
  pintu.scale.setScalar(0.9+0.1*seg(t,0.35,1.45));
  if(t<1.8){poseAngkat(dimas,1,seg(t,0.4,0.8)*(1-seg(t,1.45,1.8)));dimas.userData.setExpr('semangat');}
  const doors=pintu.userData.doors;
  // tetangga berutang mendekat bawa buku: sensor merah, pintu tetap tertutup
  const dekat=segOut(t,1.7,2.7);
  moveWalk(tet,t,[0.75,3.1],[0.75,2.15],dekat,1.0,Math.PI);
  buku.position.set(1.18,1.95+Math.sin(t*3.2)*0.04,tet.position.z-0.62);
  buku.rotation.set(-0.12,Math.PI,0.06);
  if(t>=2.0)poseAngkat(tet,-1,seg(t,2.0,2.45));
  if(t>=2.75&&t<3.9){tolak.visible=true;tolak.scale.setScalar(Math.max(0.01,segBack(t,2.75,3.15)));
   pintu.userData.sensorMat.emissiveIntensity=1.6+Math.sin(t*15)*1.2;
   doors.forEach((d,i)=>{d.position.x=(i?0.62:-0.62)+Math.sin(t*22)*0.012;}); // bergetar terkunci
   tet.userData.setExpr('sad');poseMohon(tet,t,seg(t,3.0,3.45));
   posePinggang(dimas,seg(t,2.8,3.3));dimas.userData.setExpr('senang');}
  // utang dilunasi: kipas uang, sensor hijau, pintu geser terbuka
  if(t>=3.9){tolak.visible=false;uang.visible=true;
   const ku=seg(t,3.95,4.5);
   uang.position.set(lerp(1.35,0.75,ku),lerp(2.0,2.5,ku)+Math.sin(ku*Math.PI)*0.35,lerp(2.4,1.6,ku));
   uang.rotation.z=Math.sin(t*5)*0.15;
   buku.position.y=lerp(1.95,0.4,seg(t,4.0,4.55));
   terima.visible=t>=4.5;terima.scale.setScalar(Math.max(0.01,segBack(t,4.5,4.9)));
   pintu.userData.sensorMat.color.setHex(0x53e08a);pintu.userData.sensorMat.emissive.setHex(0x2ea85e);
   const buka=seg(t,4.55,5.25);
   doors[0].position.x=lerp(-0.62,-1.55,buka);
   doors[1].position.x=lerp(0.62,1.55,buka);
   tet.userData.setExpr('senang');
   moveWalk(tet,t,[0.75,2.15],[0.75,1.3],seg(t,4.8,5.43),0.95,Math.PI);
   dimas.userData.setExpr('senang');
  }
 };
}
// S6 tanggal tua: kerumunan serentak, pintu terkunci, layar raksasa daftar utang
{const s=newShot('#e8a86a','#f7ddba',0xf0d2a8),g=s.g;const {war,cl}=setWarung(g);
 const pintu=pintuOtomatis();pintu.position.set(0.55,0,1.55);g.add(pintu);
 pintu.userData.lock.visible=false;
 const kal=kalenderTanggalTua();kal.position.set(-2.55,2.35,1.35);kal.rotation.y=0.28;g.add(kal);
 const layar=layarRaksasa();layar.position.set(0.55,6.4,-0.2);layar.visible=false;g.add(layar);
 const crowd=[tetanggaBiru(),tetanggaPink(),tetanggaHijau(),tetanggaUngu(),tetanggaBiru(),tetanggaPink()];
 const starts=[[-5.5,3.4],[5.6,3.2],[-4.6,4.3],[4.8,4.4],[-2.2,5.2],[2.6,5.3]];
 const ends=[[-0.45,2.5],[1.6,2.45],[-0.05,3.2],[1.2,3.25],[-1.25,3.55],[2.45,3.5]];
 crowd.forEach((c,i)=>{c.position.set(starts[i][0],0,starts[i][1]);
  c.rotation.y=yawOf(ends[i][0]-starts[i][0],ends[i][1]-starts[i][1]);g.add(c);});
 const buku=bukuUtang();buku.visible=false;g.add(buku);
 s.card=lt=>lt<1.9?'<div class="big red">TANGGAL TUA!</div>':null;
 s.anim=t=>{driftClouds(cl,t);animWarungHidup(war,t);
  kal.rotation.z=Math.sin(t*2.4)*0.05;
  kal.scale.setScalar(1+Math.max(0,Math.sin(t*4.5))*0.045*seg(t,0.5,1.0)*(1-seg(t,2.2,2.8)));
  // seluruh tetangga datang serentak
  crowd.forEach((c,i)=>{
   const k=segOut(t,1.85+i*0.13,3.35+i*0.13);
   // jalan menghadap arah, lalu berbalik menghadap pintu otomatis
   moveWalk(c,t+i*0.7,starts[i],ends[i],k,1.08,yawOf(0.55-ends[i][0],1.55-ends[i][1]));
  });
  // meminta utang: mohon berjamaah + buku diangkat
  if(t>=3.55){crowd.forEach((c,i)=>{
    poseMohon(c,t+i*0.9,seg(t,3.55+i*0.1,4.1+i*0.1));
    c.userData.setExpr(i%2?'sad':'senang');
    c.position.y=Math.abs(Math.sin(t*5.2+i*1.4))*0.045;
   });
   buku.visible=true;
   buku.position.set(-0.85,2.3+Math.sin(t*4.6)*0.07,2.15);
   buku.rotation.set(-0.12,0.35,Math.sin(t*4.6)*0.1);
  }
  // pintu tetap terkunci: gembok pop, kerumunan mengetuk
  if(t>=4.95){const lock=pintu.userData.lock;lock.visible=true;
   lock.scale.setScalar(Math.max(0.01,segBack(t,4.95,5.5))*1.3);
   lock.rotation.z=Math.sin(t*6)*0.07;
   pintu.userData.sensorMat.emissiveIntensity=1.7+Math.sin(t*13)*1.1;
   crowd.forEach((c,i)=>{if(i<4)poseKetuk(c,t+i*0.55,seg(t,5.15+i*0.12,5.7+i*0.12));
    c.userData.setExpr('sad');});
   pintu.userData.doors.forEach((d,i)=>{d.position.x=(i?0.62:-0.62)+Math.sin(t*20+i)*0.014;});
  }
  // layar raksasa menyala menampilkan daftar utang
  if(t>=7.3){layar.visible=true;
   layar.position.y=lerp(6.4,4.95,segBack(t,7.3,8.15));
   layar.scale.setScalar(0.9+0.1*seg(t,7.3,8.0));
   layar.userData.lampMat.emissiveIntensity=1.5+Math.sin(t*10)*1.0;
   layar.rotation.z=Math.sin(t*1.8)*0.012;
   crowd.forEach((c,i)=>{c.userData.setExpr('kaget');
    c.userData.headG.rotation.x-=0.34*seg(t,7.6,8.2); // mendongak membaca
    if(i%2===0)poseTunjuk(c,1,seg(t,7.9,8.4)*0.85);});
  }
 };
}
// S7 santai seruput kopi, kucing oren tidur di atas mesin kasir
{const s=newShot('#f0b878','#fbe3c2',0xf5d8ae),g=s.g;const {war,cl}=setWarung(g);
 const pintu=pintuOtomatis();pintu.position.set(2.85,0,0.9);pintu.rotation.y=-0.25;g.add(pintu);
 pintu.userData.lock.visible=true;
 const mejaKecil=box(1.5,1.3,1.1,0x7d5527,0.4,0.65,0.5);g.add(mejaKecil);
 const kasir=kasirOtomatis();kasir.position.set(0.4,1.3,0.5);kasir.rotation.y=0.15;g.add(kasir);
 const kucing=kucingOren();kucing.position.set(0.4,2.56,0.62);kucing.rotation.y=-0.3;kucing.scale.setScalar(1.22);g.add(kucing);
 const dimas=character(heroOpts);dimas.position.set(-1.35,-0.32,1.0);dimas.rotation.y=0.5;g.add(dimas);
 // kursi santai
 const kursi=new THREE.Group();kursi.position.set(-1.35,0,1.0);kursi.rotation.y=0.5;g.add(kursi);
 kursi.add(box(0.95,0.12,0.9,0x8a5f33,0,0.48,0));
 kursi.add(box(0.95,1.0,0.11,0x7d5527,0,1.0,-0.42));
 [-0.4,0.4].forEach(x=>[-0.36,0.36].forEach(z=>kursi.add(cyl(0.045,0.05,0.48,0x6b4a2a,x,0.24,z,10))));
 g.add(box(1.05,0.16,0.55,0x8a5f33,-1.05,0.3,1.85)); // sandaran kaki selonjor
 const kopi=cangkirKopi();g.add(kopi);
 const uap=steam(g,-0.55,2.15,1.35,7,0.38);
 // kaki selonjor: tekuk paha ke depan
 dimas.userData.legL.rotation.x=-1.25;dimas.userData.legR.rotation.x=-1.05;
 let angkatKopi=0;
 s.anim=t=>{driftClouds(cl,t);animWarungHidup(war,t);
  dimas.userData.legL.rotation.x=-1.25+Math.sin(t*1.7)*0.06;
  dimas.userData.legR.rotation.x=-1.05+Math.cos(t*1.5)*0.06;
  dimas.userData.torso.rotation.x-=0.1; // bersandar santai
  // menyeruput kopi berulang pelan; cangkir DIPARENT ke tangan di s.post (setelah idle)
  const seruput=0.5-0.5*Math.cos(cyc(t,2.9)*Math.PI*2);
  const angkat=seg(t,0.7,1.35)*(0.4+0.6*seruput);
  angkatKopi=angkat;
  if(t>=0.7){ // lengan kanan menekuk membawa cangkir ke mulut
   setArm(dimas,1,lerp(0.3,0.46,angkat),lerp(-0.25,-1.05,angkat),lerp(-0.38,-0.42,angkat),lerp(-0.58,-1.78,angkat));
  }
  poseTanganSantai(dimas,t,0); // no-op guard
  setArm(dimas,-1,-0.42,-0.32+Math.sin(t*1.8)*0.07,0.6,-0.75); // lengan kiri santai di pangkuan
  dimas.userData.headG.rotation.x-=0.26*angkat; // kepala menunduk ke cangkir
  dimas.userData.setExpr('senang');
  // kucing bernapas, ekor sesekali bergerak, Zzz melayang
  const napas=Math.sin(t*1.9);
  kucing.userData.bodyG.scale.set(1+napas*0.025,1+napas*0.05,1+napas*0.03);
  kucing.userData.head.position.y=0.34+napas*0.018;
  const kibas=Math.max(0,Math.sin(t*0.9-1.2));
  kucing.userData.tip.rotation.y=Math.sin(t*7)*0.4*kibas*kibas;
  kucing.userData.tip.rotation.z=Math.sin(t*5.3)*0.16*kibas;
  kucing.userData.zzz.forEach((z,i)=>{const k=cyc(t,2.7,i/3);
   z.position.set(0.85+k*0.35,0.85+k*0.95,0.15);
   z.material.opacity=Math.sin(k*Math.PI)*0.95;
   z.rotation.z=Math.sin(t*2+i)*0.15;});
  kasir.userData.lampMat.emissiveIntensity=0.9+Math.sin(t*3.2)*0.35;
  pintu.userData.lock.rotation.z=Math.sin(t*2.2)*0.04;
 };
 s.post=t=>{ // cangkir mengikuti tangan persis (grip di gagang), tidak melayang
  dimas.updateMatrixWorld(true);
  const hand=dimas.userData.elbowR.localToWorld(new THREE.Vector3(0,-0.47,0.05));
  const yaw=dimas.rotation.y,angkat=angkatKopi;
  kopi.rotation.order='YXZ';
  kopi.rotation.y=yaw-0.35;
  kopi.rotation.x=-angkat*0.38; // miring ke mulut saat menyeruput
  kopi.rotation.z=angkat*0.12;
  const hx=Math.cos(yaw-0.35)*0.34,hz=-Math.sin(yaw-0.35)*0.34;
  kopi.position.set(hand.x-hx,hand.y-0.17,hand.z-hz);
  uap.position.set(kopi.position.x,kopi.position.y+0.36,kopi.position.z);
  animSteam(uap,t);
 };
}
// S8 penutup: papan WARUNG ANTIUTANG pop, semua pose bangga
{const s=newShot('#f2c184','#fde8c8',0xf7dcb2),g=s.g;const {war,cl}=setWarung(g);
 const papan=papanDilarang();papan.position.set(-2.75,0,1.75);papan.rotation.y=0.32;g.add(papan);
 const logo=textPlane('WARUNG\nANTIUTANG',3.4,1.55,'#1e6b4a','#ffd94d',120,'#ffd94d');
 logo.position.set(0.05,3.55,1.15);logo.visible=false;g.add(logo);
 const robot=robotKasir();robot.position.set(2.15,0,0.75);robot.rotation.y=-0.3;g.add(robot);
 const mejaKecil=box(1.5,1.3,1.1,0x7d5527,-1.78,0.65,0.35);g.add(mejaKecil);
 const kasir=kasirOtomatis();kasir.position.set(-1.78,1.3,0.35);kasir.rotation.y=0.12;g.add(kasir);
 const kucing=kucingOren();kucing.position.set(-1.78,2.56,0.45);kucing.rotation.y=-0.3;kucing.scale.setScalar(1.12);g.add(kucing);
 const dimas=character(heroOpts);dimas.position.set(0.35,0,1.95);dimas.rotation.y=0.08;g.add(dimas);
 const penjaga=tetanggaPink();penjaga.position.set(-0.85,0,1.85);penjaga.rotation.y=0.3;g.add(penjaga);
 const hati=[];for(let i=0;i<7;i++){const h=hatiKecil(0.75);g.add(h);hati.push(h);}
 s.card=lt=>lt>1.5?'<div class="big">WARUNG ANTIUTANG!</div>':null;
 s.anim=t=>{driftClouds(cl,t);animWarungHidup(war,t);
  logo.visible=t>=0.55;
  if(logo.visible){logo.scale.setScalar(Math.max(0.01,segBack(t,0.55,1.25))*0.92);
   logo.rotation.z=Math.sin(t*2.6)*0.025;}
  // Dimas + penjaga lompat merayakan, tangan ke atas
  const lompat=Math.abs(Math.sin(t*5.6))*0.16*seg(t,0.8,1.3);
  dimas.position.y=lompat;penjaga.position.y=Math.abs(Math.sin(t*5.6+1.2))*0.13*seg(t,0.9,1.4);
  if(t>=0.8){setArm(dimas,-1,-2.35,-0.25,0.45,-0.3);setArm(dimas,1,2.35,-0.25,-0.45,-0.3);
   dimas.userData.setExpr('semangat');}
  if(t>=0.95){setArm(penjaga,-1,-2.1,-0.2,0.5,-0.3);setArm(penjaga,1,2.1,-0.2,-0.5,-0.3);
   penjaga.userData.setExpr('senang');}
  // robot melambai mekanik, lampu hijau
  robot.userData.arms.R.sh.rotation.z=lerp(-0.25,-2.5,seg(t,0.9,1.4));
  robot.userData.arms.R.el.rotation.x=-0.4+Math.sin(t*8)*0.45*seg(t,1.3,1.7);
  robot.userData.head.rotation.z=Math.sin(t*3.4)*0.06;
  robot.userData.lampMat.color.setHex(0x53e08a);robot.userData.lampMat.emissive.setHex(0x2ea85e);
  robot.userData.lampMat.emissiveIntensity=1.3+Math.sin(t*6)*0.5;
  // kucing tetap tidur nyenyak
  const napas=Math.sin(t*1.9);
  kucing.userData.bodyG.scale.set(1+napas*0.025,1+napas*0.05,1+napas*0.03);
  kucing.userData.zzz.forEach((z,i)=>{const k=cyc(t,2.7,i/3);
   z.position.set(0.85+k*0.35,0.85+k*0.95,0.15);
   z.material.opacity=Math.sin(k*Math.PI)*0.95;});
  hati.forEach((h,i)=>{const k=cyc(t,2.3,i/7);
   h.position.set(-2.7+i*0.85+Math.sin(k*7+i*2)*0.25,2.3+k*2.0,2.0);
   h.scale.setScalar(0.55+k*0.6);h.rotation.y=t*2.4+i;});
 };
}

const WORDS=[[0.12, "Kalau"], [0.47, "kamu"], [0.78, "cuma"], [1.08, "memasang"], [1.58, "tulisan"], [2.04, "DILARANG"], [2.54, "NGUTANG"], [2.99, "di"], [3.2, "depan"], [3.55, "warung,"], [4.15, "berarti"], [4.61, "kamu"], [4.91, "punya"], [5.26, "sistem"], [5.67, "antiutang"], [6.22, "sederhana."], [7.13, "Masalahnya,"], [7.93, "tetanggamu"], [8.54, "tetap"], [8.89, "masuk"], [9.24, "sambil"], [9.65, "bilang,"], [10.25, "\"Catat"], [10.66, "dulu,"], [11.16, "besok"], [11.51, "saya"], [11.82, "bayar!\""], [12.82, "Jadi"], [13.1, "kamu"], [13.38, "memasang"], [13.84, "kasir"], [14.16, "otomatis"], [14.62, "yang"], [14.9, "hanya"], [15.23, "menerima"], [15.69, "uang"], [15.97, "tunai"], [16.29, "dan"], [16.52, "QRIS."], [17.12, "Tapi"], [17.4, "mereka"], [17.77, "malah"], [18.1, "mulai"], [18.42, "merayu"], [18.79, "penjaga"], [19.21, "warung."], [20.45, "Jadi"], [20.7, "kamu"], [20.94, "menggantinya"], [21.52, "dengan"], [21.84, "robot"], [22.13, "kasir"], [22.42, "yang"], [22.66, "tidak"], [22.95, "punya"], [23.24, "perasaan."], [23.93, "Tapi"], [24.18, "tetanggamu"], [24.67, "sekarang"], [25.08, "membawa"], [25.45, "pisang"], [25.78, "dan"], [25.98, "singkong"], [26.39, "sebagai"], [26.76, "alat"], [27.0, "pembayaran."], [28.33, "Jadi"], [28.57, "kamu"], [28.81, "memasang"], [29.21, "pemindai"], [29.61, "pembayaran"], [30.09, "yang"], [30.33, "hanya"], [30.61, "menerima"], [31.0, "uang"], [31.24, "resmi."], [31.8, "Tapi"], [32.04, "mereka"], [32.36, "malah"], [32.64, "mengajakmu"], [33.12, "berutang"], [33.52, "balik!"], [34.63, "Akhirnya"], [35.07, "kamu"], [35.33, "memasang"], [35.77, "pintu"], [36.08, "otomatis"], [36.52, "yang"], [36.78, "hanya"], [37.09, "terbuka"], [37.49, "setelah"], [37.88, "semua"], [38.19, "utang"], [38.5, "lama"], [38.76, "dilunasi."], [40.06, "Lalu"], [40.34, "tanggal"], [40.75, "tua"], [40.98, "tiba."], [41.58, "Seluruh"], [42.0, "tetangga"], [42.46, "datang"], [42.83, "serentak"], [43.29, "meminta"], [43.7, "utang."], [44.35, "Tapi"], [44.62, "pintu"], [44.95, "warung"], [45.31, "tetap"], [45.64, "terkunci,"], [46.28, "sementara"], [46.79, "layar"], [47.11, "raksasa"], [47.53, "menampilkan"], [48.13, "daftar"], [48.5, "utang"], [48.82, "mereka."], [50.06, "Kamu"], [50.32, "pun"], [50.53, "santai"], [50.87, "menyeruput"], [51.39, "kopi"], [51.65, "ditemani"], [52.08, "kucing"], [52.42, "oren"], [52.68, "yang"], [52.93, "tidur"], [53.23, "di"], [53.41, "atas"], [53.66, "mesin"], [53.96, "kasir."], [55.11, "Selamat,"], [55.6, "kamu"], [55.83, "telah"], [56.09, "membangun"], [56.51, "sebuah"], [56.81, "warung"], [57.12, "antiutang!"]];
const LINES=["Kalau kamu cuma memasang tulisan DILARANG NGUTANG di depan warung, berarti kamu punya sistem antiutang sederhana. Masalahnya, tetanggamu tetap masuk sambil bilang, \"Catat dulu, besok saya bayar!\"", "Jadi kamu memasang kasir otomatis yang hanya menerima uang tunai dan QRIS. Tapi mereka malah mulai merayu penjaga warung.", "Jadi kamu menggantinya dengan robot kasir yang tidak punya perasaan. Tapi tetanggamu sekarang membawa pisang dan singkong sebagai alat pembayaran.", "Jadi kamu memasang pemindai pembayaran yang hanya menerima uang resmi. Tapi mereka malah mengajakmu berutang balik!", "Akhirnya kamu memasang pintu otomatis yang hanya terbuka setelah semua utang lama dilunasi.", "Lalu tanggal tua tiba. Seluruh tetangga datang serentak meminta utang. Tapi pintu warung tetap terkunci, sementara layar raksasa menampilkan daftar utang mereka.", "Kamu pun santai menyeruput kopi ditemani kucing oren yang tidur di atas mesin kasir.", "Selamat, kamu telah membangun sebuah warung antiutang!"];
const STARTS=[0,12.7,20.33,28.21,34.51,39.94,49.94,54.99];const DURS=[12.7,7.63,7.88,6.3,5.43,10.0,5.05,3.67];
window.TOTAL=58.66;window.STARTS=STARTS;window.DURS=DURS;
const cap=document.getElementById('cap'),note=document.getElementById('note'),card=document.getElementById('card');
let lastCard='';
// Kamera: sub-cut tiap beat [mulaiLt, px,py,pz, lx,ly,lz, fov]
const CAMS=[
 [[0,0.9,2.9,9.7,-0.95,1.95,1.45,41],[1.7,-3.7,3.1,8.8,-0.7,1.9,1.3,41],[3.3,0,3.5,13.8,0,2.25,0,44],[5.1,3.3,2.9,8.6,-0.55,1.95,1.4,41],[6.3,5.4,3.3,10.6,2.3,1.8,2.2,42],[7.7,-3.5,3.1,10.9,0.6,1.85,1.9,42],[9.2,3.1,3.0,8.9,0.3,2.0,2.0,40],[11.1,-3.3,2.9,8.9,-0.7,2.0,1.5,40]],
 [[0,6.1,3.2,9.6,2.2,1.7,1.0,42],[1.6,4.6,3.1,8.1,1.15,2.0,-0.2,40],[2.6,3.1,3.2,7.5,1.05,2.15,-0.3,40],[4.55,-5.5,3.3,10.6,-2.4,1.8,1.6,42],[6.0,-5.0,3.25,8.9,-0.75,1.95,-0.2,41],[7.0,3.0,2.9,7.5,0.1,2.0,0.7,40]],
 [[0,-5.3,3.4,10.9,-0.4,1.8,0.3,42],[1.4,4.7,2.9,7.3,1.15,1.9,0.55,40],[2.4,2.9,2.8,6.9,1.15,2.05,0.55,39],[3.7,-5.7,3.3,10.9,-2.6,1.8,2.0,42],[5.1,-2.7,3.1,9.3,0.2,2.0,1.2,41],[6.5,3.6,3.1,8.9,0.65,2.1,0.9,41]],
 [[0,-5.1,3.4,10.7,0,1.9,0.7,42],[1.7,3.5,3.0,7.1,0.55,1.9,0.8,40],[3.55,-2.7,3.0,7.3,0.3,1.95,0.9,40],[4.7,-3.3,3.1,8.7,-0.9,1.95,1.2,41],[5.6,2.3,2.9,7.9,-1.4,2.0,0.8,40]],
 [[0,3.7,1.6,9.9,0.55,2.2,1.0,44],[1.7,-4.7,3.2,10.3,0.2,1.9,1.2,42],[2.75,3.1,2.8,7.5,0.75,2.2,1.3,40],[3.9,-3.5,3.1,9.7,0.3,2.0,1.2,41],[4.55,1.9,1.9,8.7,0.75,2.1,1.15,42]],
 [[0,-0.3,3.0,7.7,-2.35,2.35,1.3,41],[1.85,0,6.3,15.6,0.3,1.5,1.6,46],[3.55,-5.5,3.2,10.7,0.4,1.85,2.2,42],[4.95,4.3,2.7,10.6,0.55,2.15,1.5,43],[6.2,-3.5,4.5,12.6,0.55,2.1,1.8,43],[7.3,0.2,4.5,13.2,0.55,3.8,0.4,46],[8.7,5.3,3.4,11.7,0.5,2.4,2.0,43]],
 [[0,3.7,3.1,10.6,-0.4,2.05,0.6,42],[1.8,2.7,2.95,7.9,-0.4,2.3,0.75,40],[3.4,-4.3,3.0,9.7,-0.35,2.2,0.6,41]],
 [[0,0,3.6,15.6,0.15,2.3,0.8,45],[1.3,5.3,3.5,14.2,0.15,2.25,0.7,44],[2.5,-4.9,3.9,14.8,0.15,2.3,0.6,44]],
];
const LIGHTS=[
 [3.15,0xffe3b0,1.0,0.55,1.18],
 [3.15,0xffe3b0,1.0,0.55,1.18],
 [3.15,0xffe3b0,1.0,0.55,1.18],
 [3.05,0xffe0aa,0.97,0.53,1.18],
 [2.95,0xffdca4,0.94,0.52,1.18],
 [2.55,0xffc188,0.85,0.48,1.17],
 [2.45,0xffb877,0.82,0.47,1.17],
 [2.5,0xffbe82,0.84,0.48,1.17],
];
const LAMP_POS=[[0,3.2,0.6,7],[0,3.2,0.6,7],[0,3.2,0.6,7],[0,3.2,0.6,7],[0,3.2,0.6,7],[0,3.2,0.6,9],[0,3.2,0.6,10],[0,3.2,0.6,9]];
window.renderFrame=function(t){
 let idx=0;for(let i=0;i<8;i++)if(t>=STARTS[i]-2/30)idx=i;
 const lt=Math.max(0,t-STARTS[idx]);
 shots.forEach((s,i)=>s.g.visible=(i===idx));scene.fog.color.setHex(shots[idx].fog);
 resetPoses();if(shots[idx].anim)shots[idx].anim(lt);idleAll(t);if(shots[idx].post)shots[idx].post(lt);swayTrees(t);animBirds(t);
 const L=LIGHTS[idx];
 sun.intensity=L[0];sun.color.setHex(L[1]);hemi.intensity=L[2];fill.intensity=L[3];
 renderer.toneMappingExposure=L[4];
 const lp=LAMP_POS[idx];lampLight.position.set(lp[0],lp[1],lp[2]);
 lampLight.intensity=lp[3]*(0.92+Math.sin(t*21)*0.05+Math.sin(t*7.7)*0.04);
 const segs=CAMS[idx];let si=0;
 for(let i=0;i<segs.length;i++)if(lt>=segs[i][0])si=i;
 const c=segs[si];const segStart=c[0];
 const segEnd=si+1<segs.length?segs[si+1][0]:DURS[idx];
 const sk=clamp01((lt-segStart)/Math.max(0.01,segEnd-segStart));
 const push=1-easeOut(sk)*0.17; // dolly-in terasa di tiap sub-cut
 const whip=Math.pow(Math.max(0,1-(lt-segStart)/0.16),2)*0.7*(si%2?1:-1);
 const hhX=Math.sin(t*0.95)*0.09+Math.sin(t*2.4)*0.032;
 const hhY=Math.sin(t*1.2+1.3)*0.065+Math.sin(t*3.1)*0.022;
 const panX=Math.sin(easeIO(sk)*Math.PI)*0.42*(si%2?-1:1);
 // orbit kecil mengelilingi subjek mengikuti aksi
 const orb=Math.sin(easeIO(sk)*Math.PI)*0.09*(si%2?-1:1);
 const ox=(c[1]-c[4])*push,oz=(c[3]-c[6])*push;
 const rx=ox*Math.cos(orb)-oz*Math.sin(orb),rz=ox*Math.sin(orb)+oz*Math.cos(orb);
 camera.position.set(
  c[4]+rx+panX+hhX-whip,
  c[5]+(c[2]-c[5])*push-easeIO(sk)*0.16+hhY,
  c[6]+rz);
 camera.lookAt(c[4]+hhX*0.55,c[5]+hhY*0.55,c[6]);
 camera.rotation.z+=Math.sin(t*0.75)*0.007+whip*0.014;
 const fovNow=c[7]-Math.sin(easeIO(sk)*Math.PI)*3.2; // zoom punch ke properti kunci
 if(Math.abs(camera.fov-fovNow)>0.01){camera.fov=fovNow;camera.updateProjectionMatrix();}
 let wi=0;for(let i=0;i<WORDS.length;i++)if(t>=WORDS[i][0])wi=i;
 const chunkStart=Math.floor(wi/2)*2;const capTxt=WORDS.slice(chunkStart,chunkStart+2).map(x=>x[1]).join(' ');
 cap.textContent=capTxt;cap.style.fontSize=(capTxt.length>17?29:36)+'px';
 note.textContent='';
 const cardHtml=shots[idx].card?shots[idx].card(lt):null;
 if(cardHtml){if(cardHtml!==lastCard){card.innerHTML=cardHtml;lastCard=cardHtml;}card.style.display='block';
  const sc=0.72+0.28*easeBack(Math.min(1,lt*3.4));card.style.transform=`translateX(-50%) scale(${sc})`;}
 else{card.style.display='none';lastCard='';}
 renderer.render(scene,camera);
};
window.ready=true;
