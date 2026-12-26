(function(G){
const D=Math.PI/180, halus=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const arah=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const tengah=(a,b)=>({x:(a.x+b.x)/2,z:(a.z+b.z)/2});
const orbit=(p,sudut,r,y)=>[p.x+Math.sin(sudut)*r,y,p.z+Math.cos(sudut)*r];
const depan=(p,sudut,r,y)=>({pos:orbit(p,sudut,r,y)});

// bidik orang atau pasangan dari samping (sisi dijaga: aturan 180 derajat)
const duo=(r,y,ly,fov)=>(a,b,s)=>{const m=tengah(a,b);
  return{...depan(m,arah(a,b)+s.sisi*90*D,r,y),lihat:[m.x,ly,m.z],fov}};
// bidik satu tokoh dari tiga-perempat depan
const solo=(sudut,r,y,ly,fov)=>(a,b,s)=>({...depan(a,a.hadap+s.sisi*sudut*D,r,y),lihat:[a.x,ly,a.z],fov});

const JENIS={
  sangatLebar:duo(14,4.5,1,45),
  lebar:      duo(7,2.2,1,40),
  dua:        duo(3.8,1.45,1.05,32),
  sedang:     solo(30,3,1.45,1.2,30),
  dekat:      solo(30,2.2,1.5,1.33,28),
  sangatDekat:solo(15,1.4,1.45,1.38,22),
  profil:     solo(80,3,1.35,1.1,30),
  bawah:      solo(30,2.6,0.6,1.3,34),
  atas:       solo(30,2.6,2.8,1.1,34),
  bahu:(a,b,s)=>({pos:orbit(a,arah(a,b)+Math.PI-s.sisi*28*D,1.3,1.6),lihat:[b.x,1.3,b.z],fov:32}),
  pov:(a,b)=>({pos:orbit(a,arah(a,b),0.3,1.42),lihat:[b.x,1.3,b.z],fov:40}),
  // benda: s.titik=[x,y,z], s.dari=[geserX,geserY,geserZ]
  sisipan:(a,b,s)=>({pos:s.titik.map((v,i)=>v+(s.dari||[0,0.15,0.6])[i]),lihat:[...s.titik],fov:24})
};

const GERAK={
  diam:()=>{},
  maju:(k,u,n)=>{k.pos=k.pos.map((v,i)=>v+(k.lihat[i]-v)*u*(n??0.15))},
  mundur:(k,u,n)=>{k.pos=k.pos.map((v,i)=>v-(k.lihat[i]-v)*u*(n??0.15))},
  pan:(k,u,n)=>{const[x,,z]=k.pos,dx=k.lihat[0]-x,dz=k.lihat[2]-z,s=(n??20)*D*(u-0.5);
    k.lihat[0]=x+dx*Math.cos(s)+dz*Math.sin(s);k.lihat[2]=z-dx*Math.sin(s)+dz*Math.cos(s)},
  tilt:(k,u,n)=>{k.lihat[1]+=(n??0.6)*(u-0.5)},
  putar:(k,u,n)=>{const[cx,,cz]=k.lihat,dx=k.pos[0]-cx,dz=k.pos[2]-cz,s=(n??45)*D*u;
    k.pos[0]=cx+dx*Math.cos(s)+dz*Math.sin(s);k.pos[2]=cz-dx*Math.sin(s)+dz*Math.cos(s)},
  ikut:()=>{}
};

// daftar: [{mulai, jenis, a, b, sisi, gerak, nilai, titik, dari}]
function kamera(t,daftar,tokoh){
  let i=0;while(i+1<daftar.length&&t>=daftar[i+1].mulai)i++;
  const s={sisi:1,gerak:'diam',...daftar[i]};
  const akhir=i+1<daftar.length?daftar[i+1].mulai:s.mulai+4;
  const w=s.gerak==='ikut'?t:s.mulai; // hanya 'ikut' yang mengejar tokoh
  const a=tokoh(s.a,w).k, b=tokoh(s.b||s.a,w).k;
  const k=JENIS[s.jenis](a,b,s);
  GERAK[s.gerak](k,halus((t-s.mulai)/(akhir-s.mulai)),s.nilai);
  return k;
}
G.Kamera={kamera,JENIS,GERAK};
})(window);
