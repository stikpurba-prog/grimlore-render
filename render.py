"""python render.py cek          -> periksa + hasil/cek.jpg (12 frame)
   python render.py frame 0 1    -> render bagian ke-0 dari 1 bagian
   python render.py video        -> gabungkan frame jadi hasil/video.mp4"""
import functools, http.server, io, subprocess, sys, threading
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

AKAR = Path(__file__).resolve().parent
HASIL = AKAR/'hasil'; FRAME = HASIL/'frame'

class Diam(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def buka(p):
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Diam, directory=str(AKAR)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    br = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = br.new_page(); galat = []
    pg.on('pageerror', lambda e: galat.append(str(e)))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
    try: pg.wait_for_function('window.siap', timeout=60000)
    except Exception: sys.exit('GAGAL memuat adegan: ' + ('; '.join(galat) or 'cek nama file aset'))
    info = pg.evaluate('window.info'); pg.set_viewport_size({'width': info['lebar'], 'height': info['tinggi']})
    return br, pg, info

def potret(pg, f):
    pg.evaluate('f => window.gambar(f)', f)
    return pg.screenshot(type='png')

def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'cek'
    FRAME.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        br, pg, info = buka(p); total = info['total']
        if mode == 'cek':
            masalah = [f'frame {f}: {m}' for f in range(0, total, 3) for m in pg.evaluate('f => window.periksa(f)', f)]
            lembar = Image.new('RGB', (1600, 675), 'black')
            for i in range(12):
                f = round(i*(total - 1)/11)
                g = Image.open(io.BytesIO(potret(pg, f))).convert('RGB').resize((400, 225))
                ImageDraw.Draw(g).text((8, 6), f"{f/info['fps']:.1f} dtk", fill='black')
                lembar.paste(g, ((i % 4)*400, (i//4)*225))
            lembar.save(HASIL/'cek.jpg')
            br.close()
            if masalah: sys.exit('CEK GAGAL:\n' + '\n'.join(masalah[:30]))
            print('CEK LOLOS. Lihat hasil/cek.jpg')
        elif mode == 'frame':
            bagian, jumlah = int(sys.argv[2]), int(sys.argv[3])
            for f in range(bagian, total, jumlah):
                tujuan = FRAME/f'{f:05d}.png'
                if not tujuan.exists(): tujuan.write_bytes(potret(pg, f))
            br.close()
        elif mode == 'video':
            br.close()
            kurang = [f for f in range(total) if not (FRAME/f'{f:05d}.png').exists()]
            if kurang: sys.exit(f'{len(kurang)} frame belum ada, mulai dari {kurang[0]}')
            subprocess.run(['ffmpeg', '-y', '-framerate', str(info['fps']), '-i', str(FRAME/'%05d.png'),
                            '-c:v', 'libx264', '-pix_fmt', 'yuv420p', str(HASIL/'video.mp4')], check=True)

main()
