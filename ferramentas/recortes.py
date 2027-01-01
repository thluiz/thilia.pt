"""Gera os recortes provisórios a partir de referencias/ e a textura de papel.
Uso: python ferramentas/recortes.py   (precisa de pillow, numpy, opencv-python)"""
import numpy as np, cv2
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent.parent
OUT = R / 'src/assets/provisorio'; TEX = R / 'src/assets/textura'
OUT.mkdir(parents=True, exist_ok=True); TEX.mkdir(parents=True, exist_ok=True)
cartao = np.asarray(Image.open(R / 'referencias/cartao-visita.jpg').convert('RGB')).astype(np.float32)
guia = np.asarray(Image.open(R / 'referencias/guia-cuidados-biojoias.jpg').convert('RGB')).astype(np.float32)

def corta(img, x0, y0, x1, y1): return img[y0:y1, x0:x1].copy()
def grava(a, nome): Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(OUT / nome, quality=95); print(nome, a.shape)

# Fotografias: só recorte, sem ampliar nem retocar.
grava(corta(cartao, 830, 0, 1600, 913), 'abertura-retrato.png')
grava(corta(cartao, 1110, 300, 1470, 745), 'biojoia-amor-perfeito.png')
grava(corta(guia, 546, 948, 900, 1356), 'biojoia-hortensia.png')

def papel_para_alfa(c, corte=.10):
    """Retira a cor do papel e devolve RGBA: sobre papel, o recorte recompõe o original."""
    lum = c.sum(2); papel = np.median(c[lum > np.percentile(lum, 70)], axis=0) + 4
    a = np.clip(1 - (c / papel).min(2), 0, 1)
    a = np.clip((a - corte) / (1 - corte), 0, 1) ** .8
    cor = np.clip((c - (1 - a[..., None]) * papel) / np.maximum(a[..., None], .02), 0, 255)
    return np.dstack([cor, a * 255])
def apaga(im, poli, pena=9):
    m = np.zeros(im.shape[:2], np.float32); cv2.fillPoly(m, [np.array(poli, np.int32)], 1)
    im[..., 3] *= 1 - cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5))), (0, 0), pena / 3); return im

ramo = papel_para_alfa(corta(cartao, 0, 0, 240, 513))
apaga(ramo, [(196, 128), (240, 128), (240, 513), (196, 513)], 6)
ramo[-14:, :, 3] *= np.linspace(1, 0, 14)[:, None]
ramo[:, -26:, 3] *= np.linspace(1, 0, 26)
grava(ramo, 'ramo-folhas.png')
musgo = papel_para_alfa(corta(cartao, 0, 536, 350, 913))
apaga(musgo, [(180, 0), (350, 0), (350, 245), (262, 245), (262, 40), (180, 40)], 6)
musgo[:12, :, 3] *= np.linspace(0, 1, 12)[:, None]; musgo[:, -14:, 3] *= np.linspace(1, 0, 14)
grava(musgo, 'musgo.png')

# Flor seca: silhueta por GrabCut, sem a sombra original (a sombra é feita em CSS).
f = corta(cartao, 704, 10, 926, 226); u8 = f.astype(np.uint8)[..., ::-1].copy()
m = np.full(f.shape[:2], cv2.GC_PR_BGD, np.uint8)
m[(f.max(2) - f.min(2) < 75) & (f.mean(2) < 160)] = cv2.GC_PR_FGD
m[f.mean(2) > 195] = cv2.GC_BGD; m[:4] = m[-4:] = 0; m[:, :4] = m[:, -4:] = 0
cv2.grabCut(u8, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
s = ((m == 1) | (m == 3)).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(s); s = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
ct, _ = cv2.findContours(s, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(s, ct, -1, 1, -1)   # tapa o miolo
s = cv2.morphologyEx(s, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
al = np.clip((cv2.GaussianBlur(s.astype(np.float32), (0, 0), 1.1) - .35) / .5, 0, 1)
grava(np.dstack([f, al * 255]), 'flor-seca.png')

# Logo: máscara a preto e branco 6x, para vetorizar em ferramentas/logo.mjs
g = cv2.cvtColor(corta(cartao, 192, 135, 760, 332).astype(np.uint8), cv2.COLOR_RGB2GRAY)
g = cv2.resize(g, None, fx=6, fy=6, interpolation=cv2.INTER_LANCZOS4)
b = (cv2.GaussianBlur(g, (0, 0), 2.2) < 105).astype(np.uint8)
n, lab, st, cen = cv2.connectedComponentsWithStats(b)
letras = np.zeros_like(b); folha = np.zeros_like(b)
for i in range(1, n):
    x, y, w, h, area = st[i]
    if area < 30: continue
    if x > 170 * 6: 
        if not (y > 172 * 6) and x < 535 * 6: letras[lab == i] = 1      # exclui assinatura e pétala
    else: folha[lab == i] = 1
# A barra do T atravessa a folha: separa-se numa vertical para poder animar as duas partes.
corte = 163 * 6; letras[:, corte:] |= folha[:, corte:]; folha[:, corte:] = 0
import tempfile; T = Path(tempfile.gettempdir())
for nome, k in (('folha', folha), ('letras', letras)): Image.fromarray((1 - k) * 255).save(T / f'thilia-{nome}.png')

# Papel: ruído periódico (FFT) => mosaico sem costuras
rng = np.random.default_rng(7); N = 768
def ruido(exp, ax=1., ay=1.):
    fx, fy = np.meshgrid(np.fft.fftfreq(N) * N * ax, np.fft.fftfreq(N) * N * ay)
    r = np.hypot(fx, fy); r[0, 0] = 1e9
    z = np.fft.ifft2(np.fft.fft2(rng.normal(size=(N, N))) / r ** exp).real; return z / z.std()
base = np.array([242, 218, 190], np.float32)
v = 3.0 * ruido(1.5) + 1.5 * ruido(.6) + 1.0 * ruido(.9, .25, 1) + 1.0 * ruido(.9, 1, .25)
p = base + v[..., None] * np.array([.8, .95, 1.2])
fib = np.zeros((N, N), np.float32)
for _ in range(260):   # fibras curtas
    x, y = rng.uniform(0, N, 2); a = rng.uniform(0, 6.28); L = rng.uniform(6, 26); k = rng.uniform(-.04, .04); pts = []
    for t in np.arange(0, L, 2): pts.append((x, y)); x += 2 * np.cos(a); y += 2 * np.sin(a); a += k
    for dx in (-N, 0, N):
        for dy in (-N, 0, N): cv2.polylines(fib, [np.int32(np.array(pts) * 8 + [dx * 8, dy * 8])], False, float(rng.uniform(.3, 1)), 1, cv2.LINE_AA, 3)
p -= fib[..., None] * np.array([10, 13, 16])
Image.fromarray(np.clip(p, 0, 255).astype(np.uint8)).save(TEX / 'papel.webp', quality=93, method=6)
# Tecido verde-floresta
v = 1.6 * ruido(1.7) + .9 * ruido(.5) ; t = np.array([35, 38, 25], np.float32) + v[..., None] * np.array([1.5, 1.7, 1.2])
Image.fromarray(np.clip(t, 0, 255).astype(np.uint8)).save(TEX / 'floresta.webp', quality=92, method=6)
