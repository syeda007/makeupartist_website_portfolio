# Misba Quadri — Makeup Artist Portfolio

A plain HTML/CSS/JS site. No build step: open `index.html` in a browser, or push to GitHub Pages.

## Adding new client photos

**The easy way (recommended)**

1. Run `python tools/add_photos.py` once. It creates an `add-photos/` folder with one folder per category:
   `bridal`, `party`, `hair`, `closeup`, `professional`.
2. Drop the photos into the right folder.
3. Run `python tools/add_photos.py` again. It resizes and compresses each photo, makes a thumbnail,
   and adds it to the gallery.
4. Open `js/gallery.js` and give the new photos a proper `title` and `alt` description
   (for example *"Bride in a red lehenga with gold jewellery"*). Good descriptions help Google show the photos.
5. To put a photo on the home page under "Selected work", add `featured: true` to its line.

Needs Python with Pillow (`pip install pillow`).

**Tips for photos that look premium**

- Portrait (vertical) photos look best.
- Plain background, window light or a ring light, face filling most of the frame.
- No stickers, emojis, text or phone screenshots.
- Use the same edit (brightness/warmth) on every photo so the gallery feels consistent.

## Photo editing

Every portfolio photo gets the same gentle lighting edit (colour cast, brightness, contrast, a little sharpening).
`add_photos.py` does it automatically. To redo all photos, for example after changing the edit in
`tools/photo_grade.py`, run `python tools/grade_photos.py`. Untouched originals are kept in `photo-originals/`
(not uploaded to GitHub, so keep a backup of that folder).

## Moving parts

- `js/arc-gallery.js`: the sliding "Selected work" strip on the home page (photos marked `featured: true`).
- `js/card-carousel.js`: the fanned card decks on the Portfolio and About pages.
- `js/service-stack.js`: the 3D card stack at the top of the Services page. Its photos are chosen in `PHOTOS` at the
  top of the file; names, prices and text come from the service rows on the page.

The home page strip needs the site to be served from a web address (GitHub Pages, or `python -m http.server`
locally). Opened straight from disk it shows the normal photo grid instead.

## Things to update

- **Website address:** the site currently uses `https://syeda007.github.io/makeupartist_website_portfolio/`
  in the `<head>` of every page, in `sitemap.xml` and in `robots.txt`. If you move to your own domain, search and replace it.
- **Photo of Misba:** `about.html` uses a client photo in the header. Replace it with a photo of Misba.
- **Prices** are in `index.html` and `services.html`.
