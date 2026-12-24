import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const W=960,H=540,DUR=34;
const renderer=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
renderer.setSize(W,H);renderer.setPixelRatio(1);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
renderer.outputColorSpace=THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xa8c8e0,340,900);
scene.add(new THREE.Mesh(new THREE.SphereGeometry(900,24,12),new THREE.ShaderMaterial({
 side:THREE.BackSide,depthWrite:false,
 vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'varying vec3 vP;void main(){float h=normalize(vP).y;vec3 c=mix(vec3(0.84,0.90,0.96),vec3(0.16,0.42,0.80),smoothstep(0.0,0.55,h));gl_FragColor=vec4(c,1.0);}'})));
const camera=new THREE.PerspectiveCamera(50,W/H,0.1,2000);
scene.add(new THREE.HemisphereLight(0xd6ecff,0x6a8f5a,1.05));
const sun=new THREE.DirectionalLight(0xfff0d8,2.9);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:10,far:340});
sun.shadow.bias=-0.0004;scene.add(sun);scene.add(sun.target);

// ---- tekstur dunia (pola sama scene trailer) ----
const TEXMAP=window.KK_TEXMAP,TEXFILES=window.KK_TEXFILES,texImgs={},texCache={};
const preloadTex=Promise.all(Object.entries(TEXFILES).map(([fn,src])=>new Promise(res=>{
 const im=new Image();im.onload=()=>{texImgs[fn]=im;res();};im.onerror=()=>res();im.src=src;})));
function addUV(geo,mesh){
 const pos=geo.attributes.position,nor=geo.attributes.normal;
 const uv=new Float32Array(pos.count*2),v=new THREE.Vector3();
 mesh.updateWorldMatrix(true,false);
 for(let i=0;i<pos.count;i++){
  v.set(pos.getX(i),pos.getY(i),pos.getZ(i)).applyMatrix4(mesh.matrixWorld);
  const ax=Math.abs(nor.getX(i)),ay=Math.abs(nor.getY(i)),az=Math.abs(nor.getZ(i));
  let u,w;
  if(ay>=ax&&ay>=az){u=v.x;w=v.z;}else if(ax>=az){u=v.z;w=v.y;}else{u=v.x;w=v.y;}
  uv[i*2]=u*0.25;uv[i*2+1]=w*0.25;
 }
 geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
}
function applyTextures(root){
 root.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material,t=TEXMAP[m.name];
  o.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,0,0),1.74);
  o.castShadow=m.name!=='awan';o.receiveShadow=true;
  if(m.name==='kaca'){m.transparent=true;m.opacity=0.55;m.roughness=0.08;m.color.set(0x9fc4d8);}
  if(['air','air_kolam','air_sawah'].includes(m.name)){m.transparent=true;m.opacity=0.82;m.roughness=0.08;}
  if(!t||!texImgs[t[0]])return;
  if(!texCache[t[0]]){
   const tex=new THREE.Texture(texImgs[t[0]]);tex.needsUpdate=true;
   tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
   texCache[t[0]]=tex;
  }
  const tex=texCache[t[0]].clone();tex.needsUpdate=true;tex.repeat.set(t[1],t[1]);
  m.map=tex;m.needsUpdate=true;
 });
}
async function muatGLB(b64){
 const bin=atob(b64),gz=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)gz[i]=bin.charCodeAt(i);
 const stream=new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'));
 return await new Response(stream).arrayBuffer();
}

// ---- tokoh: file, rumah (stand Peta Besar v2), tinggi target ----
const FAMS=[
 {members:['Mbah Surip','Azis'],stand:[-142.8,20.5],axis:'z',road:[-136,20.5]},
 {members:['Pak Sugio','Didik','Lukman','Mbak Fitri','Sinta'],stand:[-43.6,106.3],axis:'x',road:[-43.6,102.5]},
 {members:['Pak Jaslan','Mufit','Yulia'],stand:[11.8,109.8],axis:'x',road:[11.8,102.5]},
 {members:['Mbah Saripah','Tuhu','Siti','Pian'],stand:[-142.8,-42],axis:'z',road:[-136,-42]},
 {members:['Mbah Jah','Pak Rusdi','Bagas'],stand:[-118,25.2],axis:'x',road:[-118,30]},
 {members:['Arifin','Dewi'],stand:[-30.8,106.3],axis:'x',road:[-30.8,102.5]},
 {members:['Mbak Warti','Vina','Firdan'],stand:[-137.6,13.2],axis:'z',road:[-133,13.2]},
 {members:['Pak Nonot','Lutfi','Nur'],stand:[-142.8,33],axis:'z',road:[-136,33]},
 {members:['Bayu','Ajeng'],stand:[46.4,106.3],axis:'x',road:[46.4,102.5]},
 {members:['Riyan'],stand:[59.2,106.3],axis:'x',road:[59.2,102.5]},
];
const FILE={'Azis':'01-Azis','Lukman':'02-Lukman','Mufit':'03-Mufit','Riyan':'04-Riyan','Tuhu':'05-Tuhu',
 'Didik':'06-Didik','Bagas':'07-Bagas','Arifin':'08-Arifin','Firdan':'09-Firdan','Lutfi':'10-Lutfi',
 'Pian':'11-Pian','Bayu':'12-Bayu','Pak Nonot':'13-Pak-Nonot','Pak Sugio':'14-Pak-Sugio',
 'Pak Jaslan':'15-Pak-Jaslan','Pak Rusdi':'16-Pak-Rusdi','Mbah Jah':'17-Mbah-Jah',
 'Mbah Saripah':'18-Mbah-Saripah','Mbah Surip':'19-Mbah-Surip','Mbak Warti':'20-Mbak-Warti',
 'Mbak Fitri':'21-Mbak-Fitri','Yulia':'22-Yulia','Nur':'23-Nur','Vina':'24-Vina','Ajeng':'25-Ajeng',
 'Sinta':'26-Sinta','Dewi':'27-Dewi','Siti':'28-Siti'};
const TINGGI={'Pian':1.50,'Mbah Jah':1.55,'Mbah Saripah':1.55,'Mbah Surip':1.60,'Firdan':1.66,
 'Sinta':1.62,'Vina':1.63,'Yulia':1.62,'Nur':1.60,'Mbak Warti':1.60,'Mbak Fitri':1.61,'Ajeng':1.62,
 'Dewi':1.61,'Siti':1.60,'Pak Nonot':1.64,'Pak Sugio':1.66,'Pak Jaslan':1.66};
const LANSIA=new Set(['Pak Nonot','Pak Sugio','Pak Jaslan','Mbah Jah','Mbah Saripah','Mbah Surip']);

// Graf jalan kampung (titik di jalan/tanah terbuka, tepi jalan diberi lajur)
const NODES=[[-136,-46],[-136,-30],[-136,-12],[-136,4],[-136,13.2],[-136,20.5],[-136,33],[-136,44],
 [-124,25],[-118,30],[-133,13.2],
 [-58,102.5],[-43.6,102.5],[-30.8,102.5],[-12,102.5],[11.8,102.5],[30,102.5],[46.4,102.5],[59.2,102.5],[68,102.5]];
const EDGES=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[5,8],[8,9],[4,10],
 [11,12],[12,13],[13,14],[14,15],[15,16],[16,17],[17,18],[18,19]];
const ADJ=NODES.map(()=>[]);EDGES.forEach(([a,b])=>{ADJ[a].push(b);ADJ[b].push(a);});
function nodeTerdekat(x,z){let bi=0,bd=1e9;NODES.forEach((n,i)=>{const d=(n[0]-x)**2+(n[1]-z)**2;if(d<bd){bd=d;bi=i;}});return bi;}

// RNG deterministik
let seed=20261225;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};

// Posisi pemain (kamera jalan) untuk memicu Lambai
function pemainDi(t){
 if(t<4)return new THREE.Vector3(-120,1.7,-30);
 if(t<17){const u=(t-4)/13;return new THREE.Vector3(-132.5,1.7,-34+u*72);}
 if(t<27){const u=(t-17)/10;return new THREE.Vector3(-54+u*118,1.7,99.5);}
 return new THREE.Vector3(30,1.7,99.5);
}

// ---- simulasi agen (pra-hitung 10 Hz) ----
const agents=[];
FAMS.forEach(f=>{
 const n=f.members.length;
 f.members.forEach((name,i)=>{
  const off=(i-(n-1)/2)*1.35;
  const x=f.road[0]+(f.axis==='x'?off:0), z=f.road[1]+(f.axis==='z'?off:0);
  agents.push({name,x,z,node:nodeTerdekat(x,z),target:null,state:'diam',
   timer:1.5+rnd()*4,cool:rnd()*6,heading:rnd()*Math.PI*2,
   speed:LANSIA.has(name)?0.78:1.12,lane:(rnd()-0.5)*1.6,traj:[]});
 });
});
const DT=0.1,STEPS=Math.ceil(DUR/DT)+1;
for(let s=0;s<STEPS;s++){
 const t=s*DT,pemain=pemainDi(t);
 for(const a of agents){
  a.cool-=DT;
  // pemain mendekat -> berhenti, menghadap, Lambai
  const dp=Math.hypot(pemain.x-a.x,pemain.z-a.z);
  if(dp<4.2&&a.state!=='lambai'&&a.cool<=0){a.state='lambai';a.timer=2.4;a.faceX=pemain.x;a.faceZ=pemain.z;}
  // berpapasan dengan tokoh lain
  if(a.state==='jalan'&&a.cool<=0){
   for(const b of agents){
    if(b===a)continue;
    const d=Math.hypot(b.x-a.x,b.z-a.z);
    if(d<2.3&&d>0.01){a.state='lambai';a.timer=2.4;a.faceX=b.x;a.faceZ=b.z;
     if(b.state==='jalan'&&b.cool<=0){b.state='lambai';b.timer=2.4;b.faceX=a.x;b.faceZ=a.z;}
     break;}
   }
  }
  if(a.state==='lambai'){
   a.timer-=DT;
   const want=Math.atan2(a.faceX-a.x,a.faceZ-a.z);
   let dh=want-a.heading;while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;
   a.heading+=dh*Math.min(1,DT*6);
   if(a.timer<=0){a.state='diam';a.timer=0.8+rnd()*1.6;a.cool=7+rnd()*6;}
  }else if(a.state==='diam'){
   a.timer-=DT;
   if(a.timer<=0){
    const opts=ADJ[a.node];a.target=opts[Math.floor(rnd()*opts.length)];
    a.state='jalan';
   }
  }else{ // jalan ke node target, lajur samping supaya tidak tabrakan
   const tn=NODES[a.target];
   const dx=tn[0]-a.x,dz=tn[1]-a.z,dist=Math.hypot(dx,dz);
   if(dist<0.35){a.node=a.target;a.state='diam';a.timer=1.5+rnd()*4;}
   else{
    const px=-dz/dist,pz=dx/dist;
    const gx=tn[0]+px*a.lane,gz=tn[1]+pz*a.lane;
    let vx=gx-a.x,vz=gz-a.z;const vd=Math.hypot(vx,vz);vx/=vd;vz/=vd;
    // hindari tokoh lain: dorong menjauh
    for(const b of agents){
     if(b===a)continue;
     const ddx=a.x-b.x,ddz=a.z-b.z,d=Math.hypot(ddx,ddz);
     if(d<1.1&&d>0.01){vx+=ddx/d*0.9;vz+=ddz/d*0.9;}
    }
    const vl=Math.hypot(vx,vz);vx/=vl;vz/=vl;
    const want=Math.atan2(vx,vz);
    let dh=want-a.heading;while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;
    a.heading+=dh*Math.min(1,DT*5);
    const maju=Math.max(0,Math.cos(dh)); // tidak meluncur saat berputar
    a.x+=Math.sin(a.heading)*a.speed*maju*DT;
    a.z+=Math.cos(a.heading)*a.speed*maju*DT;
   }
  }
  a.traj.push([a.x,a.z,a.heading,a.state]);
 }
}
function trajDi(a,t){
 const f=Math.min(STEPS-1.001,Math.max(0,t/DT)),i=Math.floor(f),u=f-i;
 const A=a.traj[i],B=a.traj[Math.min(STEPS-1,i+1)];
 let dh=B[2]-A[2];while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;
 return {x:A[0]+(B[0]-A[0])*u,z:A[1]+(B[1]-A[1])*u,heading:A[2]+dh*u,state:A[3]};
}

// ---- muat dunia + 28 GLB ----
const loader=new GLTFLoader();
const chars={};let siap=0;const TOTAL=29;
window.infoKarakter={};
(async()=>{
 await preloadTex;
 const buf=await muatGLB(window.KK_GLB1+window.KK_GLB2);
 loader.parse(buf,'',g=>{
  g.scene.traverse(o=>{if(o.isMesh)addUV(o.geometry,o);});
  applyTextures(g.scene);scene.add(g.scene);siap++;cek();
 },e=>console.error('dunia gagal',e));
 for(const a of agents){
  const gltf=window.KK_CHAR3D&&window.KK_CHAR3D[FILE[a.name]]?await loader.parseAsync(await muatGLB(window.KK_CHAR3D[FILE[a.name]]),''):await loader.loadAsync('./model3d/'+FILE[a.name]+'.glb');
  const root=gltf.scene;
  const box=new THREE.Box3().setFromObject(root);
  const hAsli=box.max.y-box.min.y,target=TINGGI[a.name]||1.70,skala=target/hAsli;
  root.scale.setScalar(skala);
  root.position.y=-box.min.y*skala;
  const holder=new THREE.Group();holder.add(root);
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  const blob=new THREE.Mesh(new THREE.CircleGeometry(0.42,24),
   new THREE.MeshBasicMaterial({color:0x14301c,transparent:true,opacity:0.35,depthWrite:false}));
  blob.rotation.x=-Math.PI/2;blob.position.y=0.02;holder.add(blob);
  scene.add(holder);
  const mixer=new THREE.AnimationMixer(root);
  const actions={};
  for(const clip of gltf.animations){
   const act=mixer.clipAction(clip);act.enabled=true;actions[clip.name]=act;
  }
  chars[a.name]={holder,mixer,actions,aktif:null,phase:rnd()*3};
  window.infoKarakter[a.name]={tinggiAsli:+hAsli.toFixed(3),skala:+skala.toFixed(3),
   tinggiAkhir:target,animasi:gltf.animations.map(c=>c.name)};
  siap++;cek();
 }
})();
function cek(){if(siap>=TOTAL)window.ready=true;}

const smooth=u=>u*u*(3-2*u),clamp01=u=>Math.max(0,Math.min(1,u));
const labelEl=document.getElementById('nama'),labelTeks=document.getElementById('nama-teks');
const judulEl=document.getElementById('judul');
function camDi(t){
 if(t<4){ // aerial pedesaan barat turun
  const u=smooth(clamp01(t/4));
  return {pos:new THREE.Vector3(-95-u*30,42-u*26,-55+u*25),
          look:new THREE.Vector3(-138,1,5),label:'KAMPUNG KITA — PEDESAAN BARAT'};
 }
 if(t<17){ // pemain jalan di jalan barat, tokoh melambai saat didekati
  const p=pemainDi(t);
  return {pos:new THREE.Vector3(p.x+1,3.4,p.z-10),
          look:new THREE.Vector3(p.x-4,1.0,p.z+9),label:'WARGA JALAN-JALAN, MELAMBAI SAAT DIDEKATI'};
 }
 if(t<27){ // pemain jalan di jalan selatan
  const p=pemainDi(t);
  return {pos:new THREE.Vector3(p.x-10,3.4,p.z-1),
          look:new THREE.Vector3(p.x+9,1.0,p.z+5),label:'PEDESAAN SELATAN — SEKOLAH, RUMAH WARGA'};
 }
 const u=smooth(clamp01((t-27)/7));
 return {pos:new THREE.Vector3(20-u*90,10+u*38,80-u*60),
         look:new THREE.Vector3(-60,1,40),label:'KAMPUNG KITA',judul:u};
}
let lastT=0;
window.renderFrame=function(t){
 t=Math.max(0,Math.min(DUR,t));
 const dt=Math.max(0.001,Math.abs(t-lastT));lastT=t;
 for(const a of agents){
  const c=chars[a.name];if(!c)continue;
  const tr=trajDi(a,t);
  c.holder.position.set(tr.x,0,tr.z);
  c.holder.rotation.y=tr.heading;
  const mau=tr.state==='jalan'?'Jalan':tr.state==='lambai'?'Lambai':'Diam';
  if(c.aktif!==mau){
   const baru=c.actions[mau],lama=c.actions[c.aktif];
   if(baru){baru.reset();baru.setLoop(THREE.LoopRepeat,Infinity);
    baru.timeScale=mau==='Jalan'?a.speed/1.12:1;baru.play();
    if(lama)baru.crossFadeFrom(lama,0.25,false);}
   c.aktif=mau;
  }
  c.mixer.update(dt);
 }
 const cam=camDi(t);
 camera.position.copy(cam.pos);camera.lookAt(cam.look);
 sun.position.set(cam.look.x+60,90,cam.look.z+35);sun.target.position.copy(cam.look);
 if(!window._shadowDone){renderer.shadowMap.needsUpdate=true;window._shadowDone=true;}
 labelTeks.textContent=cam.label;labelEl.style.opacity=cam.judul?String(1-cam.judul):'1';
 judulEl.style.opacity=cam.judul?String(Math.min(1,cam.judul*1.6)):'0';
 renderer.render(scene,camera);
};
window.DUR=DUR;
