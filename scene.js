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
  if(expr==='senang'||expr==='semangat'||expr==='capek'){
   // mata tertutup melengkung ke atas seperti referensi tertawa
   const t=new THREE.Mesh(new THREE.TorusGeometry(0.095,0.028,8,22,Math.PI),M(dark,0.6));
   t.position.set(x,0.02,0.565);if(expr==='capek')t.rotation.z=Math.PI;t.castShadow=false;g.add(t);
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
 u.armL.rotation.set(0,0,-0.34);u.armR.rotation.set(0,0,0.34);
 if(u.elbowL){u.elbowL.rotation.set(-0.3,0,0.3);u.elbowR.rotation.set(-0.3,0,-0.3);}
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
 setArm(c,-1,lerp(-0.34,-0.85,k),-0.12,lerp(0.3,1.95,k),-0.15);
 setArm(c,1,lerp(0.34,0.85,k),-0.12,lerp(-0.3,-1.95,k),-0.15);
}
function poseSilang(c,k=1){ // tangan bersilang di dada, bosan menunggu
 setArm(c,-1,lerp(-0.34,-0.55,k),lerp(0,-0.62,k),lerp(0.3,1.35,k),lerp(-0.3,-0.85,k));
 setArm(c,1,lerp(0.34,0.55,k),lerp(0,-0.72,k),lerp(-0.3,-1.35,k),lerp(-0.3,-0.7,k));
}
function gesturNgomong(c,t,k=1){ // tangan kanan ngomong, kepala ikut
 if(k<0.02)return;
 const u=c.userData,w=Math.sin(t*5.2)*k;
 setArm(c,1,lerp(0.34,1.25,k),-0.65+w*0.35,lerp(-0.3,-0.55,k)+w*0.2,-0.25);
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

// S1 cold open: hujan deras, antrean, IKAN KOSONG (hook close-up)
{const s=newShot('#46688f','#b9cbdd',0xa9bccb),g=s.g;const cl=lingkungan(g,-5,{birds:false});
 const lap=warungPecel();lap.position.set(-0.55,0,-2.9);lap.scale.setScalar(1.08);g.add(lap);
 const uap=steam(g,-2.85,2.15,-2.55,9,0.9);
 const owner=ibuPink();owner.position.set(-1.35,0,-1.05);owner.rotation.y=0.35;g.add(owner);owner.userData.setExpr('sad');
 const hero=character(heroOpts);hero.position.set(4.6,0,2.6);hero.rotation.y=-1.15;g.add(hero);hero.userData.setExpr('sad');
 const q=[temanBiru(),temanHijau(),penjual()];
 q[0].position.set(0.15,0,0.15);q[0].rotation.y=-0.55;
 q[1].position.set(1.05,0,0.7);q[1].rotation.y=-0.6;
 q[2].position.set(1.9,0,1.2);q[2].rotation.y=-0.65;
 q.forEach(c=>{c.userData.setExpr('sad');g.add(c);});
 const tray=cyl(0.42,0.3,0.08,0xf5f0e6,-0.78,1.42,-0.72,20);g.add(tray);
 const kosong=sign('IKAN KOSONG',-0.92,3.22,-0.8,1.9,'#fff0f0','#c22e2e');kosong.visible=false;g.add(kosong);
 [-1.55,0.45].forEach(x=>g.add(cyl(0.018,0.018,0.6,0x6b4a2a,x,3.35,-0.8,6)));
 const rn=rain(g,190);const rings=splashRings(g,18,10,1.4);
 const splash=percikan(20);splash.position.set(2.15,0.12,2.35);g.add(splash);
 const kibas=percikan(14);kibas.position.set(2.15,2.3,2.3);g.add(kibas);
 s.anim=t=>{driftClouds(cl,t*1.6);animRain(rn,t);animSplashRings(rings,t);animSteam(uap,t);
  lap.userData.lampMat.emissiveIntensity=0.85+Math.sin(t*23)*0.08+Math.sin(t*7.3)*0.1;
  // Dimas berlari masuk frame, berhenti dengan overshoot, berteduh
  const lari=segOut(t,0.05,1.45);
  hero.position.x=lerp(4.6,2.15,lari);hero.position.z=lerp(2.6,2.35,lari);
  hero.rotation.y=lerp(-1.15,-0.55,seg(t,1.3,1.9));
  poseWalk(hero,t,8.4,(1-seg(t,1.25,1.6))*1.2);
  const teduh=segBack(t,1.5,2.0);
  setArm(hero,1,lerp(0.34,2.55,teduh),-0.45,lerp(-0.3,-1.05,teduh),-0.2);
  setArm(hero,-1,lerp(-0.34,-0.75,teduh),-0.5,0.55,-0.3);
  hero.userData.torso.rotation.x+=0.14*teduh;
  // kibas air dari kepala/baju
  const kib=pulse(t,2.05,2.65);
  hero.userData.headG.rotation.z+=Math.sin(t*26)*0.09*kib;
  hero.userData.torso.rotation.z+=Math.sin(t*26-0.7)*0.05*kib;
  animPercikan(kibas,kib>0.03?cyc(t,0.6):0);
  animPercikan(splash,cyc(t,0.8));
  // antrean hidup: silang tangan, pinggang, garuk kepala, ketuk kaki
  poseSilang(q[0],1);q[0].userData.headG.rotation.y=Math.sin(t*0.9)*0.4;
  q[0].userData.legR.rotation.x=Math.sin(t*7)*0.16; // ketuk kaki tak sabar
  posePinggang(q[1],1);q[1].userData.headG.rotation.z=Math.sin(t*2.2)*0.07;
  q[1].position.y=Math.abs(Math.sin(t*2.2+1))*0.03;
  const garuk=seg(t,3.0,3.5)*(1-seg(t,4.3,4.8));
  setArm(q[2],1,lerp(0.34,2.7,garuk),-0.25,lerp(-0.3,-1.25,garuk),-0.15);
  q[2].userData.headG.rotation.z=0.14*garuk+Math.sin(t*9)*0.05*garuk;
  q.forEach((c,i)=>{c.userData.headG.rotation.y+=seg(t,4.3,4.9)*-0.35;});
  // pemilik mengeluh sambil ngomong, nampan kosong digoyang
  const keluh=seg(t,4.3,4.9);
  if(keluh>0)gesturNgomong(owner,t,keluh);
  setArm(owner,-1,lerp(-0.34,-1.35,keluh),-0.85,0.3,-0.3);
  tray.rotation.z=Math.sin(t*7.5)*0.09*keluh;tray.position.y=1.42+Math.sin(t*7.5-0.6)*0.035*keluh;
  owner.userData.setExpr(t>5.55?'kaget':'sad');
  // papan IKAN KOSONG pop + ayun, Dimas kaget lalu dapat ide
  const pop=segBack(t,5.55,6.05);
  kosong.visible=t>5.55;kosong.scale.setScalar(Math.max(0.01,pop));
  kosong.rotation.z=Math.sin((t-5.55)*7)*0.07*Math.exp(-Math.max(0,t-5.55)*1.6);
  const ide=seg(t,6.45,6.95);
  hero.userData.setExpr(t<5.55?'sad':t<6.45?'kaget':'big');
  const popHead=1+pulse(t,6.45,6.95)*0.09;
  hero.userData.headG.scale.set(popHead,popHead,popHead);
  if(t>=6.45)setArm(hero,1,lerp(2.55,1.7,ide),-0.55,lerp(-1.05,-0.15,ide),-0.15); // tunjuk papan
  hero.userData.headG.rotation.y=lerp(0,-0.45,seg(t,5.55,6.1))+ide*0.2;
  hero.position.y+=pulse(t,6.6,7.15)*0.16; // lompat kecil dapat ide
  q.forEach(c=>c.userData.setExpr(t>6.45?'netral':'sad'));};
 s.card=t=>t>0.15&&t<1.45?'<div class="big">KEHABISAN LELE!</div><div class="sub">antrean panjang di tengah hujan</div>':null;}

// S2 halaman sepetak: ukur tanah (jongkok, meteran), angkut terpal+rangka gerobak
{const s=newShot('#3f9be0','#d8f0fc',0xcfe8f7),g=s.g;const cl=lingkungan(g,-4.4);
 const hero=character(heroOpts);hero.position.set(-2.1,0,1.7);hero.rotation.y=1.25;g.add(hero);hero.userData.setExpr('smile');
 const petak=box(3.4,0.07,2.6,0xb08a5c,0.6,0.04,0.4);g.add(petak);
 const tape=box(3.2,0.05,0.14,0xf2b134,0.6,0.17,1.62);tape.visible=false;g.add(tape);
 const tapeBox=box(0.34,0.2,0.24,0x333333,-0.95,0.2,1.62);tapeBox.visible=false;g.add(tapeBox);
 const stakes=[];[[-1.05,1.62],[2.25,1.62],[2.25,-0.75],[-1.05,-0.75]].forEach(p=>{
  const st=cyl(0.035,0.05,0.55,0x8a5a33,p[0],0.28,p[1],8);st.visible=false;g.add(st);stakes.push(st);});
 const ger=gerobakAngkut();ger.position.set(3.7,0,2.05);ger.rotation.y=2.8;g.add(ger);
 const roll=cyl(0.36,0.36,1.8,0x1f6fb8,0,1.5,0,18);roll.rotation.x=Math.PI/2;ger.add(roll);
 const rollEnd=cyl(0.2,0.2,1.84,0x2b86cf,0,1.5,0,18);rollEnd.rotation.x=Math.PI/2;ger.add(rollEnd);
 for(let i=0;i<5;i++){const p=cyl(0.035,0.035,2.1,0x8a8f96,-0.15,1.62,-0.45+i*0.22,8);
  p.rotation.z=Math.PI/2;p.rotation.y=0.06*(i-2);ger.add(p);}
 s.anim=t=>{driftClouds(cl,t);
  // jalan ke petak
  const jalan=seg(t,0.25,1.7);
  hero.position.x=lerp(-2.1,-0.75,jalan);hero.position.z=lerp(1.7,1.95,jalan);
  hero.rotation.y=lerp(1.25,0.55,seg(t,1.5,2.0));
  poseWalk(hero,t,6.4,seg(t,0.25,0.55)*(1-seg(t,1.45,1.8)));
  // jongkok mengukur, meteran melesat keluar
  const jongkok=seg(t,1.9,2.4)*(1-seg(t,3.85,4.25));
  hero.position.y-=jongkok*0.34;
  hero.userData.legL.rotation.x=-1.15*jongkok;hero.userData.legR.rotation.x=0.55*jongkok;
  hero.userData.torso.rotation.x+=0.5*jongkok;
  hero.userData.headG.rotation.x+=0.25*jongkok;
  const ukur=segBack(t,2.45,3.25);
  tape.visible=t>2.4;tapeBox.visible=t>2.4;
  tape.scale.x=Math.max(0.02,ukur);tape.position.x=-0.95+1.6*Math.max(0.02,ukur);
  setArm(hero,1,lerp(0.34,1.3,ukur),-0.95,-0.15,-0.2);
  setArm(hero,-1,lerp(-0.34,-0.9,jongkok),-0.8,0.4,-0.3);
  stakes.forEach((st,i)=>{const k=segBack(t,3.35+i*0.16,3.7+i*0.16);
   st.visible=t>3.3+i*0.16;st.scale.y=Math.max(0.05,k);st.position.y=0.28*Math.max(0.05,k);});
  // bangkit + angguk puas
  hero.userData.headG.rotation.x+=Math.sin(t*6)*0.08*seg(t,3.9,4.2)*(1-seg(t,4.2,4.6));
  // ke gerobak lalu menariknya, badan condong, roda berputar, gerobak memantul
  const keGer=seg(t,4.35,4.95);
  const angkut=seg(t,5.0,7.35);
  const heroX=lerp(lerp(-0.75,1.85,keGer),0.3,angkut);
  hero.position.x=heroX;hero.position.z=lerp(1.95,2.3,keGer);
  hero.rotation.y=lerp(0.55,-1.45,keGer);
  poseWalk(hero,t,5.2,seg(t,4.35,4.6)*(1-seg(t,4.8,5.05))+seg(t,5.0,5.3)*(1-seg(t,7.1,7.45))*0.95);
  const tarik=seg(t,4.9,5.25);
  hero.userData.torso.rotation.x+=0.22*tarik;
  if(t>=4.9)setArm(hero,-1,lerp(-0.34,-0.95,tarik),lerp(0,0.8,tarik),0.25,-0.2);
  if(t>=4.9)setArm(hero,1,lerp(0.34,0.95,tarik),lerp(0,0.8,tarik),-0.25,-0.2);
  ger.position.x=lerp(3.7,1.85,angkut);
  ger.position.y=Math.abs(Math.sin(t*9))*0.035*angkut*(1-angkut)*4;
  ger.rotation.z=Math.sin(t*9-0.8)*0.018*angkut*(1-angkut)*4;
  ger.userData.wheels.forEach(w=>w.rotation.z=(3.7-ger.position.x)/0.5);
  roll.rotation.y=Math.sin(t*9)*0.02*angkut;};
 s.card=t=>t>0.3&&t<2.0?'<div class="big">HALAMAN SEPETAK</div><div class="sub">diukur, bukan dikeluhkan</div>':null;}

// S3 rakit kolam, isi air, pompa, pasar bibit 1.000
{const s=newShot('#3fa2e4','#dcf2fc',0xcfe8f7),g=s.g;const cl=lingkungan(g,-4.6);
 const kolam=kolamTerpal(1.85,1.05);kolam.position.set(-1.55,0,-0.55);g.add(kolam);
 const hero=character(heroOpts);hero.position.set(0.95,0,1.35);hero.rotation.y=-0.75;g.add(hero);hero.userData.setExpr('smile');
 const pump=box(0.55,0.42,0.55,0x333f4a,0.75,0.25,0.8);g.add(pump);
 const pumpTop=cyl(0.16,0.16,0.2,0xc22e2e,0.75,0.55,0.8,14);g.add(pumpTop);
 const hose=cyl(0.045,0.045,1.9,0x222222,-0.15,0.8,0.3,8);hose.rotation.z=1.12;g.add(hose);
 const stream=cyl(0.05,0.075,0.85,0x9fdcf7,-0.95,0.95,-0.15,10);
 stream.material=new THREE.MeshBasicMaterial({color:0x9fdcf7,transparent:true,opacity:0.8});
 stream.visible=false;g.add(stream);
 const bubbles=percikan(18,0xe8fbff);bubbles.position.set(-1.55,0.95,-0.55);g.add(bubbles);
 const sell=penjual();sell.position.set(2.65,0,-1.05);sell.rotation.y=-0.55;g.add(sell);sell.userData.setExpr('smile');
 const bags=[kantongBibit(),kantongBibit(),kantongBibit()];
 bags.forEach((b,i)=>{b.position.set(1.8+i*0.62,0.52,0.15);g.add(b);});
 const bagHero=kantongBibit();bagHero.visible=false;g.add(bagHero);
 const uang=moneyBill();uang.visible=false;g.add(uang);
 const pasar=sign('PASAR BIBIT',2.65,3.15,-1.8,2.6,'#e8f7e8','#1e6b2e');pasar.visible=false;g.add(pasar);
 s.anim=t=>{driftClouds(cl,t);
  // rakit: kolam mengembang overshoot, tangan mengencangkan rangka bergantian
  const rakit=segBack(t,0.15,1.65);
  kolam.scale.set(0.4+0.6*rakit,Math.max(0.06,rakit),0.4+0.6*rakit);
  kolam.rotation.y=(1-clamp01(rakit))*1.15;
  const kencang=seg(t,0.2,0.6)*(1-seg(t,1.55,1.9));
  const palu=Math.sin(t*8.5)*kencang;
  setArm(hero,1,1.35+palu*0.4,-0.85+palu*0.3,-0.3,-0.25);
  setArm(hero,-1,-1.35-palu*0.4,-0.85-palu*0.3,0.3,-0.25);
  hero.userData.torso.rotation.x+=0.22*kencang+Math.abs(Math.sin(t*8.5))*0.05*kencang;
  hero.userData.headG.rotation.x+=0.2*kencang;
  // isi air + pasang pompa (jongkok, pompa bergetar, gelembung)
  const isi=seg(t,1.75,2.65);
  stream.visible=isi>0.03&&isi<0.99;
  stream.scale.y=0.7+Math.sin(t*17)*0.12;
  const pompa=seg(t,2.75,3.35);
  const jongkok=seg(t,2.6,2.95)*(1-seg(t,3.45,3.85));
  hero.position.y-=jongkok*0.3;hero.userData.torso.rotation.x+=0.45*jongkok;
  hero.userData.legL.rotation.x=-1.05*jongkok;hero.userData.legR.rotation.x=0.5*jongkok;
  if(t>=2.6)setArm(hero,1,lerp(0.34,1.15,jongkok),-0.9,-0.2,-0.25);
  pump.position.y=0.25+Math.abs(Math.sin(t*19))*0.028*pompa;
  pumpTop.position.y=0.55+Math.abs(Math.sin(t*19))*0.028*pompa;
  animPercikan(bubbles,pompa>0.05?cyc(t,0.55):0);
  animKolam(kolam,t,lerp(0.3,0.91,isi),pompa);
  // lap keringat setelah pompa nyala
  const lap=pulse(t,3.5,4.05);
  if(t>=3.5)setArm(hero,-1,lerp(-0.34,-2.35,lap),-0.4,lerp(0.3,1.15,lap),-0.2);
  hero.userData.headG.rotation.z+=0.16*lap;
  // pasar bibit: jalan, tunjuk, tawar, bayar, angkat kantong
  const pasarK=seg(t,4.05,4.85);
  pasar.visible=t>4.0;pasar.scale.setScalar(Math.max(0.01,segBack(t,4.05,4.55)));
  hero.position.x=lerp(0.35,1.95,pasarK);hero.position.z=lerp(1.35,1.0,pasarK);
  hero.rotation.y=lerp(-0.75,0.45,pasarK);
  poseWalk(hero,t,6.2,seg(t,4.05,4.3)*(1-seg(t,4.65,4.95)));
  const pilih=seg(t,5.35,5.85);
  if(t>=5.35)setArm(hero,1,lerp(0.34,1.6,pilih),-0.6+Math.sin(t*6)*0.09*pilih,-0.12,-0.1);
  hero.userData.headG.rotation.x+=0.22*pilih;
  bags[1].position.y=0.52+Math.abs(Math.sin(t*5.5))*0.09*pilih;
  bags.forEach(b=>b.userData.fish.forEach((f,i)=>{f.rotation.y+=0;f.position.y=-0.1+Math.sin(t*6+i*2)*0.09;}));
  if(t>5.2)gesturNgomong(sell,t,seg(t,5.2,5.6)*(1-seg(t,6.3,6.7)));
  sell.userData.headG.rotation.x+=Math.sin(t*4.5)*0.09*seg(t,5.2,5.6);
  const bayar=seg(t,6.25,6.8);
  uang.visible=bayar>0.02&&bayar<0.98;
  uang.position.set(lerp(2.15,2.8,bayar),1.7+Math.sin(bayar*Math.PI)*0.34,lerp(0.7,-0.45,bayar));
  uang.rotation.set(0.4,t*4.5,0.2);
  setArm(sell,-1,lerp(-0.34,-1.4,bayar),-0.8,0.25,-0.2);
  const pulang=segAnt(t,6.85,7.55);
  bagHero.visible=t>6.8;bags[1].visible=t<6.85;
  bagHero.position.set(lerp(2.42,1.15,clamp01(pulang)),
   lerp(0.52,1.95,Math.sin(clamp01(pulang)*Math.PI*0.62)),lerp(0.15,0.85,clamp01(pulang)));
  bagHero.rotation.z=Math.sin(t*5)*0.1*clamp01(pulang);
  bagHero.userData.fish.forEach((f,i)=>{f.position.y=-0.1+Math.sin(t*7+i*2.2)*0.1;f.rotation.y=t*1.5+i;});
  if(t>=6.85)setArm(hero,-1,lerp(-0.34,-1.85,clamp01(pulang)),-0.5,0.45,-0.25);
  if(t>=7.35)hero.position.x=lerp(1.95,1.45,seg(t,7.35,8.05));
  poseWalk(hero,t,5.6,seg(t,7.35,7.6)*0.9);
  hero.rotation.y=lerp(0.45,-0.35,seg(t,7.35,7.9));
  hero.userData.setExpr(pulang>0.45?'big':'smile');};
 s.card=t=>t>4.95&&t<6.7?'<div class="big">1.000 ANAK LELE</div><div class="sub">dipilih, dibayar, dibawa pulang</div>':null;}

// S4 tebar bibit, air coklat berbusa, subuh tabur pakan, catat buku
{const s=newShot('#e88a4a','#ffe3c0',0xf7dfc2),g=s.g;const cl=lingkungan(g,-4.6);
 const kolam=kolamTerpal(1.95,1.1);kolam.position.set(-0.6,0,-0.5);g.add(kolam);
 const ikan=new THREE.Group();ikan.position.copy(kolam.position);g.add(ikan);ikanBerenang(ikan,kolam,0,9,0.5,0x3c4650);
 const hero=character(heroOpts);hero.position.set(1.95,0,1.45);hero.rotation.y=-0.75;g.add(hero);hero.userData.setExpr('smile');
 const bag=kantongBibit();bag.position.set(1.3,1.9,0.85);g.add(bag);
 const jatuh=ikanJatuh(6,0.58);g.add(jatuh);
 const ember=emberPakan();ember.position.set(2.8,0.36,2.15);g.add(ember);
 const pakan=butirPakan(18);g.add(pakan);
 const buku=box(0.58,0.07,0.44,0xfdf6e0,1.6,1.5,1.72);buku.rotation.set(-0.5,0.3,0.1);buku.visible=false;g.add(buku);
 const bukuCover=box(0.6,0.04,0.46,0xc22e2e,1.6,1.46,1.72);bukuCover.rotation.copy(buku.rotation);bukuCover.visible=false;g.add(bukuCover);
 const pensil=cyl(0.028,0.028,0.44,0xf2b134,1.88,1.6,1.78,8);pensil.rotation.z=1.1;pensil.visible=false;g.add(pensil);
 const splash=percikan(18);splash.position.set(0.35,1.05,0.35);g.add(splash);
 const sunBall=sph(0.6,0xffdf7a,-6.5,3.2,-9);
 sunBall.material=new THREE.MeshStandardMaterial({color:0xffdf7a,emissive:0xffc94d,emissiveIntensity:1.2});g.add(sunBall);
 s.anim=t=>{driftClouds(cl,t);
  // tuang kantong: anticipation angkat, miring, ikan jatuh berurutan
  const tebar=segAnt(t,0.25,1.45);
  bag.rotation.z=lerp(0.08,1.9,clamp01(tebar));
  bag.position.set(lerp(1.3,0.75,clamp01(tebar)),lerp(1.9,1.62,clamp01(tebar))+pulse(t,0.25,0.8)*0.14,lerp(0.85,0.65,clamp01(tebar)));
  bag.visible=t<2.05;
  bag.userData.fish.forEach((f,i)=>{f.position.y=-0.1+Math.sin(t*8+i*2)*0.09;});
  setArm(hero,1,lerp(0.34,2.0,clamp01(tebar)),-0.45,-0.35,-0.25);
  setArm(hero,-1,lerp(-0.34,-1.6,clamp01(tebar)),-0.45,0.4,-0.25);
  hero.userData.torso.rotation.z+=0.1*clamp01(tebar);
  animIkanJatuh(jatuh,t,[0.55,1.55,0.55],[0.05,0.98,0.15],t>0.85&&t<1.95);
  animPercikan(splash,t>0.9&&t<2.0?cyc(t,0.5):0);
  ikanBerenang(ikan,kolam,t,9,0.5,0x3c4650);
  ikan.children.forEach((f,i)=>f.visible=i<(t<0.85?0:t<1.5?5:9));
  // air coklat berbusa, gelembung bioflok naik
  const coklat=seg(t,1.55,2.75);
  kolam.userData.waterMat.color.setHex(0x3f7d5a).lerp(new THREE.Color(0x7a5a30),coklat);
  kolam.userData.foam.visible=coklat>0.2;
  kolam.userData.foam.scale.setScalar(Math.max(0.05,segBack(t,1.9,2.9)));
  animKolam(kolam,t,0.96,0.4+coklat*0.9);
  // subuh: matahari naik
  const subuh=seg(t,3.1,4.4);
  sunBall.position.y=lerp(3.2,6.6,subuh);sunBall.position.x=lerp(-6.5,-4.2,subuh);
  hero.userData.setExpr(t>3.1?'big':'smile');
  // tabur pakan 3 lemparan dengan anticipation, butir pakan melengkung, ikan menyambar
  const taburK=seg(t,4.35,4.7)*(1-seg(t,5.75,6.05));
  const lempar=cyc(Math.max(0,t-4.4),0.48);
  const ayun=lempar<0.45?-Math.sin(lempar/0.45*Math.PI*0.5):Math.sin((lempar-0.45)/0.55*Math.PI);
  if(t>=4.35)setArm(hero,1,lerp(0.34,1.55+ayun*0.75,taburK),-0.7+ayun*0.3,-0.3,-0.2);
  if(t>=4.35)setArm(hero,-1,lerp(-0.34,-1.05,taburK),-0.85,0.6,-0.3);
  hero.userData.torso.rotation.y+=ayun*0.16*taburK;
  hero.position.y+=Math.max(0,ayun)*0.05*taburK;
  animButirPakan(pakan,t,4.62,[2.15,1.95,1.15],[0.15,1.0,0.1]);
  if(t>5.1&&t<5.6)animButirPakan(pakan,t,5.1,[2.15,1.95,1.15],[-0.35,1.0,-0.25]);
  // catat di buku kecil: lihat kolam, lihat buku, pensil coret-coret
  const catat=segBack(t,6.05,6.55);
  buku.visible=t>6.0;bukuCover.visible=t>6.0;pensil.visible=t>6.0;
  buku.scale.setScalar(Math.max(0.05,catat));bukuCover.scale.setScalar(Math.max(0.05,catat));
  if(t>=6.05)setArm(hero,-1,lerp(-0.34,-1.1,clamp01(catat)),-0.9,0.7,-0.3);
  if(t>=6.05)setArm(hero,1,lerp(0.34,0.95,clamp01(catat)),-0.95,-0.8,-0.35);
  pensil.position.x=1.88+Math.sin(t*11)*0.075*clamp01(catat);
  pensil.position.y=1.6+Math.cos(t*11)*0.03*clamp01(catat);
  const lihatBuku=0.5+0.5*Math.sin(t*1.9);
  hero.userData.headG.rotation.x=lerp(0.05,0.42,lihatBuku)*clamp01(catat);
  hero.userData.headG.rotation.y=lerp(-0.3,0.05,lihatBuku)*clamp01(catat);
  hero.userData.headG.rotation.x+=Math.sin(t*5.5)*0.045*clamp01(catat);};
 s.card=t=>t>2.0&&t<3.35?'<div class="big">AIR COKLAT BERBUSA</div><div class="sub">bioflok mulai bekerja</div>':null;}

// S5 KRISIS malam: hujan meluap, pompa mati, ikan megap, tetangga, begadang menimba
{const s=newShot('#1d2c44','#4a607e',0x3a4c63),g=s.g;const cl=lingkungan(g,-4.6,{birds:false});
 const kolam=kolamTerpal(1.95,1.15);kolam.position.set(-0.6,0,-0.5);g.add(kolam);
 kolam.userData.foam.visible=true;kolam.userData.waterMat.color.setHex(0x5e4a28);
 const ikan=new THREE.Group();ikan.position.copy(kolam.position);g.add(ikan);ikanBerenang(ikan,kolam,0,9,0.55,0x3c4650);
 const hero=character(heroOpts);hero.position.set(1.85,0,1.45);hero.rotation.y=-0.75;g.add(hero);hero.userData.setExpr('sad');
 const pump=box(0.55,0.42,0.55,0x333f4a,0.8,0.25,0.8);g.add(pump);
 const lamp=sph(0.15,0xffdf7a,2.75,2.55,0.55);
 lamp.material=new THREE.MeshStandardMaterial({color:0xffdf7a,emissive:0xffc94d,emissiveIntensity:1.6});g.add(lamp);
 g.add(cyl(0.04,0.04,2.55,0x6b4a2a,2.75,1.27,0.55,8));
 const ibu=ibuPink();ibu.position.set(-4.5,0,1.75);ibu.rotation.y=0.85;g.add(ibu);ibu.userData.setExpr('sad');
 fence(g,-4.4,-2.1,0.75);
 const bau=steam(g,-1.5,1.25,0.15,7,0.8,0xb8d88a);
 const ember=bucket(0x2e7fc2);ember.position.set(1.45,1.25,1.2);g.add(ember);
 const luapStreams=[];
 [-1.5,-0.6,0.3].forEach(x=>{const st=cyl(0.028,0.045,1.0,0x9fdcf7,x,0.6,1.47,8);
  st.material=new THREE.MeshBasicMaterial({color:0x9fdcf7,transparent:true,opacity:0.5});
  st.visible=false;g.add(st);luapStreams.push(st);});
 const rn=rain(g,210);const rings=splashRings(g,20,10,1.3);
 const splash=percikan(24);splash.position.set(-0.6,1.25,-0.5);g.add(splash);
 const buangSplash=percikan(18);buangSplash.position.set(2.5,0.5,1.9);g.add(buangSplash);
 s.anim=t=>{driftClouds(cl,t*1.8);animRain(rn,t);animSplashRings(rings,t);animSteam(bau,t);
  // air meluap keluar rim
  const luap=seg(t,0.55,1.7);
  animKolam(kolam,t,lerp(0.98,1.14,luap),0.25);
  luapStreams.forEach((st,i)=>{st.visible=luap>0.25;
   st.scale.y=(0.5+luap*0.6)*(0.85+Math.sin(t*13+i*2)*0.15);
   st.position.y=1.12-st.scale.y*0.5;});
  animPercikan(splash,cyc(t,0.45));
  // pompa mati: lampu berkedip lalu padam, Dimas terlonjak kaget
  const kedip=t>1.75&&t<2.05?(Math.sin(t*46)>0?1:0.08):1;
  const mati=seg(t,2.0,2.25);
  lamp.material.emissiveIntensity=1.6*kedip*(1-mati)+0.02;
  pump.rotation.z=Math.sin(t*20)*0.035*(1-mati);
  pump.position.y=0.25+Math.abs(Math.sin(t*20))*0.02*(1-mati);
  hero.position.y+=pulse(t,2.02,2.5)*0.3;
  const kaget=segBack(t,2.02,2.4)*(1-seg(t,3.1,3.7));
  setArm(hero,1,lerp(0.34,2.6,kaget),-0.4,-0.5,-0.2);
  setArm(hero,-1,lerp(-0.34,-2.6,kaget),-0.4,0.5,-0.2);
  hero.userData.setExpr(t<2.02?'sad':t<3.6?'kaget':'capek');
  // ikan megap-megap di permukaan, mulut membuka besar
  ikanBerenang(ikan,kolam,t*0.55,9,0.55,0x3c4650);
  ikan.children.forEach(f=>{f.position.y+=0.16+Math.abs(Math.sin(t*5.5+f.userData.ph))*0.09;
   f.rotation.z+=0.55;
   if(f.userData.mouth){const ms=1.5+Math.sin(t*7+f.userData.ph)*0.55;f.userData.mouth.scale.set(ms,ms,ms);}});
  // tetangga datang mengetuk pagar, tutup hidung karena bau
  const datang=seg(t,4.15,4.85);
  ibu.position.x=lerp(-4.5,-2.62,datang);
  poseWalk(ibu,t,6.0,seg(t,4.15,4.4)*(1-seg(t,4.65,4.95)));
  ibu.rotation.y=lerp(0.85,0.55,datang);
  const ketuk=seg(t,4.9,5.25)*(1-seg(t,6.15,6.55));
  setArm(ibu,1,lerp(0.34,1.5,ketuk),-0.95+Math.sin(t*13)*0.42*ketuk,-0.3,-0.2);
  setArm(ibu,-1,lerp(-0.34,-1.55,ketuk),-1.15,0.95,-0.15);
  ibu.userData.headG.rotation.z=0.18*ketuk+Math.sin(t*6.5)*0.05*ketuk;
  ibu.position.y+=Math.abs(Math.sin(t*13))*0.025*ketuk;
  hero.userData.headG.rotation.y=lerp(0,-0.75,seg(t,4.9,5.4))*(1-seg(t,6.2,6.7));
  // begadang menimba: siklus celup-angkat-buang, badan ikut berayun
  const begadang=seg(t,6.35,6.8);
  hero.position.x=lerp(1.85,1.3,begadang);
  const siklus=cyc(Math.max(0,t-6.45),0.95);
  const ayun=Math.sin(siklus*Math.PI*2);
  ember.position.set(1.45+ayun*0.55*begadang,1.25+Math.cos(siklus*Math.PI*2)*0.34*begadang,1.2+ayun*0.2*begadang);
  ember.rotation.z=ayun*0.95*begadang;
  animPercikan(buangSplash,begadang>0.5&&siklus>0.72&&siklus<0.97?(siklus-0.72)/0.25:0);
  if(t>=6.35)setArm(hero,1,lerp(0.34,1.7,begadang),-0.7+ayun*0.35*begadang,-0.35,-0.25);
  if(t>=6.35)setArm(hero,-1,lerp(-0.34,-1.4,begadang),-0.7-ayun*0.3*begadang,0.45,-0.25);
  hero.userData.torso.rotation.x+=0.24*begadang+ayun*0.11*begadang;
  hero.userData.torso.rotation.y+=ayun*0.14*begadang;
  hero.userData.headG.rotation.x+=0.18*begadang;
  hero.position.y+=Math.abs(Math.sin(siklus*Math.PI*2))*0.045*begadang;};
 s.card=t=>t>2.05&&t<3.35?'<div class="big red">POMPA MATI!</div><div class="sub">kolam meluap tengah malam</div>':null;}

// S6 belajar senior: kurangi pakan, cek air, buang endapan, ikan lincah membesar
{const s=newShot('#3f9be0','#d8f0fc',0xcfe8f7),g=s.g;const cl=lingkungan(g,-4.6);
 const kolam=kolamTerpal(1.9,1.1);kolam.position.set(-0.85,0,-0.6);g.add(kolam);
 kolam.userData.foam.visible=true;kolam.userData.waterMat.color.setHex(0x7a5a30);
 const ikan=new THREE.Group();ikan.position.copy(kolam.position);g.add(ikan);ikanBerenang(ikan,kolam,0,9,0.55,0x3c4650);
 const hero=character(heroOpts);hero.position.set(1.5,0,1.45);hero.rotation.y=-0.5;g.add(hero);hero.userData.setExpr('smile');
 const sen=senior();sen.position.set(2.35,0,0.4);sen.rotation.y=-0.8;g.add(sen);sen.userData.setExpr('smile');
 const ember=emberPakan();ember.position.set(2.2,0.36,2.15);g.add(ember);
 const strip=box(0.15,0.95,0.03,0xfdf6e0,0.85,1.3,1.0);strip.visible=false;g.add(strip);
 const stripCol=box(0.16,0.3,0.035,0x53a05a,0.85,1.08,1.01);stripCol.visible=false;g.add(stripCol);
 const serok=jaringPanen();serok.position.set(0.85,1.3,0.6);serok.rotation.z=0.7;serok.visible=false;g.add(serok);
 const endapan=sph(0.3,0x4a3826,0,-0.35,0,1.2,0.55,1.2);endapan.visible=false;serok.add(endapan);
 s.anim=t=>{driftClouds(cl,t);
  animKolam(kolam,t,0.96,0.8);
  // senior menjelaskan sambil menunjuk kolam, Dimas mengangguk-angguk
  const belajar=seg(t,0.25,0.8)*(1-seg(t,1.95,2.35));
  if(belajar>0.02)gesturNgomong(sen,t,belajar);
  setArm(sen,-1,lerp(-0.34,-1.5,belajar),-0.6,0.3,-0.25);
  sen.userData.headG.rotation.y=lerp(0,-0.35,belajar);
  hero.userData.headG.rotation.y=lerp(0,0.6,belajar);
  hero.userData.headG.rotation.x+=Math.abs(Math.sin(t*4.2))*0.13*belajar;
  // kurangi pakan: senior angkat tangan "stop", ember mengecil
  const kurangi=seg(t,2.05,2.85);
  setArm(sen,1,lerp(0.34,2.45,kurangi*(1-seg(t,3.0,3.4))),-0.35,-0.15,-0.1);
  ember.scale.setScalar(1-0.28*segBack(t,2.2,2.95));
  setArm(hero,1,lerp(0.34,1.2,kurangi),-0.85,-0.5,-0.25);
  hero.userData.headG.rotation.x+=0.2*kurangi;
  // cek air: strip dicelup dua kali, diangkat, warna berubah hijau
  const cek=seg(t,3.15,3.55);
  strip.visible=t>3.1;stripCol.visible=t>3.85;
  const celup=Math.abs(Math.sin(Math.max(0,t-3.2)*3.4))*seg(t,3.2,3.5)*(1-seg(t,4.15,4.45));
  strip.position.y=lerp(1.62,1.18,cek)-celup*0.22;
  stripCol.position.y=strip.position.y-0.22;
  stripCol.scale.y=0.4+0.6*seg(t,3.85,4.3);
  if(t>=3.15)setArm(hero,1,lerp(1.2,1.8,cek),-0.55-celup*0.25,-0.2,-0.2);
  hero.userData.headG.rotation.x+=0.24*cek;
  hero.userData.setExpr(t>4.15?'big':'smile');
  // buang endapan: serok menyendok, endapan coklat terangkat, air menjernih
  const buang=seg(t,4.45,5.45);
  serok.visible=t>4.4;
  const sendok=Math.sin(clamp01(buang)*Math.PI);
  serok.rotation.z=lerp(0.75,-0.8,buang);
  serok.position.y=1.3+sendok*0.42;serok.position.x=lerp(0.85,0.45,buang);
  endapan.visible=buang>0.35&&buang<0.97;
  if(t>=4.45)setArm(hero,1,lerp(1.8,1.45,buang),-0.6-sendok*0.3,-0.3,-0.2);
  if(t>=4.45)setArm(hero,-1,lerp(-0.34,-1.25,buang),-0.7,0.4,-0.25);
  hero.userData.torso.rotation.x+=0.2*sendok;
  kolam.userData.waterMat.color.setHex(0x7a5a30).lerp(new THREE.Color(0x4a7d4a),buang);
  kolam.userData.foam.scale.setScalar(1-0.35*buang);
  // ikan lincah membesar, lompat, Dimas+senior merayakan
  const lincah=seg(t,5.5,7.5);
  ikanBerenang(ikan,kolam,t*(0.75+lincah*1.0),9,0.55,0x3c4650);
  ikan.children.forEach(f=>f.scale.setScalar((0.72+0.5*segBack(t,5.6,7.3))));
  const rayakan=seg(t,6.15,6.6);
  hero.position.y+=pulse(t,6.2,6.85)*0.24+pulse(t,7.0,7.6)*0.18;
  if(t>=6.15)setArm(hero,1,lerp(1.45,2.65,rayakan),-0.4,-0.4,-0.2);
  if(t>=6.15)setArm(hero,-1,lerp(-1.25,-2.65,rayakan),-0.4,0.4,-0.2);
  hero.userData.setExpr(lincah>0.35?'big':'smile');
  const tepuk=seg(t,6.3,6.7);
  setArm(sen,1,lerp(0.34,1.35,tepuk),-0.95+Math.sin(t*11)*0.22*tepuk,-0.65,-0.3);
  setArm(sen,-1,lerp(-0.34,-1.35,tepuk),-0.95-Math.sin(t*11)*0.22*tepuk,0.65,-0.3);
  sen.userData.setExpr('big');sen.position.y+=Math.abs(Math.sin(t*5.5))*0.05*tepuk;};
 s.card=t=>t>5.75&&t<7.35?'<div class="big">IKAN LINCAH LAGI</div><div class="sub">air sehat, ikan membesar</div>':null;}

// S7 panen subuh: jaring penuh, antar, timbang, dibayar tunai Rp6 juta
{const s=newShot('#f09a52','#ffe8c8',0xf7dfc2),g=s.g;const cl=lingkungan(g,-4.8);
 const kolam=kolamTerpal(1.75,1.05);kolam.position.set(-2.2,0,-0.85);g.add(kolam);
 kolam.userData.foam.visible=true;kolam.userData.waterMat.color.setHex(0x4a7d4a);
 const ikan=new THREE.Group();ikan.position.copy(kolam.position);g.add(ikan);ikanBerenang(ikan,kolam,0,7,0.6,0x3c4650);
 const hero=character(heroOpts);hero.position.set(-0.85,0,0.95);hero.rotation.y=-0.7;g.add(hero);hero.userData.setExpr('big');
 const jaring=jaringPanen();jaring.position.set(-1.6,0.8,0.1);g.add(jaring);
 const ikanJ=new THREE.Group();jaring.add(ikanJ);
 for(let i=0;i<7;i++){const f=lele(0.62);f.position.set((rnd()-0.5)*0.7,-0.32-rnd()*0.28,(rnd()-0.5)*0.7);
  f.userData={ph:rnd()*7,baseY:f.position.y,baseRz:(rnd()-0.5)*1.2};ikanJ.add(f);}
 const tetes=percikan(20);tetes.position.set(-1.6,0.9,0.1);g.add(tetes);
 const ger=gerobakAngkut();ger.position.set(2.35,0,3.15);ger.rotation.y=2.85;g.add(ger);
 const sacks=[karungIkan(),karungIkan()];
 sacks.forEach((k,i)=>{k.position.set(-0.32+i*0.64,0.78,0);k.scale.setScalar(0.92);ger.add(k);});
 const lap=warungPecel();lap.position.set(3.45,0,-2.65);lap.scale.setScalar(0.95);g.add(lap);
 const uap=steam(g,2.26,2.05,-2.37,9,0.85);
 const owner=ibuPink();owner.position.set(2.8,0,-0.7);owner.rotation.y=-0.55;g.add(owner);owner.userData.setExpr('big');
 const timb=timbangan();timb.position.set(1.8,0,0.3);g.add(timb);
 const kipas=uangKipas();kipas.visible=false;g.add(kipas);
 const bills=[moneyBill(),moneyBill(),moneyBill()];bills.forEach(b=>{b.visible=false;g.add(b);});
 s.anim=t=>{driftClouds(cl,t);animSteam(uap,t);
  animKolam(kolam,t,0.91,0.7);
  ikanBerenang(ikan,kolam,t,7,0.6,0x3c4650);
  lap.userData.lampMat.emissiveIntensity=0.8+Math.sin(t*19)*0.07;
  // angkat jaring: anticipation jongkok, tarik dengan tenaga, ikan menggeliat, air menetes
  const jongkok=seg(t,0.15,0.55)*(1-seg(t,0.6,1.0));
  hero.position.y-=jongkok*0.26;
  hero.userData.torso.rotation.x+=0.42*jongkok;
  const panen=segAnt(t,0.55,2.15);
  jaring.position.y=lerp(0.8,1.72,clamp01(panen));
  jaring.rotation.z=Math.sin(t*5.5)*0.1*clamp01(panen);
  jaring.rotation.x=Math.cos(t*4.6)*0.06*clamp01(panen);
  ikanJ.children.forEach((f,i)=>{
   f.rotation.z=f.userData.baseRz+Math.sin(t*12+f.userData.ph)*0.5;
   f.rotation.y=Math.sin(t*9+f.userData.ph)*0.7;
   f.position.y=f.userData.baseY+Math.abs(Math.sin(t*10+f.userData.ph))*0.09;});
  tetes.position.y=jaring.position.y-0.75;
  animPercikan(tetes,panen>0.25&&t<3.0?cyc(t,0.6):0);
  setArm(hero,1,lerp(0.34,2.15,clamp01(panen)),-0.55,-0.4,-0.25);
  setArm(hero,-1,lerp(-0.34,-1.85,clamp01(panen)),-0.55,0.45,-0.25);
  hero.userData.torso.rotation.x+=-0.16*clamp01(panen)+Math.sin(t*11)*0.02*clamp01(panen);
  hero.userData.legL.rotation.x=-0.35*clamp01(panen);hero.userData.legR.rotation.x=0.3*clamp01(panen);
  // antar gerobak ke warung, pemilik melambai
  const antar=seg(t,2.85,4.45);
  ger.position.x=lerp(2.35,2.05,antar);ger.position.z=lerp(3.15,2.35,antar);
  ger.position.y=Math.abs(Math.sin(t*9.5))*0.04*antar*(1-antar)*4;
  ger.rotation.z=Math.sin(t*9.5-0.8)*0.02*antar*(1-antar)*4;
  ger.userData.wheels.forEach(w=>w.rotation.z=(2.35-ger.position.x)/0.5);
  hero.position.x=lerp(-0.85,0.55,seg(t,2.6,3.0))+antar*0.85;
  hero.position.z=lerp(0.95,2.35,seg(t,2.6,3.05));
  hero.rotation.y=lerp(-0.7,1.35,seg(t,2.6,3.05));
  poseWalk(hero,t,5.8,seg(t,2.6,2.85)*(1-seg(t,4.3,4.6)));
  const dorong=seg(t,2.95,3.3)*(1-seg(t,4.35,4.65));
  hero.userData.torso.rotation.x+=0.3*dorong;
  if(t>=2.95)setArm(hero,-1,lerp(-0.34,-0.95,dorong),lerp(0,-0.85,dorong),0.25,-0.2);
  if(t>=2.95)setArm(hero,1,lerp(0.34,0.95,dorong),lerp(0,-0.85,dorong),-0.25,-0.2);
  const lambai=seg(t,3.1,3.5)*(1-seg(t,4.5,4.9));
  setArm(owner,1,lerp(0.34,2.6,lambai),-0.3,lerp(-0.3,-0.9,lambai)+Math.sin(t*9)*0.35*lambai,-0.15);
  owner.position.y+=Math.abs(Math.sin(t*4.5))*0.045*lambai;
  // timbang: karung diangkat ke timbangan, jarum overshoot bergetar, timbangan memantul
  const timbang=segAnt(t,4.75,5.65);
  if(t>4.7&&sacks[0].parent===ger){g.attach(sacks[0]);}
  if(t>4.7){
   sacks[0].position.set(lerp(1.72,1.8,clamp01(timbang)),
    lerp(0.78,1.62,Math.sin(clamp01(timbang)*Math.PI*0.62)),lerp(2.35,0.82,clamp01(timbang)));
   sacks[0].rotation.z=Math.sin(t*7)*0.08*clamp01(timbang);
  }
  const jarum=seg(t,5.15,5.85);
  timb.userData.needle.rotation.z=lerp(1.9,-1.55,easeOut(jarum))
   +Math.sin(Math.max(0,t-5.15)*13)*0.22*Math.exp(-Math.max(0,t-5.15)*2.2)*jarum;
  timb.position.y=Math.abs(Math.sin(Math.max(0,t-5.5)*14))*0.03*Math.exp(-Math.max(0,t-5.5)*2.5);
  if(t>=4.6){hero.position.x=lerp(1.4,2.35,seg(t,4.6,5.1));hero.position.z=lerp(2.35,1.3,seg(t,4.6,5.1));}
  hero.rotation.y=lerp(1.35,-0.35,seg(t,4.6,5.15));
  poseWalk(hero,t,5.6,seg(t,4.6,4.85)*(1-seg(t,5.0,5.3)));
  hero.userData.headG.rotation.x+=0.28*seg(t,5.15,5.6);
  owner.userData.headG.rotation.x+=0.24*seg(t,5.15,5.6);
  // dibayar tunai: kipas uang, lembaran melayang, Dimas menghitung lalu lompat
  const bayar=seg(t,5.95,6.75);
  kipas.visible=t>5.9&&t<6.55;
  kipas.position.set(2.45,1.75,-0.15);kipas.rotation.z=Math.sin(t*6)*0.12;
  setArm(owner,-1,lerp(-0.34,-1.5,seg(t,5.9,6.25)),-0.8,0.25,-0.2);
  bills.forEach((b,i)=>{const k=seg(t,6.15+i*0.16,6.85+i*0.16);
   b.visible=k>0.02&&k<0.98;
   b.position.set(lerp(2.45,2.35,k),1.75+Math.sin(k*Math.PI)*0.36,lerp(-0.15,0.95,k));
   b.rotation.set(0.4,t*4+i,0.2);});
  if(t>=6.1)setArm(hero,1,lerp(0.34,1.5,seg(t,6.1,6.5)),-0.8,-0.3,-0.2);
  const hitung=seg(t,6.8,7.15);
  hero.userData.headG.rotation.x+=0.34*hitung*(1-seg(t,7.45,7.75));
  if(t>=6.8)setArm(hero,-1,lerp(-0.34,-1.15,hitung),-0.9,0.7,-0.3);
  hero.position.y+=pulse(t,7.45,7.95)*0.26;
  const rayakan=seg(t,7.45,7.75);
  if(t>=7.45)setArm(hero,1,lerp(1.5,2.7,rayakan),-0.4,-0.4,-0.2);
  const tepuk=seg(t,6.9,7.3);
  setArm(owner,1,lerp(0.34,1.35,tepuk),-0.95+Math.sin(t*11)*0.22*tepuk,-0.65,-0.3);
  setArm(owner,-1,lerp(-1.5,-1.35,tepuk),-0.95-Math.sin(t*11)*0.22*tepuk,0.65,-0.3);};
 s.card=t=>t>5.0&&t<6.85?'<div class="big">300 KG = Rp6 JUTA</div><div class="sub">dibayar tunai di warung</div>':null;}

// S8 langganan tetap, kolam kedua, papan LELE DIMAS, ibu teh hangat
{const s=newShot('#e87a4a','#ffd9b0',0xf7d9b8),g=s.g;const cl=lingkungan(g,-4.8);
 const k1=kolamTerpal(1.65,1.0);k1.position.set(-2.3,0,-0.75);g.add(k1);
 k1.userData.foam.visible=true;k1.userData.waterMat.color.setHex(0x4a7d4a);
 const k2=kolamTerpal(1.65,1.0);k2.position.set(1.0,0,-0.9);g.add(k2);
 k2.userData.foam.visible=true;k2.userData.waterMat.color.setHex(0x4a7d4a);
 const ikan=new THREE.Group();ikan.position.copy(k1.position);g.add(ikan);
 const ikan2=new THREE.Group();ikan2.position.copy(k2.position);g.add(ikan2);ikanBerenang(ikan,k1,0,8,0.62,0x3c4650);ikanBerenang(ikan2,k2,0,7,0.55,0x3c4650);
 const hero=character(heroOpts);hero.position.set(0.45,0,1.55);hero.rotation.y=-0.5;g.add(hero);hero.userData.setExpr('big');
 const owner=ibuPink();owner.position.set(-3.6,0,1.7);owner.rotation.y=1.25;g.add(owner);owner.userData.setExpr('big');
 const ibu=ibuPink();ibu.position.set(4.4,0,0.5);ibu.rotation.y=-1.2;g.add(ibu);ibu.userData.setExpr('big');
 const papan=sign('LELE DIMAS',0.95,2.6,0.8,2.65,'#1e4d3a','#ffffff');papan.visible=false;g.add(papan);
 g.add(cyl(0.045,0.045,2.3,0x6b4a2a,-0.2,1.15,0.75,8));
 g.add(cyl(0.045,0.045,2.3,0x6b4a2a,2.1,1.15,0.75,8));
 const teh=cup(3.6,1.5,0.85);teh.visible=false;g.add(teh);
 const uapTeh=steam(g,3.6,1.95,0.85,6,0.55);
 s.anim=t=>{driftClouds(cl,t);
  animKolam(k1,t,0.86,0.8);animKolam(k2,t,0.86,0.8);
  ikanBerenang(ikan,k1,t,8,0.62,0x3c4650);
  ikanBerenang(ikan2,k2,t*0.9,7,0.55,0x3c4650);
  ikan2.children.forEach(f=>f.visible=t>3.4);
  // pemilik datang, jabat tangan langganan tetap, angguk + jempol
  const datang=seg(t,0.2,1.15);
  owner.position.x=lerp(-3.6,-0.85,datang);owner.position.z=lerp(1.7,1.55,datang);
  owner.rotation.y=lerp(1.25,0.75,seg(t,1.0,1.4));
  poseWalk(owner,t,6.2,seg(t,0.2,0.45)*(1-seg(t,0.95,1.25)));
  const jabat=seg(t,1.2,1.55)*(1-seg(t,2.15,2.5));
  const pompaJabat=Math.sin(t*10)*0.16*jabat;
  setArm(owner,1,lerp(0.34,1.35,jabat),-0.85+pompaJabat,-0.25,-0.2);
  setArm(hero,-1,lerp(-0.34,-1.35,jabat),-0.85-pompaJabat,0.25,-0.2);
  owner.userData.headG.rotation.x+=Math.abs(Math.sin(t*5))*0.1*jabat;
  hero.userData.headG.rotation.x+=Math.abs(Math.sin(t*5-0.5))*0.1*jabat;
  const jempol=seg(t,2.2,2.55)*(1-seg(t,3.0,3.4));
  if(t>=2.2)setArm(owner,1,lerp(0.34,2.15,jempol),-0.35,-0.55,-0.1);
  owner.position.y+=Math.abs(Math.sin(t*5))*0.04*jempol;
  // bangun kolam kedua: mengembang overshoot, tangan mengencangkan
  const bangun=segBack(t,2.35,3.85);
  k2.scale.set(0.35+0.65*bangun,Math.max(0.06,bangun),0.35+0.65*bangun);
  k2.rotation.y=(1-clamp01(bangun))*1.1;
  hero.position.x=lerp(0.45,2.35,seg(t,2.3,2.9));
  hero.position.z=lerp(1.55,1.15,seg(t,2.3,2.9));
  hero.rotation.y=lerp(-0.5,-0.85,seg(t,2.3,2.9));
  poseWalk(hero,t,6.0,seg(t,2.3,2.55)*(1-seg(t,2.75,3.05)));
  const kencang=seg(t,2.95,3.3)*(1-seg(t,3.95,4.3));
  const palu=Math.sin(t*8.5)*kencang;
  if(t>=2.95)setArm(hero,1,1.4+palu*0.4,-0.85+palu*0.3,-0.3,-0.25);
  if(t>=2.95)setArm(hero,-1,-1.4-palu*0.4,-0.85-palu*0.3,0.3,-0.25);
  hero.userData.torso.rotation.x+=0.2*kencang;
  posePinggang(owner,seg(t,2.6,3.1));
  if(t>=2.55){owner.position.x=lerp(-0.85,-1.75,seg(t,2.55,3.15));owner.position.z=lerp(1.55,1.95,seg(t,2.55,3.15));}
  // papan nama pop + ayun, Dimas lompat merayakan
  const nama=segBack(t,4.25,4.8);
  papan.visible=t>4.2;papan.scale.setScalar(Math.max(0.01,nama));
  papan.rotation.z=Math.sin((t-4.25)*6.5)*0.06*Math.exp(-Math.max(0,t-4.25)*1.4);
  if(t>=4.15){hero.position.x=lerp(2.35,-1.2,seg(t,4.15,4.75));hero.position.z=lerp(1.15,1.7,seg(t,4.15,4.75));}
  hero.position.y+=pulse(t,4.75,5.35)*0.3;
  const rayakan=seg(t,4.7,5.05);
  if(t>=4.7)setArm(hero,1,lerp(1.4,2.7,rayakan),-0.4,-0.4,-0.2);
  if(t>=4.7)setArm(hero,-1,lerp(-1.4,-2.7,rayakan),-0.4,0.4,-0.2);
  hero.rotation.y=lerp(-0.85,-0.25,seg(t,4.6,5.1));
  // ibu membawa teh hangat, uap mengepul, Dimas menoleh + membungkuk terima kasih
  const tehK=seg(t,5.45,6.55);
  ibu.position.x=lerp(4.4,2.8,tehK);ibu.position.z=lerp(0.5,1.05,tehK);
  ibu.rotation.y=lerp(-1.2,-0.75,tehK);
  poseWalk(ibu,t,5.4,seg(t,5.45,5.7)*(1-seg(t,6.35,6.65)));
  teh.visible=t>5.4;
  teh.position.set(lerp(3.85,2.42,tehK),1.5+Math.sin(t*4.5)*0.03,lerp(0.65,1.25,tehK));
  uapTeh.position.set(teh.position.x,teh.position.y+0.5,teh.position.z);
  animSteam(uapTeh,t);
  setArm(ibu,-1,lerp(-0.34,-1.4,tehK),-0.9,0.4,-0.25);
  setArm(ibu,1,lerp(0.34,0.85,tehK),-0.7,-0.5,-0.25);
  const terima=seg(t,6.5,6.9);
  hero.userData.headG.rotation.y=lerp(0,0.6,tehK);
  hero.userData.torso.rotation.x+=0.3*pulse(t,6.55,7.2);
  if(t>=6.5)setArm(hero,1,lerp(2.7,1.45,terima),-0.75,-0.35,-0.2);
  if(t>=6.5)setArm(hero,-1,lerp(-2.7,-0.85,terima),-0.6,0.5,-0.25);
  posePinggang(owner,1);
  owner.userData.headG.rotation.z=Math.sin(t*2)*0.05;};
 s.card=t=>t>4.35&&t<5.7?'<div class="big">LANGGANAN TETAP</div><div class="sub">kolam kedua + papan nama</div>':null;}


const WORDS=[[0.0, "Hujan"], [0.51, "deras,"], [1.38, "Dimas"], [1.69, "berteduh"], [2.14, "di"], [2.25, "warung"], [2.49, "pecel"], [2.85, "lele."], [3.45, "Antrean"], [4.05, "panjang,"], [4.76, "tapi"], [5.13, "pemiliknya"], [5.74, "mengeluh"], [6.37, "pasokan"], [6.69, "ikan"], [7.04, "sering"], [7.87, "kosong."], [8.17, "Di"], [8.82, "rumah,"], [9.18, "halaman"], [9.62, "belakang"], [10.0, "cuma"], [10.85, "sepetak."], [11.21, "Dimas"], [11.7, "mengukur"], [12.32, "tanah,"], [12.66, "lalu"], [13.07, "mengangkut"], [13.42, "terpal"], [13.65, "dan"], [13.97, "rangka"], [14.28, "besi"], [14.68, "dengan"], [15.42, "gerobak."], [15.71, "Ia"], [16.07, "merakit"], [16.44, "kolam"], [17.03, "bulat,"], [17.45, "mengisi"], [18.08, "air,"], [18.6, "memasang"], [19.26, "pompa."], [19.69, "Besoknya"], [19.87, "di"], [20.24, "pasar"], [20.85, "bibit,"], [21.17, "seribu"], [21.41, "anak"], [21.88, "lele"], [22.33, "dipilih"], [22.54, "dan"], [23.03, "dibawa"], [23.66, "pulang."], [23.97, "Bibit"], [24.3, "ditebar,"], [24.77, "air"], [25.1, "perlahan"], [25.57, "coklat"], [26.18, "berbusa."], [26.86, "Setiap"], [27.23, "subuh"], [27.6, "Dimas"], [28.01, "menabur"], [28.41, "pakan,"], [29.04, "mencatat"], [29.63, "nafsu"], [29.91, "makan"], [30.27, "ikan"], [30.65, "di"], [31.24, "buku"], [31.84, "kecil."], [32.23, "Suatu"], [32.65, "malam"], [33.22, "hujan"], [33.68, "meluap,"], [34.2, "pompa"], [34.69, "mati,"], [35.01, "ikan"], [35.54, "megap-megap."], [36.06, "Tetangga"], [36.44, "mengetuk"], [36.85, "pagar"], [37.16, "karena"], [37.79, "bau,"], [38.35, "Dimas"], [38.78, "begadang"], [39.32, "menyelamatkan"], [40.01, "kolam."], [40.41, "Ia"], [40.74, "belajar"], [40.98, "ke"], [41.3, "peternak"], [41.99, "senior:"], [42.5, "kurangi"], [43.18, "pakan,"], [43.58, "cek"], [44.09, "air,"], [44.5, "buang"], [45.21, "endapan."], [45.78, "Perlahan"], [46.15, "ikan"], [46.49, "kembali"], [46.96, "lincah"], [47.14, "dan"], [47.85, "membesar."], [48.37, "Panen"], [48.98, "subuh,"], [49.36, "jaring"], [49.72, "penuh"], [50.59, "berdesakan."], [51.06, "Tiga"], [51.47, "ratus"], [51.77, "kilo"], [52.0, "diantar"], [52.17, "ke"], [52.43, "warung"], [52.8, "pecel,"], [53.32, "ditimbang,"], [53.96, "dibayar"], [54.53, "tunai"], [54.9, "enam"], [55.19, "juta."], [55.84, "Kini"], [56.12, "warung"], [56.43, "itu"], [56.66, "langganan"], [57.15, "tetap."], [57.81, "Dimas"], [58.27, "membangun"], [58.69, "kolam"], [59.02, "kedua,"], [59.65, "memasang"], [60.1, "papan"], [60.39, "nama,"], [60.96, "ibunya"], [61.37, "tersenyum"], [61.91, "membawa"], [62.26, "teh"], [62.5, "hangat."]];
const LINES=["Hujan deras, Dimas berteduh di warung pecel lele. Antrean panjang, tapi pemiliknya mengeluh pasokan ikan sering kosong.", "Di rumah, halaman belakang cuma sepetak. Dimas mengukur tanah, lalu mengangkut terpal dan rangka besi dengan gerobak.", "Ia merakit kolam bulat, mengisi air, memasang pompa. Besoknya di pasar bibit, seribu anak lele dipilih dan dibawa pulang.", "Bibit ditebar, air perlahan coklat berbusa. Setiap subuh Dimas menabur pakan, mencatat nafsu makan ikan di buku kecil.", "Suatu malam hujan meluap, pompa mati, ikan megap-megap. Tetangga mengetuk pagar karena bau, Dimas begadang menyelamatkan kolam.", "Ia belajar ke peternak senior: kurangi pakan, cek air, buang endapan. Perlahan ikan kembali lincah dan membesar.", "Panen subuh, jaring penuh berdesakan. Tiga ratus kilo diantar ke warung pecel, ditimbang, dibayar tunai enam juta.", "Kini warung itu langganan tetap. Dimas membangun kolam kedua, memasang papan nama, ibunya tersenyum membawa teh hangat."];
const STARTS=[0, 7.84, 15.36, 23.5, 31.66, 40.28, 48.08, 55.92];const DURS=[7.84, 7.52, 8.14, 8.16, 8.62, 7.8, 7.84, 7.32];
window.TOTAL=63.24;window.STARTS=STARTS;window.DURS=DURS;
const cap=document.getElementById('cap'),note=document.getElementById('note'),card=document.getElementById('card');
let lastCard='';
// Kamera v3: sub-cut tiap beat [mulaiLt, px,py,pz, lx,ly,lz, fov]
const CAMS=[
 [[0,3.3,3.2,8.8,0.45,2.1,-1.2,40],[2.3,3.2,3.05,7.9,-0.35,1.95,-1.2,38],[4.3,2.6,3.25,8.8,0.05,2.05,-0.9,39],[6.45,4.0,3.05,8.2,1.95,2.0,1.6,37]],
 [[0,-0.04,7.38,12.88,0.3,0.7,0,46],[2.35,3.7,3.05,8.6,-0.35,1.15,0.9,38],[4.35,4.89,3.42,10.54,1.7,1.45,1.7,41]],
 [[0,2.9,3.6,8.6,0.05,1.25,0,38],[1.75,1.4,2.9,8.0,-0.4,1.05,0,37],[3.95,5.8,3.43,8.88,2.25,1.75,-0.4,39],[5.9,4.7,3.01,7.18,2.45,1.55,0.15,37]],
 [[0,3.04,3.71,8.42,0.65,1.45,0.3,38],[2,1.28,3.47,7.04,-0.6,1,-0.5,36],[3.35,5.14,3.5,9.15,1.15,1.6,0.6,39],[5.95,4.15,3.3,7.3,1.7,1.62,1.35,36]],
 [[0,2.42,2.61,8.4,-0.55,1.3,-0.3,38],[1.95,3.76,3.25,7.88,0.35,1.5,0.2,38],[4.15,0.11,3.24,8.73,-1.85,1.85,0.9,39],[6.3,4.51,3.39,8.24,1.25,1.5,0.7,38]],
 [[0,4.55,3.36,8.48,1.8,1.9,0.8,38],[2,3.83,3.15,7.28,1.15,1.4,0.9,37],[4.4,2.73,3.67,7.93,0.05,1.2,0.1,38],[5.5,3.4,3.45,9.3,0.6,1.45,0,39]],
 [[0,1.15,3.55,9.1,-1.0,1.6,0.1,38],[2.8,4.9,3.54,10.91,1.35,1.5,1.2,41],[4.7,4.1,2.96,6.92,1.85,1.5,0.4,36],[5.9,4.6,3.26,8,2.35,1.8,0.6,38]],
 [[0,2,3.21,8.68,-0.25,1.9,1,38],[2.3,4.3,4.2,11.6,1.05,1.35,0.1,41],[4.2,2.7,3.6,10.2,0.95,2.05,0.4,39],[5.45,0.9,4.1,12.6,0.55,1.75,0,44]],
];
// Cahaya per adegan [sunI,sunHex,hemiI,fillI,exposure]
const LIGHTS=[
 [1.55,0xbdd2e8,0.62,0.3,1.12],
 [3.15,0xffe3b0,1.0,0.55,1.18],
 [3.15,0xffe3b0,1.0,0.55,1.18],
 [2.5,0xffb877,0.8,0.45,1.16],
 [0.42,0x8fb0d8,0.34,0.14,1.05],
 [3.15,0xffe3b0,1.0,0.55,1.18],
 [2.7,0xffc188,0.85,0.5,1.17],
 [2.45,0xffab72,0.78,0.45,1.17],
];
const LAMP_POS=[[-1.5,2.9,-1.6,26],[0,3,2,0],[0,3,2,0],[0,3,2,0],[2.75,2.55,0.55,30],[0,3,2,0],[3.45,2.8,-1.7,18],[0,3,2,4]];
window.renderFrame=function(t){
 let idx=0;for(let i=0;i<8;i++)if(t>=STARTS[i]-2/30)idx=i;
 const lt=Math.max(0,t-STARTS[idx]);
 shots.forEach((s,i)=>s.g.visible=(i===idx));scene.fog.color.setHex(shots[idx].fog);
 resetPoses();if(shots[idx].anim)shots[idx].anim(lt);idleAll(t);swayTrees(t);animBirds(t);
 // cahaya adegan + lampu hangat + petir malam krisis
 const L=LIGHTS[idx];
 sun.intensity=L[0];sun.color.setHex(L[1]);hemi.intensity=L[2];fill.intensity=L[3];
 renderer.toneMappingExposure=L[4];
 const lp=LAMP_POS[idx];lampLight.position.set(lp[0],lp[1],lp[2]);
 let lampI=lp[3]*(0.92+Math.sin(t*21)*0.05+Math.sin(t*7.7)*0.04);
 if(idx===4){const mati=seg(lt,2.0,2.25);
  const kedip=lt>1.75&&lt<2.05?(Math.sin(t*46)>0?1:0.08):1;
  lampI*=kedip*(1-mati)+0.02;}
 lampLight.intensity=lampI;
 bolt.intensity=0;
 if(idx===4){[1.12,4.55,6.95].forEach(bt=>{
   const d=Math.abs(lt-bt);if(d<0.16)bolt.intensity=Math.max(bolt.intensity,(1-d/0.16)*3.4);});
  fill.intensity=L[3]+bolt.intensity;fill.color.setHex(bolt.intensity>0.1?0xeaf2ff:0xffe6c4);
  sun.intensity=L[0]+bolt.intensity*0.7;}
 // kamera sub-cut: hard cut tiap beat, push-in + handheld hidup, whip kecil di awal cut
 const segs=CAMS[idx];let si=0;
 for(let i=0;i<segs.length;i++)if(lt>=segs[i][0])si=i;
 const c=segs[si];const segStart=c[0];
 const segEnd=si+1<segs.length?segs[si+1][0]:DURS[idx];
 const sk=clamp01((lt-segStart)/Math.max(0.01,segEnd-segStart));
 const push=1-easeOut(sk)*0.085;
 const whip=Math.pow(Math.max(0,1-(lt-segStart)/0.16),2)*0.55*(si%2?1:-1);
 const rough=(idx===0||idx===4)?1.7:1.0;
 const hhX=(Math.sin(t*0.95)*0.055+Math.sin(t*2.4)*0.02)*rough;
 const hhY=(Math.sin(t*1.2+1.3)*0.04+Math.sin(t*3.1)*0.014)*rough;
 const panX=Math.sin(easeIO(sk)*Math.PI)*0.34*(si%2?-1:1);
 camera.position.set(
  c[4]+(c[1]-c[4])*push+panX+hhX-whip,
  c[5]+(c[2]-c[5])*push-easeIO(sk)*0.1+hhY,
  c[6]+(c[3]-c[6])*push);
 camera.lookAt(c[4]+hhX*0.55,c[5]+hhY*0.55,c[6]);
 camera.rotation.z+=Math.sin(t*0.75)*0.005*rough+whip*0.012;
 if(Math.abs(camera.fov-c[7])>0.01){camera.fov=c[7];camera.updateProjectionMatrix();}
 let wi=0;for(let i=0;i<WORDS.length;i++)if(t>=WORDS[i][0])wi=i;
 const chunkStart=Math.floor(wi/2)*2;const capTxt=WORDS.slice(chunkStart,chunkStart+2).map(x=>x[1]).join(' ');
 cap.textContent=capTxt;cap.style.fontSize=(capTxt.length>17?29:36)+'px';
 note.textContent=(idx===6)?'Hitungan simulasi, hasil bisa berbeda':'';
 const cardHtml=shots[idx].card?shots[idx].card(lt):null;
 if(cardHtml){if(cardHtml!==lastCard){card.innerHTML=cardHtml;lastCard=cardHtml;}card.style.display='block';
  const sc=0.72+0.28*easeBack(Math.min(1,lt*3.4));card.style.transform=`translateX(-50%) scale(${sc})`;}
 else{card.style.display='none';lastCard='';}
 renderer.render(scene,camera);
};
window.ready=true;
