"""
Add new client photos to the portfolio.

1. Put photos into a folder named after their category inside add-photos/, e.g.
       add-photos/bridal/IMG_2041.jpg
       add-photos/party/IMG_2050.jpg
   Categories: bridal, party, hair, closeup, professional
2. Run from the project folder:   python tools/add_photos.py
3. Each photo is resized and compressed into images/work/ (plus a thumbnail), and a line is
   added to js/gallery.js. Open js/gallery.js afterwards to give each new photo a nicer
   title and description (alt), and move lines up if you want them shown earlier.

Needs Pillow:  pip install pillow
"""
import os
import re
import sys

from PIL import Image, ImageOps

from photo_grade import grade

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INBOX = os.path.join(ROOT, 'add-photos')
WORK = os.path.join(ROOT, 'images', 'work')
THUMBS = os.path.join(WORK, 'thumbs')
ORIGINALS = os.path.join(ROOT, 'photo-originals')
GALLERY_JS = os.path.join(ROOT, 'js', 'gallery.js')
MARKER = '  // ADD NEW PHOTOS ABOVE THIS LINE'

CATEGORIES = {
    'bridal': 'Bridal',
    'party': 'Party & festive',
    'hair': 'Hairstyle',
    'closeup': 'Eye makeup',
    'professional': 'Professional',
}
EXTENSIONS = ('.jpg', '.jpeg', '.png', '.webp')


def slug(text):
    return re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')


def save(im, path, long_edge, quality):
    copy = im.copy()
    copy.thumbnail((long_edge, long_edge), Image.LANCZOS)
    copy.save(path, 'JPEG', quality=quality, optimize=True, progressive=True)
    return copy.size


def main():
    if not os.path.isdir(INBOX):
        os.makedirs(INBOX)
        for cat in CATEGORIES:
            os.makedirs(os.path.join(INBOX, cat), exist_ok=True)
        print('Created add-photos/ with a folder per category. Put photos in, then run this again.')
        return

    with open(GALLERY_JS, encoding='utf-8') as f:
        js = f.read()
    if MARKER not in js:
        sys.exit('Could not find the "ADD NEW PHOTOS ABOVE THIS LINE" comment in js/gallery.js')

    os.makedirs(THUMBS, exist_ok=True)
    os.makedirs(ORIGINALS, exist_ok=True)
    new_lines = []
    for cat, label in CATEGORIES.items():
        folder = os.path.join(INBOX, cat)
        if not os.path.isdir(folder):
            continue
        for name in sorted(os.listdir(folder)):
            if not name.lower().endswith(EXTENSIONS):
                continue
            file = f'{cat}-{slug(os.path.splitext(name)[0])}'
            if f"'{file}'" in js:
                print(f'skip  {cat}/{name} (already added)')
                continue
            im = ImageOps.exif_transpose(Image.open(os.path.join(folder, name))).convert('RGB')
            # Keep an unedited copy (tools/grade_photos.py starts from these), then apply the site's photo edit.
            save(im, os.path.join(ORIGINALS, file + '.jpg'), 1600, 90)
            im = grade(im)
            save(im, os.path.join(WORK, file + '.jpg'), 1600, 82)
            w, h = save(im, os.path.join(THUMBS, file + '.jpg'), 720, 78)
            new_lines.append(
                f"  {{ file: '{file}', category: '{cat}', title: '{label} look', "
                f"alt: '{label} by Misba Quadri', size: [{w}, {h}] }},"
            )
            print(f'added {cat}/{name} -> images/work/{file}.jpg')

    if not new_lines:
        print('No new photos found in add-photos/.')
        return
    js = js.replace(MARKER, '\n'.join(new_lines) + '\n' + MARKER)
    with open(GALLERY_JS, 'w', encoding='utf-8') as f:
        f.write(js)
    print(f'\n{len(new_lines)} photo(s) added to js/gallery.js. You can now empty the add-photos/ folders.')


if __name__ == '__main__':
    main()
