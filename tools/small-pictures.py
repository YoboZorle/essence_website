"""Makes the small copies of every picture that phones load (img/240, img/480 and img/800), and prints the size of each picture.

Run it after adding or replacing a photo in img:  python3 tools/small-pictures.py
It needs Pillow:  pip install pillow
The rule for which copies exist is the same as SMALL_COPIES in js/core/components.js."""
from pathlib import Path

from PIL import Image

FOLDER = Path(__file__).resolve().parent.parent / "img"

for source in sorted(FOLDER.glob("*.webp")):
    picture = Image.open(source)
    print(f"{source.stem}: [{picture.width}, {picture.height}],")
    for width in (240, 480, 800):
        if width > picture.width * 0.8:
            continue
        copy = FOLDER / str(width) / source.name
        copy.parent.mkdir(exist_ok=True)
        height = round(picture.height * width / picture.width)
        picture.resize((width, height), Image.LANCZOS).save(copy, quality=72, alpha_quality=85, method=6)
