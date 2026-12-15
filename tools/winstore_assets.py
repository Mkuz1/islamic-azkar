"""Microsoft Store (MSIX) tile images for the Windows app, made from store/icon_512.png.

Writes IslamicAzkar/windows/build/appx/: StoreLogo, Square44x44Logo, Square150x150Logo,
Wide310x150Logo, SmallTile and LargeTile (electron-builder's appx target picks them up by name).
The icon fills the small tiles; the larger ones have the icon on its own green (BACK).

    python3 tools/winstore_assets.py
"""
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "IslamicAzkar", "windows", "build", "appx")
ICON = Image.open(os.path.join(ROOT, "store", "icon_512.png")).convert("RGBA")
BACK = ICON.getpixel((4, 4))   # the icon's edge colour, also the appx backgroundColor (#2F402D)

# name: (width, height, share of the tile's height the icon fills)
TILES = {
    "StoreLogo": (50, 50, 1.0),
    "Square44x44Logo": (44, 44, 1.0),
    "SmallTile": (71, 71, 0.8),
    "Square150x150Logo": (150, 150, 0.66),
    "Wide310x150Logo": (310, 150, 0.66),
    "LargeTile": (310, 310, 0.6),
}

os.makedirs(OUT, exist_ok=True)
for name, (w, h, share) in TILES.items():
    s = int(min(w, h) * share)
    tile = Image.new("RGBA", (w, h), BACK)
    tile.alpha_composite(ICON.resize((s, s), Image.LANCZOS), ((w - s) // 2, (h - s) // 2))
    tile.save(os.path.join(OUT, f"{name}.png"))
print("tiles written to", OUT)
