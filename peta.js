// Peta Godugu v5 (modul ringkas): gaya/tata dari scene-map-godugu-v5.js
// (jalan aspal bergaris, rumah mepet jalan, masjid, balai, gapura GODUGU,
//  pohon daun individu, tekstur canvas deterministik), diskalakan mengelilingi
// adegan taman baca: jalan utama sumbu Z di x=0, tokoh jalan z 0 -> ~10,5,
// papan di x=-3,04. Tanah y=0. Semua benda cast+receive shadow.
(function(G){
let seed=11; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function bangun(THREE,S){
  const tex=(draw,w=256,h=256,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=THREE.SRGBColorSpace;return t};
  const grass=tex((g,w,h)=>{g.fillStyle='#5d9c46';g.fillRect(0,0,w,h);
    for(let i=0;i<5000;i++){g.fillStyle=['#4c8a38','#6cab52','#7ab85e','#558f3e'][i%4];g.fillRect(rnd()*w,rnd()*h,2,5+rnd()*6)}},512,512,40,40);
  const asphal=tex((g,w,h)=>{g.fillStyle='#4a4d52';g.fillRect(0,0,w,h);
    for(let i=0;i<4000;i++){g.fillStyle=i%2?'#55585e':'#404347';g.fillRect(rnd()*w,rnd()*h,2,2)}},256,256,1,14);
  const roofT=tex((g,w,h)=>{g.fillStyle='#a83c22';g.fillRect(0,0,w,h);g.fillStyle='#8f2f1a';
    for(let y=0;y<h;y+=24)g.fillRect(0,y,w,5);for(let x=0;x<w;x+=32)g.fillRect(x,0,3,h)},256,256,3,2);
  const wallT=c=>tex((g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.08)';
    for(let i=0;i<300;i++)g.fillRect(rnd()*w,rnd()*h,4,3)},256,256,2,1);
  const M=(o)=>new THREE.MeshStandardMaterial(o);
  const add=(geo,mat,x,y,z,ry=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;
    m.castShadow=m.receiveShadow=true;S.add(m);return m};
  const box=(w,h,d,mat,x,y,z,ry=0)=>add(new THREE.BoxGeometry(w,h,d),mat,x,y,z,ry);
  // tanah + jalan utama (z) + jalan tengah (x di z=15) + bahu + garis
  const gnd=add(new THREE.CircleGeometry(90,40),M({map:grass,roughness:1}),0,-0.02,6);gnd.rotation.x=-Math.PI/2;gnd.castShadow=false;
  const road=(w,l,x,z,ry)=>{const b=add(new THREE.PlaneGeometry(w+1.6,l),M({color:0x8f7550,roughness:1}),x,0.005,z);b.rotation.set(-Math.PI/2,0,ry);b.castShadow=false;
    const s=add(new THREE.PlaneGeometry(w,l),M({map:asphal,roughness:.95}),x,0.02,z);s.rotation.set(-Math.PI/2,0,ry);s.castShadow=false};
  road(4.4,64,0,4,0); road(4,70,0,15,Math.PI/2);
  for(let z=-26;z<34;z+=4)if(Math.abs(z-15)>3){const s=add(new THREE.PlaneGeometry(.22,2),new THREE.MeshBasicMaterial({color:0xf5d76e}),0,0.035,z);s.rotation.x=-Math.PI/2;s.castShadow=false}
  // halaman taman baca (paving) di barat jalan, papan tetap di x=-3,04
  const pav=add(new THREE.PlaneGeometry(5.4,7),M({color:0xcbbfa5,roughness:1}),-4.6,0.03,0);pav.rotation.x=-Math.PI/2;pav.castShadow=false;
  box(1.5,.05,2.2,M({color:0xb03a2e,roughness:1}),-2.7,.05,-2.2); // tikar
  // rumah: dinding tekstur, atap pelana genteng, pintu+jendela muka jalan
  function rumah(x,z,ry,warna,atap=0xa83c22){
    const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;S.add(g);
    const put=(geo,mat,px,py,pz,rz=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(px,py,pz);m.rotation.z=rz;m.castShadow=m.receiveShadow=true;g.add(m);return m};
    put(new THREE.BoxGeometry(5,2.9,4.4),M({map:wallT(warna),roughness:.95}),0,1.45,0);
    const rm=M({map:roofT,color:atap,roughness:1});
    put(new THREE.BoxGeometry(3.4,.16,5.2),rm,-1.35,3.65,0,.62);put(new THREE.BoxGeometry(3.4,.16,5.2),rm,1.35,3.65,0,-.62);
    put(new THREE.BoxGeometry(.95,1.95,.1),M({color:0x5a3a20,roughness:.9}),-.9,.98,2.24);
    put(new THREE.BoxGeometry(1.1,1,.1),M({color:0x9fd4e8,roughness:.3}),1.2,1.7,2.24);
    put(new THREE.BoxGeometry(1.1,1,.1),M({color:0x9fd4e8,roughness:.3}),-1.9,1.7,2.24);
    put(new THREE.BoxGeometry(5.4,.14,1.1),M({color:0x8a6a42,roughness:1}),0,2.55,2.7); // emperan
    return g}
  // deret barat (latar kamera) + timur, muka ke jalan, jarak aman dari kamera/papan
  rumah(-10.5,-7,Math.PI/2,'#f2e3c2'); rumah(-10.5,7.5,Math.PI/2,'#dceccb');
  rumah(-11,20,Math.PI/2,'#f6d9c8');   rumah(10.5,-4,-Math.PI/2,'#dbe9f6');
  rumah(10.5,8,-Math.PI/2,'#f2e3c2');  rumah(11,21,-Math.PI/2,'#e8f0d8');
  rumah(-9,-16,Math.PI/2,'#f6e8d8');   rumah(9.5,-14,-Math.PI/2,'#dceccb');
  // taman baca: pendopo terbuka belakang papan
  {const g=new THREE.Group();g.position.set(-8.2,0,0);S.add(g);
   const put=(geo,mat,px,py,pz,rz=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(px,py,pz);m.rotation.z=rz;m.castShadow=m.receiveShadow=true;g.add(m)};
   put(new THREE.BoxGeometry(4.6,.18,5.6),M({color:0xb9a888,roughness:1}),0,.09,0);
   for(const[px,pz]of[[-2,-2.5],[2,-2.5],[-2,2.5],[2,2.5]])put(new THREE.CylinderGeometry(.11,.11,2.7,8),M({color:0x6b4f30}),px,1.5,pz);
   const rm=M({map:roofT,color:0x2e7d5b,roughness:1});
   put(new THREE.BoxGeometry(3.2,.15,6.4),rm,-1.3,3.45,0,.55);put(new THREE.BoxGeometry(3.2,.15,6.4),rm,1.3,3.45,0,-.55);
   put(new THREE.BoxGeometry(.1,1.5,4.6),M({color:0x7a5a36,roughness:1}),-2.1,1.15,0); // rak buku belakang
   for(let i=0;i<10;i++)put(new THREE.BoxGeometry(.16,.42,.3),M({color:[0xc0392b,0x2471a3,0x229954,0xd4ac0d][i%4]}),-1.95,1.35,-2+i*.44)}
  // masjid (barat laut) + balai desa (barat, seberang persimpangan)
  {const g=new THREE.Group();g.position.set(-13,0,-14);g.rotation.y=Math.PI/2;S.add(g);
   const put=(geo,mat,px,py,pz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(px,py,pz);m.castShadow=m.receiveShadow=true;g.add(m);return m};
   put(new THREE.BoxGeometry(7,3.6,6),M({map:wallT('#eef6ee'),roughness:.95}),0,1.8,0);
   put(new THREE.ConeGeometry(4.6,2.2,4),M({color:0x1e7a5a,roughness:.8}),0,4.7,0).rotation.y=Math.PI/4;
   put(new THREE.SphereGeometry(1.15,18,12,0,Math.PI*2,0,Math.PI/2),M({color:0x27ae60,roughness:.5}),0,5.6,0);
   put(new THREE.CylinderGeometry(.32,.42,6.4,10),M({map:wallT('#eef6ee')}),4.4,3.2,2.4);
   put(new THREE.ConeGeometry(.65,1.1,10),M({color:0x1e7a5a}),4.4,6.9,2.4);
   put(new THREE.BoxGeometry(1.4,2.4,.12),M({color:0x145a3a}),0,1.2,3.05);
   for(const px of[-2.2,2.2])put(new THREE.BoxGeometry(1.1,1.5,.12),M({color:0x9fd4e8,roughness:.3}),px,2,3.05)}
  {const g=new THREE.Group();g.position.set(-12.5,0,15);g.rotation.y=Math.PI/2;S.add(g);
   const put=(geo,mat,px,py,pz,rz=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(px,py,pz);m.rotation.z=rz;m.castShadow=m.receiveShadow=true;g.add(m)};
   put(new THREE.BoxGeometry(8,.25,6),M({color:0xb9a888,roughness:1}),0,.13,0);
   for(const px of[-3.6,-1.2,1.2,3.6])for(const pz of[-2.6,2.6])put(new THREE.CylinderGeometry(.13,.13,3.1,8),M({color:0x6b4f30}),px,1.8,pz);
   const rm=M({map:roofT,color:0x8a4a2a,roughness:1});
   put(new THREE.BoxGeometry(5,.16,7),rm,-2,3.95,0,.5);put(new THREE.BoxGeometry(5,.16,7),rm,2,3.95,0,-.5);
   put(new THREE.BoxGeometry(7.6,2.6,.15),M({map:wallT('#f2e3c2')}),0,1.55,-2.9)}
  // gapura GODUGU di utara jalan utama
  {const gm=M({color:0xf3ead2,roughness:.9}),am=M({color:0x1e7a5a,roughness:.8});
   for(const px of[-3.1,3.1]){box(.85,5.4,.85,gm,px,2.7,-20);box(1.15,.5,1.15,am,px,5.6,-20)}
   box(7.6,1.15,.7,gm,0,5.15,-20);box(8.1,.4,1,am,0,5.9,-20);
   const t=tex((g,w,h)=>{g.fillStyle='#f3ead2';g.fillRect(0,0,w,h);g.fillStyle='#145a3a';g.textAlign='center';
     g.font='bold 92px sans-serif';g.fillText('GODUGU',w/2,h/2+34)},1024,160);
   const p=add(new THREE.PlaneGeometry(6.6,1.03),M({map:t,roughness:.9}),0,5.15,-19.63);p.castShadow=false}
  // pohon daun individu (bola daun kecil bergerombol, bukan bola polos)
  function pohon(x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);S.add(g);
    const tr=new THREE.Mesh(new THREE.CylinderGeometry(.14,.22,2.4,7),M({color:0x6b4f30,roughness:1}));
    tr.position.y=1.2;tr.castShadow=tr.receiveShadow=true;g.add(tr);
    const cols=[0x2e7d32,0x388e3c,0x43a047,0x558b2f];
    for(let i=0;i<26;i++){const a=rnd()*Math.PI*2,r=.4+rnd()*1.05,y=2.6+rnd()*1.5;
      const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.34+rnd()*.3,0),M({color:cols[i%4],roughness:1,flatShading:true}));
      m.position.set(Math.cos(a)*r,y,Math.sin(a)*r);m.castShadow=m.receiveShadow=true;g.add(m)}}
  [[-6,-4],[-6.4,4.5],[6,-7],[6.2,3],[-6.2,11],[6.4,12],[-7,-12],[7,-17],[-6,19],[6.2,24],[-14,3],[14,-9],[-15,22],[15,16]].forEach(([x,z],i)=>pohon(x,z,.95+(i%3)*.18));
  // pagar hidup + lampu jalan (jauh dari jalur kamera x -4..4,5)
  const hedge=M({color:0x3e7d33,roughness:1});
  for(let z=-18;z<28;z+=2.2){if(Math.abs(z)<4.4||Math.abs(z-15)<2.6)continue;box(.55,.85,2,hedge,-5.6,.43,z)}
  for(const[x,z]of[[5.2,-9],[-5.2,9.5],[5.2,20]]){
    add(new THREE.CylinderGeometry(.07,.09,4.4,7),M({color:0x5a6068,roughness:.6}),x,2.2,z);
    add(new THREE.SphereGeometry(.26,12,9),M({color:0xfff3c4,emissive:0xffe9a0,emissiveIntensity:.5}),x,4.55,z)}
}
G.Peta={bangun};
})(window);
