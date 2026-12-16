"""Génère src/portrait.json : ma photo en art ASCII en couleur, affichée dans la page `about`.

Usage : python scripts/make-portrait.py <photo.jpg> [colonnes]
(photo d'origine : celle du CV, sur fond de mur clair.)

Choix non évidents :
- Le mur est retiré par remplissage depuis les bords (couleur claire et sans saturation) : un seuil
  global effaçait aussi la chemise claire. Le remplissage s'arrête aux rayures bleues de la chemise.
- Le contraste est égalisé sur le sujet seul (le mur fausserait l'histogramme).
- Densité = sombre : les cheveux et les lunettes, qui font la ressemblance, deviennent les zones les
  plus pleines. L'inverse (densité = clair) donnait une chemise pleine et un visage illisible.
- Couleur : chaque caractère prend la teinte de la photo, éclaircie pour rester lisible sur fond sombre.
- IMPORTANT : RATIO = chasse d'un caractère / hauteur de ligne à l'affichage (Cascadia Code : 0,586 avec
  line-height = font-size, mesuré dans le navigateur). Le changer déforme le visage.
"""
import collections
import json
import sys
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / 'src' / 'portrait.json'
RATIO = 0.586
PALETTE_SIZE = 40
# Recadrage sur la photo de 480 × 480 du CV : tête, épaules et bras croisés.
CROP = (95, 15, 435, 395)
RAMP = " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$"


def wall_mask(image):
    """Masque du sujet (255) : tout ce que le remplissage du mur depuis les bords n'atteint pas."""
    width, height = image.size
    hsv = image.convert('HSV').load()
    is_wall = lambda x, y: hsv[x, y][1] < 16 and 196 < hsv[x, y][2] < 246
    seen = bytearray(width * height)
    queue = collections.deque([(x, 0) for x in range(width)] + [(0, y) for y in range(height)]
                              + [(width - 1, y) for y in range(height)])
    while queue:
        x, y = queue.popleft()
        if x < 0 or y < 0 or x >= width or y >= height or seen[y * width + x] or not is_wall(x, y):
            continue
        seen[y * width + x] = 1
        queue.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    mask = Image.frombytes('L', (width, height), bytes(0 if v else 255 for v in seen))
    # Lisse les bords : sans ça, des grains isolés du mur restent autour de la silhouette.
    return mask.filter(ImageFilter.MedianFilter(7))


def lift(rgb):
    """Éclaircit les couleurs trop sombres : sur le fond noir du terminal, des cheveux noirs seraient invisibles."""
    import colorsys
    h, l, sat = colorsys.rgb_to_hls(*(c / 255 for c in rgb))
    # Les zones très sombres (cheveux) restent grises : éclaircir leur reflet bleuté les rendait violettes.
    boost = 1.15 if l > 0.3 else 0.3
    l = 0.34 + 0.6 * l
    return '#%02x%02x%02x' % tuple(round(c * 255) for c in colorsys.hls_to_rgb(h, l, min(1, sat * boost)))


def main():
    # Console Windows : forcer l'UTF-8, sinon « écrit » et « × » sortent en caractères cassés.
    sys.stdout.reconfigure(encoding='utf-8')
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    columns = int(sys.argv[2]) if len(sys.argv) > 2 else 90
    photo = Image.open(sys.argv[1]).convert('RGB').crop(CROP)
    mask = wall_mask(photo)
    tones = ImageEnhance.Sharpness(ImageOps.equalize(photo.convert('L'), mask=mask)).enhance(2)
    rows = round(columns * RATIO * photo.height / photo.width)
    small = tones.resize((columns, rows), Image.LANCZOS)
    small_mask = mask.resize((columns, rows), Image.BOX)
    # Couleurs : photo réduite puis limitée à PALETTE_SIZE teintes, pour regrouper les caractères voisins
    # de même couleur en un seul segment (des milliers de <span> sinon).
    colored = ImageEnhance.Color(photo).enhance(1.35).resize((columns, rows), Image.LANCZOS)
    quantized = colored.quantize(colors=PALETTE_SIZE, method=Image.Quantize.MEDIANCUT)
    raw_palette = quantized.getpalette()[:PALETTE_SIZE * 3]
    palette = [lift(raw_palette[i:i + 3]) for i in range(0, len(raw_palette), 3)]
    lines = []
    for y in range(rows):
        segments = []
        for x in range(columns):
            if small_mask.getpixel((x, y)) < 128:
                char, color = ' ', -1
            else:
                # Plancher à 0,1 : même la peau la plus claire garde un point, la silhouette reste lisible.
                darkness = 0.1 + 0.9 * (1 - small.getpixel((x, y)) / 255)
                char, color = RAMP[min(len(RAMP) - 1, int(darkness * (len(RAMP) - 1)))], quantized.getpixel((x, y))
            if segments and segments[-1][0] == color:
                segments[-1][1] += char
            else:
                segments.append([color, char])
        lines.append(segments)
    # IMPORTANT : lignes complètes (espaces compris) : la largeur du bloc = colonnes × chasse,
    # ce qui permet au CSS de calculer la taille de police qui remplit l'écran.
    OUTPUT.write_text(json.dumps({'columns': columns, 'rows': rows, 'palette': palette, 'lines': lines},
                                 ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'Portrait écrit : {OUTPUT} ({columns} × {rows}, {OUTPUT.stat().st_size // 1024} Ko)')


if __name__ == '__main__':
    main()
