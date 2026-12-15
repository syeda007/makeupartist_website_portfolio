"""
The site's photo edit: one gentle, consistent look for every portfolio photo.

- takes out most of the colour cast from yellow walls and tube lights
- a touch of warmth for skin
- stretches the tones (ignoring the brightest/darkest 0.5%) for clean blacks and whites
- slightly lifts the shadows so hair and dark outfits keep their detail
- a little extra contrast and colour, then fine sharpening for jewellery and lashes

It is blended at STRENGTH with the original so faces never look processed. It does not smooth skin or change the
makeup: clients should see the real work.
"""
from PIL import Image, ImageEnhance, ImageFilter, ImageOps, ImageStat

STRENGTH = 0.8


def grade(im):
    im = im.convert('RGB')
    original = im
    r, g, b = ImageStat.Stat(im).mean
    avg = (r + g + b) / 3
    gains = [(avg / max(c, 1)) ** 0.5 for c in (r, g, b)]
    gains[0] *= 1.02
    gains[2] *= 0.98
    im = Image.merge('RGB', [ch.point(lambda v, k=k: min(255, int(v * k + 0.5)))
                             for ch, k in zip(im.split(), gains)])
    im = ImageOps.autocontrast(im, cutoff=0.5, preserve_tone=True)
    lut = [min(255, int(255 * ((v / 255) ** 0.96) + 0.5)) for v in range(256)]
    im = im.point(lut * 3)
    im = ImageEnhance.Contrast(im).enhance(1.05)
    im = ImageEnhance.Color(im).enhance(1.08)
    im = Image.blend(original, im, STRENGTH)
    return im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=50, threshold=3))
