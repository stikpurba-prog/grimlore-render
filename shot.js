// Daftar shot uji baris 15-22. Sisi -1 dijaga konsisten (aturan 180 derajat).
// BARIS: 15 Sinta 1.0-2.2, 16 Firdan 2.8-4.8, 17 Sinta 5.4-7.2,
// 18 Firdan 7.8-9.4, 19 narator/jalan 10.0-15.2, 20 Sinta 15.6-17.4,
// 21 Firdan 17.9-18.9, 22 Sinta 20.6-22.2, durasi 25.
const SHOT=[
  {mulai:0,    jenis:'lebar',  a:'Firdan', b:'Sinta',  sisi:-1, gerak:'maju', nilai:0.1},
  {mulai:1.0,  jenis:'dekat',  a:'Sinta',  b:'Firdan', sisi:-1},
  {mulai:2.8,  jenis:'dekat',  a:'Firdan', b:'Sinta',  sisi:-1},
  {mulai:5.4,  jenis:'sedang', a:'Sinta',  b:'Firdan', sisi:-1},
  {mulai:7.8,  jenis:'dekat',  a:'Firdan', b:'Sinta',  sisi:-1},
  {mulai:9.5,  jenis:'dua',    a:'Firdan', b:'Sinta',  sisi:-1, gerak:'ikut'},
  {mulai:12.5, jenis:'sisipan',a:'Firdan', b:'Sinta',  sisi:-1, titik:[-3.04,1.5,0], dari:[3.5,0,0]},
  {mulai:13.5, jenis:'dua',    a:'Firdan', b:'Sinta',  sisi:-1, gerak:'ikut'},
  {mulai:15.6, jenis:'dekat',  a:'Sinta',  b:'Firdan', sisi:-1, gerak:'ikut'},
  {mulai:17.9, jenis:'dekat',  a:'Firdan', b:'Sinta',  sisi:-1, gerak:'ikut'},
  {mulai:19.4, jenis:'dua',    a:'Firdan', b:'Sinta',  sisi:-1},
  {mulai:20.6, jenis:'dekat',  a:'Sinta',  b:'Firdan', sisi:-1},
  {mulai:22.4, jenis:'dua',    a:'Firdan', b:'Sinta',  sisi:-1, gerak:'mundur', nilai:0.2}
];
Adegan.kamera = t => Kamera.kamera(t, SHOT, Adegan.tokoh);
