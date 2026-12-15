"""
Apply the site's photo edit (tools/photo_grade.py) to every photo in images/work/.

The untouched photos are kept in photo-originals/ the first time this runs, and every run starts from those, so
running it again (for example after changing the edit) never edits a photo twice.

    python tools/grade_photos.py

Needs Pillow:  pip install pillow
"""
import os
import shutil

from PIL import Image

from photo_grade import grade

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORK = os.path.join(ROOT, 'images', 'work')
THUMBS = os.path.join(WORK, 'thumbs')
ORIGINALS = os.path.join(ROOT, 'photo-originals')


def main():
    os.makedirs(ORIGINALS, exist_ok=True)
    names = sorted(f for f in os.listdir(WORK) if f.lower().endswith('.jpg'))
    for name in names:
        kept = os.path.join(ORIGINALS, name)
        if not os.path.exists(kept):
            shutil.copy2(os.path.join(WORK, name), kept)
        im = grade(Image.open(kept))
        im.save(os.path.join(WORK, name), 'JPEG', quality=82, optimize=True, progressive=True)
        thumb = im.copy()
        thumb.thumbnail((720, 720), Image.LANCZOS)
        thumb.save(os.path.join(THUMBS, name), 'JPEG', quality=78, optimize=True, progressive=True)
        print('edited', name)
    print(f'\n{len(names)} photo(s) edited. Originals are in photo-originals/.')


if __name__ == '__main__':
    main()
