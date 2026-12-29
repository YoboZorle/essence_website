"""Makes the small copies of every picture that phones load (img/240, img/480 and img/800), and prints the size of each picture.

Run it after adding or replacing a photo in img:  python3 tools/small-pictures.py
It needs Pillow:  pip install pillow
The rule for which copies exist is the same as SMALL_COPIES in js/core/components.js."""
from pathlib import Path

from PIL import Image

FOLDER = Path(__file__).resolve().parent.parent / "img"

for source in sorted(FOLDER.glob("*.webp")):
    picture = Image.open(source)
    name, _, version = source.stem.partition(".v")
    print(f"{name}: [{picture.width}, {picture.height}{version and ', ' + version}],")
    for width in (240, 480, 800):
        if width > picture.width * 0.8:
            continue
        copy = FOLDER / str(width) / source.name
        copy.parent.mkdir(exist_ok=True)
        height = round(picture.height * width / picture.width)
        picture.resize((width, height), Image.LANCZOS).save(copy, quality=72, alpha_quality=85, method=6)

# WhatsApp and social media do not all read .webp, so each product also gets a .jpg for link previews
share = FOLDER / "share"
share.mkdir(exist_ok=True)
for source in sorted(FOLDER.glob("p_*.webp")):
    picture = Image.open(source).convert("RGB")
    picture.thumbnail((640, 768), Image.LANCZOS)
    picture.save(share / f"{source.stem[2:].partition('.v')[0]}.jpg", quality=76, optimize=True, progressive=True)
