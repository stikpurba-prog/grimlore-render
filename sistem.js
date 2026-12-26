// Sistem animasi umum (Tahap A). Tanpa dependensi, tanpa jam dinding, tanpa acak.
(function(G){
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), halus=x=>{x=clamp(x);return x*x*(3-2*x)};
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qa=(sumbu,d)=>{const r=d*Math.PI/360,q=[0,0,0,Math.cos(r)];q[sumbu]=Math.sin(r);return q};
const qn=q=>{const l=Math.hypot(...q);return q.map(v=>v/l)};
const campur=(a,b,u,rot)=>{if(rot&&a.reduce((s,v,i)=>s+v*b[i],0)<0)b=b.map(v=>-v);const r=a.map((v,i)=>v+(b[i]-v)*u);return rot?qn(r):r};
function sampel(tr,t){const T=tr.t;let k=1;while(k<T.length-1&&T[k]<t)k++;if(T.length<2)return tr.v[0];
  return campur(tr.v[k-1],tr.v[k],clamp((t-T[k-1])/(T[k]-T[k-1]||1)),tr.path==='rotation')}
function mat(p,q,s){const[x,y,z,w]=q;return[(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,p[0],p[1],p[2],1]}
function kali(a,b){const r=new Array(16).fill(0);for(let c=0;c<4;c++)for(let l=0;l<4;l++)for(let k=0;k<4;k++)r[c*4+l]+=a[k*4+l]*b[c*4+k];return r}
function dunia(rangka,pose,akar){const W={};const f=n=>{if(W[n])return W[n];const d=pose[n];const m=mat(d.translation,d.rotation,d.scale);const ind=rangka[n].induk;return W[n]=kali(ind?f(ind):akar,m)};for(const n in rangka)f(n);return W}
const hash=s=>[...s].reduce((h,c)=>(h*31+c.charCodeAt(0))%1000,7)/1000;
// m: {rangka, klip:{Diam,Jalan}, telapak:{node:[titik lokal]}}
function pose(m,prm,k){
  const t=k.t,hasil={};
  for(const n in m.rangka){const r=m.rangka[n];hasil[n]={translation:r.translation.slice(),rotation:r.rotation.slice(),scale:r.scale.slice()}}
  const putar=(nama,w,klipT)=>{for(const tr of m.klip[nama].track){const d=hasil[tr.node];if(!d)continue;const v=sampel(tr,klipT);d[tr.path]=w>=1?v.slice():campur(d[tr.path],v,w,tr.path==='rotation')}};
  const fase=hash(prm.nama);
  putar('Diam',1,(t+fase*m.klip.Diam.durasi)%m.klip.Diam.durasi);
  if(k.bobotJalan>0){const dur=m.klip.Jalan.durasi;putar('Jalan',k.bobotJalan,((k.jarak/prm.jarakSiklus)%1)*dur)}
  const tambah=(n,q)=>{if(hasil[n])hasil[n].rotation=qn(qm(hasil[n].rotation,q))};
  const napas=Math.sin(2*Math.PI*(t/3.4+fase));
  tambah('Badan',qa(0,napas*0.7));
  tambah('Kepala',qa(1,clamp(k.toleh+Math.sin(t*0.9+fase*6)*2,-prm.maksToleh,prm.maksToleh)));
  tambah('Kepala',qa(0,clamp(k.tunduk,-10,prm.maksTunduk)));
  tambah('Kepala',qa(2,clamp(k.miring,-prm.maksMiring,prm.maksMiring)));
  for(const[n,sb,d]of k.gestur)tambah(n,qa(sb,d));
  // koreksi Pinggul dari telapak terendah
  const c=Math.cos(k.hadap/2),s=Math.sin(k.hadap/2),akar=mat([k.x,0,k.z],[0,s,0,c],[1,1,1]);
  let W=dunia(m.rangka,hasil,akar),rendah=1e9;
  for(const n in m.telapak){const M=W[n];for(const p of m.telapak[n])rendah=Math.min(rendah,M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13])}
  hasil.Pinggul.translation[1]-=rendah;
  return{pose:hasil,akar:{x:k.x,z:k.z,hadap:k.hadap},dunia:dunia(m.rangka,hasil,akar)};
}
// buang keping mulut bawaan: pos=[x,y,z...] dalam ruang Kepala, pivotY = tinggi Kepala
function pisahMulut(pos,idx,mulutY,pivotY,skala){
  const peta={},id=[],p=[];
  for(let i=0;i<pos.length/3;i++){const key=[0,1,2].map(a=>pos[i*3+a].toFixed(4)).join();if(!(key in peta)){peta[key]=p.length;p.push(i)}id[i]=peta[key]}
  const P=p.map((_,i)=>i),cari=x=>{while(P[x]!==x)x=P[x]=P[P[x]];return x};
  for(let i=0;i<idx.length;i+=3){const a=id[idx[i]];P[cari(id[idx[i+1]])]=cari(a);P[cari(id[idx[i+2]])]=cari(a)}
  const box={};p.forEach((v,i)=>{const r=cari(i),b=box[r]||(box[r]=[9,9,9,-9,-9,-9]);for(let a=0;a<3;a++){b[a]=Math.min(b[a],pos[v*3+a]);b[a+3]=Math.max(b[a+3],pos[v*3+a])}});
  const buang={};let depan=0;
  for(const r in box){const b=box[r],y=(b[1]+b[4])/2*skala+pivotY;if(Math.abs(y-mulutY)<0.025&&Math.abs(b[0]+b[3])<0.04&&b[3]-b[0]<0.11&&b[4]-b[1]<0.06&&b[2]>0.05){buang[r]=1}}
  const sisa=[];for(let i=0;i<idx.length;i+=3)if(!buang[cari(id[idx[i]])])sisa.push(idx[i],idx[i+1],idx[i+2]);
  // kedalaman permukaan wajah di titik mulut (sinar dari depan)
  const y0=(mulutY-pivotY)/skala;
  for(let i=0;i<sisa.length;i+=3){const[a,b,c]=[0,1,2].map(j=>[0,1,2].map(k=>pos[sisa[i+j]*3+k]));
    const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(d)<1e-12)continue;
    const u=((b[1]-c[1])*(0-c[0])+(c[0]-b[0])*(y0-c[1]))/d,v=((c[1]-a[1])*(0-c[0])+(a[0]-c[0])*(y0-c[1]))/d,w=1-u-v;
    if(u>=0&&v>=0&&w>=0)depan=Math.max(depan,u*a[2]+v*b[2]+w*c[2])}
  return{idx:sisa,z:depan,keping:Object.keys(buang).length};
}
G.Sistem={pose,pisahMulut,dunia,halus,clamp};
})(typeof window!=='undefined'?window:globalThis);
