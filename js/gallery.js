/* =========================================
   PORTFOLIO PHOTOS
   -----------------------------------------
   Every photo on the site comes from this list.
   To add a photo:
     1. Put the full-size file in images/work/ and a smaller copy in images/work/thumbs/
        (tools/add_photos.py does both for you and adds the line below automatically).
     2. Add one line here. Photos show in the same order as this list.

   category: bridal | party | hair | closeup | professional
   featured: true  -> also shown in "Selected Work" on the home page
   size:     [width, height] of the thumbnail (optional, stops the page jumping while loading)
   ========================================= */

const CATEGORIES = {
  bridal:       'Bridal',
  party:        'Party & Festive',
  hair:         'Hair',
  closeup:      'Eye Close-ups',
  professional: 'Professional'
};

const GALLERY = [
  { file: 'bride-green-lehenga',          category: 'bridal',       title: 'Green & gold bridal',        alt: 'Bride in a green lehenga with jhoomar and pearl jewellery, soft pink eye makeup', size: [324, 720], featured: true },
  { file: 'bride-silk-saree-curls',       category: 'bridal',       title: 'Silk saree bride',           alt: 'Bride in an orange and green silk saree with soft curls, maang tikka and rose-gold eyes', size: [574, 720], featured: true },
  { file: 'bride-red-lehenga',            category: 'bridal',       title: 'Red bridal lehenga',         alt: 'Bride in a red and gold lehenga with layered necklaces, maang tikka and mehendi', size: [540, 720], featured: true },
  { file: 'hair-jasmine-bun',             category: 'hair',         title: 'Jasmine bun, front & back',  alt: 'Low bun wrapped in jasmine with a pearl hair brooch, shown from the back and front', size: [719, 720], featured: true },
  { file: 'wedding-couple-stage',         category: 'bridal',       title: 'Wedding day',                alt: 'Bride and groom on a flower-decorated wedding stage wearing garlands', size: [480, 720], featured: true },
  { file: 'bride-emerald-dupatta',        category: 'bridal',       title: 'Emerald bridal',             alt: 'Bride in an emerald green dupatta with heavy gold jewellery and nose ring', size: [324, 720], featured: true },
  { file: 'party-silver-sequin-saree',    category: 'party',        title: 'Silver sequin saree',        alt: 'Woman in a silver sequin saree with soft curls, maang tikka and pink eye makeup', size: [324, 720], featured: true },
  { file: 'bride-church-gown',            category: 'bridal',       title: 'Church wedding',             alt: 'Bride in a blush lace gown walking down a church aisle', size: [481, 720], featured: true },
  { file: 'eyes-gold-glitter',            category: 'closeup',      title: 'Gold glitter lids',          alt: 'Close-up of gold glitter eyeshadow with winged liner and full lashes', size: [720, 394], featured: true },
  { file: 'bride-blue-saree-temple-gold', category: 'bridal',       title: 'Temple jewellery bride',     alt: 'Bride in a blue silk saree with gold temple jewellery and a gold waist belt', size: [332, 720] },
  { file: 'hair-floral-braid',            category: 'hair',         title: 'Floral bridal braid',        alt: 'Back view of a long braid decorated with roses and gold accents', size: [324, 720] },
  { file: 'reception-couple-flower-wall', category: 'bridal',       title: 'Reception look',             alt: 'Couple at their reception in front of a rose flower wall, bride in a silk saree', size: [480, 720] },
  { file: 'party-black-sequin-curls',     category: 'party',        title: 'Evening curls',              alt: 'Smiling woman with voluminous curls in a black sequin blouse', size: [322, 720] },
  { file: 'bride-traditional-jasmine',    category: 'bridal',       title: 'Traditional bride',          alt: 'Bride with matha patti, jasmine in her braid and layered gold necklaces', size: [483, 572] },
  { file: 'mehendi-teal-dupatta',         category: 'party',        title: 'Mehendi look',               alt: 'Woman in a teal dupatta with mehendi hands, berry lips and pink eye makeup', size: [403, 720] },
  { file: 'hair-flower-pin-bun',          category: 'hair',         title: 'Bun with flower pins',       alt: 'Textured low bun finished with small crystal flower pins', size: [536, 720] },
  { file: 'wedding-ceremony-couple',      category: 'bridal',       title: 'Wedding rituals',            alt: 'Bride and groom seated together during the wedding ceremony', size: [480, 720] },
  { file: 'party-two-day-looks',          category: 'party',        title: 'Two days, two looks',        alt: 'The same client in a pink gown and a navy gown on two days of a celebration', size: [540, 720] },
  { file: 'eyes-colour-play',             category: 'closeup',      title: 'Colour play',                alt: 'Close-up of a gold, blue and pink eye look with winged liner', size: [720, 462] },
  { file: 'party-side-swept-curls',       category: 'party',        title: 'Side-swept curls',           alt: 'Side profile of long side-swept curls with soft party makeup', size: [404, 720] },
  { file: 'reception-couple-blue-suit',   category: 'bridal',       title: 'Reception portrait',         alt: 'Bride in a purple silk saree with her groom in a blue suit at the reception', size: [720, 480] },
  { file: 'party-family-function',        category: 'party',        title: 'Family function',            alt: 'Two women dressed for a family function, one in a purple saree and one in a lehenga', size: [324, 720] },
  { file: 'bride-red-dupatta-closeup',    category: 'closeup',      title: 'Bridal eyes',                alt: 'Close-up of a bride in a red dupatta with gold and red eye makeup', size: [718, 404] },
  { file: 'party-purple-silk-saree',      category: 'party',        title: 'Silk saree look',            alt: 'Woman in a purple and gold silk saree with fresh, natural makeup', size: [411, 720] },
  { file: 'professional-blazer-portrait', category: 'professional', title: 'Professional portrait',      alt: 'Woman in a black blazer with polished everyday makeup, outdoors', size: [658, 720] },
  { file: 'party-group-silk-sarees',      category: 'party',        title: 'Group booking',              alt: 'Three women in silk sarees with makeup done for a family function', size: [707, 398] },
  { file: 'eyes-purple-glitter',          category: 'closeup',      title: 'Purple glitter, in progress', alt: 'Purple glitter eyeshadow being applied, next to the finished eye', size: [720, 405] },
  { file: 'party-maang-tikka-glow',       category: 'party',        title: 'Festive glow',               alt: 'Smiling woman with a maang tikka and warm bronze eye makeup', size: [720, 405] },
  { file: 'professional-blazer-full',     category: 'professional', title: 'Corporate look',             alt: 'Woman in a black blazer suit with natural, camera-ready makeup', size: [634, 720] },
  { file: 'bridal-blush-lehenga-fairy-lights', category: 'bridal', title: 'Blush bride, golden hour', alt: 'Smiling bride in a blush pink lehenga and sheer dupatta with a kundan necklace and nath, under fairy lights', size: [720, 480], featured: true },
  { file: 'bridal-blush-lehenga-garden', category: 'bridal', title: 'Blush bride in the garden', alt: 'Bride in a pastel pink embroidered lehenga with soft waves, maang tikka and nath, in a garden', size: [480, 720], featured: true },
  { file: 'bridal-blush-lehenga-seated', category: 'bridal', title: 'Blush lehenga portrait', alt: 'Bride seated in a blush lehenga with elephant and peacock embroidery, soft curls and a kundan necklace', size: [480, 720], featured: true },
  { file: 'bridal-blush-lehenga-stage', category: 'bridal', title: 'Outdoor wedding entry', alt: 'Bride in a blush pink lehenga walking onto a flower-decorated outdoor wedding stage', size: [480, 720], featured: true },
  { file: 'bridal-rose-dupatta-pink-glitter', category: 'bridal', title: 'Rose glitter bride', alt: 'Bride in a rose pink dupatta with pink glitter eyeshadow, soft waves and a gold maang tikka', size: [540, 720], featured: true },
  { file: 'party-pink-kurta-choker-glow', category: 'party', title: 'Pink festive glow', alt: 'Woman in a pink embroidered kurta with a kundan choker, pink eyes and a dewy highlight', size: [405, 720] },
  { file: 'party-pink-kurta-choker-portrait', category: 'party', title: 'Kundan & pink', alt: 'Close portrait with pink eye makeup, berry lips, a kundan choker and pearl ear chains', size: [405, 720] },
  { file: 'party-pink-kurta-choker', category: 'party', title: 'Festive pink look', alt: 'Woman in a pink kurta with layered necklaces, maang tikka and soft pink eye makeup', size: [405, 720] },
  { file: 'party-plum-velvet-lehenga-closeup', category: 'party', title: 'Plum velvet look', alt: 'Woman in a plum velvet lehenga with copper and teal eye makeup and loose curls', size: [540, 720] },
  { file: 'party-plum-velvet-lehenga', category: 'party', title: 'Plum velvet lehenga', alt: 'Woman in a plum velvet lehenga with jhumkas, curled hair and mehendi hands holding a clutch', size: [540, 720] },
  { file: 'party-teal-velvet-dupatta-closeup', category: 'party', title: 'Teal & gold', alt: 'Close-up of teal and pink eye makeup with berry lips, a teal velvet dupatta and gold maang tikka', size: [404, 720] },
  { file: 'party-teal-velvet-dupatta', category: 'party', title: 'Teal velvet look', alt: 'Woman in a teal velvet dupatta with side-swept curls, green maang tikka and colourful eye makeup', size: [404, 720] },
  { file: 'hair-curled-bun-brooch', category: 'hair', title: 'Curled bun with brooch', alt: 'Back view of a curled low bun finished with a gold and pearl hair brooch', size: [405, 720] },
  { file: 'hair-half-up-lotus-pins', category: 'hair', title: 'Half-up with lotus pins', alt: 'Back view of a half-up twist with crossed pins, crystal lotus hair pins and soft curls', size: [540, 720] },
  { file: 'hair-messy-bun-crystal-pins', category: 'hair', title: 'Messy bun, crystal pins', alt: 'Back view of a textured messy bun with loose face-framing strands and crystal hair pins', size: [540, 720] },
  { file: 'closeup-berry-cut-crease-in-progress', category: 'closeup', title: 'Berry cut crease, in progress', alt: 'Eyeliner being applied over a berry and gold glitter cut-crease eye look', size: [405, 720] },
  // ADD NEW PHOTOS ABOVE THIS LINE
];
