"""Genera los íconos de la app web instalable (PWA) en pwa/icons/.

Uso (desde mobile/):  python3 scripts/make-icons.py
Requiere Pillow. Dibuja glifos de Ionicons, la misma fuente de íconos que usa la app.
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
IONICONS = ROOT / 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons'
GLYPHS = json.loads((IONICONS / 'glyphmaps/Ionicons.json').read_text())
FONT = IONICONS / 'Fonts/Ionicons.ttf'

# Para otra versión de la app: cambia el degradado, el glifo de Ionicons y su color.
# `accent` agrega un glifo pequeño arriba a la derecha, por ejemplo ('heart', '#79a98a').
ICON = {'gradient': ('#6366f1', '#312e81'), 'glyph': 'wallet', 'color': '#ffffff', 'accent': None}

# Tamaño -> (nombre, fracción del lado que ocupa el glifo). El "maskable" deja margen para
# que Android lo recorte en círculo sin cortar el dibujo.
SIZES = [
    (180, 'apple-touch-icon.png', 0.56),
    (192, 'icon-192.png', 0.56),
    (512, 'icon-512.png', 0.56),
    (512, 'icon-maskable-512.png', 0.44),
    (64, 'favicon.png', 0.62),
]


def hex_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def gradient(size, a, b):
    """Degradado diagonal de a (arriba izquierda) a b (abajo derecha)."""
    a, b = hex_rgb(a), hex_rgb(b)
    img = Image.new('RGB', (size, size))
    px = img.load()
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * (size - 1))
            px[x, y] = tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
    return img


def glyph(draw, name, size, center, color):
    font = ImageFont.truetype(str(FONT), size)
    draw.text(center, chr(GLYPHS[name]), font=font, fill=color, anchor='mm')


def render(icon, size, fraction):
    # Se dibuja a 4x y se reduce, para bordes suaves.
    big = size * 4
    img = gradient(big, *icon['gradient'])
    draw = ImageDraw.Draw(img)
    g = round(big * fraction)
    glyph(draw, icon['glyph'], g, (big / 2, big / 2), icon['color'])
    if icon['accent']:
        name, color = icon['accent']
        a = round(g * 0.42)
        cx, cy = big / 2 + g * 0.36, big / 2 - g * 0.34
        glyph(draw, name, round(a * 1.35), (cx, cy), icon['color'])  # borde claro
        glyph(draw, name, a, (cx, cy), color)
    return img.resize((size, size), Image.LANCZOS)


out = ROOT / 'pwa' / 'icons'
out.mkdir(parents=True, exist_ok=True)
for size, filename, fraction in SIZES:
    render(ICON, size, fraction).save(out / filename, optimize=True)
print(f'Íconos en {out}')
