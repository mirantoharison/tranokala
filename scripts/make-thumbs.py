"""Vignettes des captures : public/shots/<projet>/thumbs/<capture>.webp, 480 px de large au plus.

Pourquoi : les cartes de l'accueil et la grille des captures s'affichent en ~200 px ; charger les
captures en taille réelle (880 px et plus) coûtait ~260 Ko de trop sur mobile (audit Lighthouse).
La visionneuse, elle, garde l'image d'origine.

Usage : python scripts/make-thumbs.py   (à relancer après l'ajout ou la retouche d'une capture).
Dépendance : Pillow (pip install pillow).
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "public" / "shots"
# 480 px : deux fois la plus grande vignette affichée (~240 px), net sur un écran haute densité.
MAX_WIDTH = 480
QUALITY = 78

for source in sorted(SHOTS.glob("*/*.webp")):
    target = source.parent / "thumbs" / source.name
    target.parent.mkdir(exist_ok=True)
    with Image.open(source) as image:
        if image.width > MAX_WIDTH:
            height = round(image.height * MAX_WIDTH / image.width)
            image = image.resize((MAX_WIDTH, height), Image.LANCZOS)
        image.save(target, "WEBP", quality=QUALITY, method=6)
    print(f"{target.relative_to(ROOT)}  {source.stat().st_size // 1024} Ko -> {target.stat().st_size // 1024} Ko")
