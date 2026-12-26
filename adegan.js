// Uji baris 15-22: data waktu, gerak, kamera, cahaya, dan set sederhana.
(function(G){
const {halus,clamp}=G.Sistem, FPS=30, DUR=25, D=Math.PI/180;
const TOKOH={
 Firdan:{nama:'Firdan',berkas:'aset/09-Firdan.glb',mulutY:1.32,jarakSiklus:1.5,maksToleh:60,maksMiring:15,maksTunduk:25},
 Sinta:{nama:'Sinta',berkas:'aset/26-Sinta.glb',mulutY:1.29,jarakSiklus:1.47,maksToleh:60,maksMiring:12,maksTunduk:15}};
// waktu sementara (tanpa VO)
const BARIS=[[15,'SINTA',1.0,2.2],[16,'FIRDAN',2.8,4.8],[17,'SINTA',5.4,7.2],[18,'FIRDAN',7.8,9.4],[19,'NARATOR',10.0,15.2],[20,'SINTA',15.6,17.4],[21,'FIRDAN',17.9,18.9],[22,'SINTA',20.6,22.2]];
const V=1.1;
const laju=t=>V*halus((t-9.5)/0.6)*(1-halus((t-19.0)/1.0));
const jarak=t=>{let s=0;const h=1/240;for(let u=9.5;u<Math.min(t,20);u+=h)s+=laju(u+h/2)*h;return s};
const env=(t,a,b)=>halus((t-a)/0.25)*(1-halus((t-b)/0.25));
const antar=(a,b,u)=>a+(b-a)*u;
function tokoh(nama,t){
  const F=nama==='Firdan',s=jarak(t),jalan=halus((t-9.1)/0.5),henti=halus((t-19.4)/0.8),maju=halus((t-9.5)/9.5);
  const z0=F?-0.3:0.3, depan=F?0:1.0*maju-0.6*halus((t-9.5)/2);
  const x=F?antar(-0.45,-0.12,maju):antar(0.45,0.1,maju);
  const z=z0+s+(F?0.3*halus((t-9.5)/2):depan);
  const awal=F?55*D:-125*D, akhir=F?0:180*D;
  let hadap=antar(awal,0,jalan); hadap=antar(hadap,akhir,henti);
  const bj=clamp(laju(t)/(V*0.85));
  const k={t,x,z,hadap,jarak:s,bobotJalan:bj,toleh:0,tunduk:0,miring:0,gestur:[]};
  if(F){
    k.toleh=25*env(t,17.9,19.2);
    k.tunduk=-6*env(t,7.8,9.3);
    const a=env(t,2.8,4.6); if(a)k.gestur.push(['LenganKanan',0,-30*a],['SikuKanan',0,-45*a]);
    const b=env(t,7.8,9.0); if(b)k.gestur.push(['LenganKanan',2,-18*b],['LenganKiri',2,18*b],['SikuKanan',0,-35*b],['SikuKiri',0,-35*b]);
  }else{
    k.toleh=-35*(1-halus((t-0.5)/0.5))-45*env(t,15.5,17.5);
    k.miring=8*env(t,20.7,22.4);
    const a=env(t,5.5,7.1); if(a)k.gestur.push(['LenganKiri',2,70*a],['LenganKiri',0,-20*a],['SikuKiri',0,-10*a]);
  }
  const garis=BARIS.find(b=>b[1]===nama.toUpperCase()&&t>=b[2]&&t<b[3]);
  // amplop suara pengganti sampai VO ada
  const mulut=garis?clamp(Math.abs(Math.sin((t-garis[2])*13.5))*0.8+Math.abs(Math.sin((t-garis[2])*7.3))*0.3):0;
  return{k,mulut,bicara:!!garis};
}
function kamera(t){
  const f=tokoh('Firdan',t).k,s=tokoh('Sinta',t).k,mz=(f.z+s.z)/2;
  const dekat=(p,dx,dz)=>({pos:[p.x+dx,1.5,p.z+dz],lihat:[p.x,1.32,p.z],fov:28});
  if(t<2.5)return{pos:[-2.2,1.5,3.3],lihat:[0,1.05,0],fov:32};
  if(t<5.2)return dekat(f,-0.3,2.2);
  if(t<7.5)return{pos:[-1.9,1.35,3.2],lihat:[0,1.05,0],fov:34};
  if(t<9.5)return dekat(f,-0.1,2.2);
  if(t<15.4)return{pos:[5.6,1.9,mz+3.0-(t-9.5)*0.25],lihat:[0,1.0,mz],fov:34};
  if(t<17.7)return{pos:[2.2,1.5,mz+3.6],lihat:[0,1.1,mz],fov:32};
  if(t<19.3)return dekat(f,-1.4,2.0);
  return{pos:[4.3,1.3,mz],lihat:[0,0.95,mz],fov:30};
}
function cahaya(t){const u=halus((t-10.0)/0.4),c=(a,b)=>a.map((v,i)=>antar(v,b[i],u));
  return{arah:c([0.45,0.85,0.3],[0.75,0.45,0.35]),matahari:c([1.0,0.97,0.9],[1.05,0.72,0.45]),ambien:c([0.45,0.5,0.58],[0.45,0.38,0.4]),langit:c([0.38,0.62,0.85],[0.9,0.55,0.32])}}
// kotak: [pusat], [ukuran], warna linear
const SET=[
 [[0,-0.05,8],[60,0.1,80],[0.16,0.27,0.08]],[[0,0.003,5],[4.2,0.01,24],[0.36,0.3,0.21]],
 [[-6.2,1.5,2],[2.4,3,9],[0.72,0.6,0.3]],[[-6.1,3.25,2],[3.3,0.5,9.8],[0.42,0.07,0.04]],
 [[-4.98,1.0,-1],[0.06,2,1],[0.14,0.07,0.03]],[[-4.98,1.6,4],[0.06,0.9,1.4],[0.08,0.14,0.2]],
 [[-3.1,0.8,-0.95],[0.1,1.6,0.1],[0.1,0.05,0.02]],[[-3.1,0.8,0.95],[0.1,1.6,0.1],[0.1,0.05,0.02]],
 [[-2.6,0.02,-2.2],[1.3,0.03,2.0],[0.55,0.12,0.08]],[[-2.6,0.05,-2.4],[0.35,0.06,0.45],[0.06,0.2,0.4]],
 [[3.0,1.7,-2.5],[0.12,3.4,0.12],[0.03,0.03,0.03]],[[3.0,3.45,-2.5],[0.35,0.22,0.35],[0.9,0.8,0.5]]];
for(let z=-6;z<=18;z+=0.8){SET.push([[-3.9,0.45,z],[0.08,0.9,0.08],[0.25,0.12,0.04]])}
SET.push([[-3.9,0.65,6],[0.05,0.07,24],[0.25,0.12,0.04]]);
const PAPAN={pos:[-3.04,1.5,0],lebar:1.9,tinggi:1.25};
function papan(){const c=document.createElement('canvas');c.width=760;c.height=500;const g=c.getContext('2d');
  g.fillStyle='#f4efdf';g.fillRect(0,0,760,500);g.fillStyle='#1d4d35';g.fillRect(0,0,760,90);
  g.fillStyle='#fff';g.font='bold 42px sans-serif';g.textAlign='center';g.fillText('TAMAN BACA GODUGU',380,60);
  g.textAlign='left';g.fillStyle='#222';g.font='bold 28px sans-serif';g.fillText('Petugas: Sinta',30,130);
  g.fillText('Nama',30,175);g.fillText('Buku',240,175);g.fillText('Catatan',520,175);g.font='28px sans-serif';
  for(let i=0;i<8;i++){const y=215+i*36;g.fillText('Firdan',30,y);g.fillText('Si Kancil',240,y);g.strokeStyle='#999';g.lineWidth=3;g.beginPath();for(let x=520;x<700;x+=12)g.lineTo(x,y-10+((x*7+i*13)%9)-4);g.stroke()}
  return c}
// pemeriksaan angka: telapak terendah dan geser telapak tumpu
function ukur(M){const hasil={};for(const nm in M){const m=M[nm];let maks=0,geser=[],lama=null,total=0;
  for(let n=0;n<DUR*FPS;n++){const s=tokoh(nm,n/FPS),h=Sistem.pose(m,TOKOH[nm],s.k);let best=null;
    for(const f in m.telapak){const W=h.dunia[f],t=m.telapak[f].map(p=>[0,1,2].map(a=>W[a]*p[0]+W[4+a]*p[1]+W[8+a]*p[2]+W[12+a]));const y=Math.min(...t.map(p=>p[1]));const c=[0,2].map(a=>t.reduce((v,p)=>v+p[a],0)/t.length);if(!best||y<best.y)best={f,y,c}}
    maks=Math.max(maks,Math.abs(best.y));
    const jalan=s.k.bobotJalan>0.99;
    if(jalan&&lama&&lama.f===best.f)total+=Math.hypot(best.c[0]-lama.c[0],best.c[1]-lama.c[1]);else if(total){geser.push(total);total=0}
    lama=jalan?best:null}
  geser.sort((a,b)=>a-b);hasil[nm]={telapak_cm:+(maks*100).toFixed(2),geser_median_cm:+(geser[geser.length>>1]*100).toFixed(1),geser_maks_cm:+(geser.at(-1)*100).toFixed(1),langkah:geser.length}}
  return hasil}

G.Adegan={ukur,FPS,DUR,TOKOH,BARIS,SET,PAPAN,papan,tokoh,kamera,cahaya};
})(typeof window!=='undefined'?window:globalThis);
