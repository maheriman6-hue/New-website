import { WORK_SUBCATEGORIES, type WorkItem } from './work';
import type { WorkArticleRoute } from './work-articles';

type Sample = WorkItem & { processArticle?: WorkArticleRoute };
type ApparelCategory = keyof typeof WORK_SUBCATEGORIES;

function sample(
  category: ApparelCategory,
  subcategory: string,
  slug: string,
  title: string,
  alt: string,
  process: string,
  description: string,
  processArticle?: WorkArticleRoute,
): Sample {
  const subcategoryLabel = WORK_SUBCATEGORIES[category].find((type) => type.slug === subcategory)?.label;
  return {
    slug,
    title,
    category,
    subcategory,
    subcategoryLabel,
    image: `/media/products/${slug}.webp`,
    alt,
    meta: [category, subcategoryLabel, process].join(' · '),
    description,
    badge: 'Sample concept',
    imageFit: 'contain',
    specs: [{ label: 'Process', value: process }],
    processArticle,
  };
}

const sportswear = sample.bind(null, 'Sportswear');
const streetwear = sample.bind(null, 'Streetwear');

export const productSamples = [
  sportswear('football', 'sublimation-football-jersey', 'Sublimation Football Jersey',
    'Blue football jersey with an all-over geometric pattern', 'Dye sublimation',
    'An all-over design dyed into performance polyester, with room for club colors and player graphics.', 'sublimation'),
  streetwear('hoodies', 'embroidered-hoodie', 'Embroidered Hoodie',
    'Black pullover hoodie with an ivory embroidered chest emblem', 'Embroidery',
    'A fleece pullover with a stitched chest emblem and thread colors matched to the artwork.', 'embroidery'),
  streetwear('hoodies', 'puff-print-hoodie', 'Puff Print Hoodie',
    'Burgundy pullover hoodie with raised white chest artwork', 'Puff printing',
    'Raised ink adds a soft, dimensional finish to bold chest artwork.'),
  sportswear('tracksuits', 'embroidered-tracksuit-jacket', 'Embroidered Tracksuit Jacket',
    'Black zip-up tracksuit jacket with a gold embroidered crest', 'Embroidery',
    'A zip-up warm-up layer with a stitched crest for club or staff kit.', 'embroidery'),
  streetwear('hoodies', 'acid-wash-hoodie', 'Acid Wash Hoodie',
    'Charcoal pullover hoodie with an uneven faded wash', 'Acid wash',
    'A mottled garment wash gives the fleece a faded, worn-in look with variation across the fabric.'),
  streetwear('hoodies', 'sublimation-hoodie', 'Sublimation Hoodie',
    'Blue pullover hoodie with an all-over abstract pattern', 'Dye sublimation',
    'An all-over pattern dyed into polyester panels for artwork across the body, sleeves and hood.', 'sublimation'),
  streetwear('hoodies', 'screen-print-hoodie', 'Screen Print Hoodie',
    'Light gray pullover hoodie with a bold black chest graphic', 'Screen printing',
    'A heavyweight pullover with a high-contrast graphic screen printed across the chest.'),
  sportswear('football', 'embroidered-football-jersey', 'Embroidered Football Jersey',
    'Dark green football jersey with an embroidered crest', 'Embroidery',
    'A football jersey with a stitched club crest on the chest.', 'embroidery'),
  sportswear('baseball', 'embroidered-baseball-jersey', 'Embroidered Baseball Jersey',
    'Cream button-front baseball jersey with navy chest lettering', 'Embroidery',
    'A button-front baseball jersey with stitched team lettering across the chest.', 'embroidery'),
  sportswear('basketball', 'sublimation-basketball-shorts', 'Sublimation Basketball Shorts',
    'Navy basketball shorts with printed graphic accents', 'Dye sublimation',
    'Court shorts with graphic accents dyed into polyester for a smooth finish.', 'sublimation'),
  sportswear('basketball', 'applique-basketball-jersey', 'Appliqué Basketball Jersey',
    'Navy sleeveless basketball jersey with white numbers', 'Stitched appliqué',
    'Cut fabric numbers are stitched onto the jersey to create a layered finish.'),
  sportswear('cricket', 'sublimation-cricket-polo', 'Sublimation Cricket Polo',
    'White cricket polo with navy graphic panels', 'Dye sublimation',
    'A collared performance top with custom graphics dyed into polyester panels.', 'sublimation'),
  sportswear('running', 'heat-transfer-running-singlet', 'Heat Transfer Running Singlet',
    'Coral running singlet with a small silver chest mark', 'Heat transfer',
    'A sleeveless running top with a small heat-applied chest mark.'),
  sportswear('gym-training', 'heat-transfer-training-tee', 'Heat Transfer Training Tee',
    'Burgundy short-sleeve training tee with chest numerals', 'Heat transfer',
    'A training tee with heat-applied numerals or branding for gym and team orders.'),
  streetwear('t-shirts', 'screen-print-tee', 'Screen Print T-Shirt',
    'Ivory heavyweight T-shirt with a large printed chest graphic', 'Screen printing',
    'A heavyweight tee with a screen-printed graphic suited to bold shapes and solid colors.'),
  streetwear('t-shirts', 'embroidered-tee', 'Embroidered T-Shirt',
    'Washed charcoal T-shirt with a small stitched chest emblem', 'Embroidery',
    'A washed tee with a compact embroidered chest emblem.', 'embroidery'),
  streetwear('sweatshirts', 'puff-print-sweatshirt', 'Puff Print Sweatshirt',
    'Cream crewneck sweatshirt with raised navy chest artwork', 'Puff printing',
    'A fleece crewneck with raised ink that brings depth to solid chest graphics.'),
  streetwear('jackets', 'embroidered-coach-jacket', 'Embroidered Coach Jacket',
    'Black coach jacket with an embroidered chest badge', 'Embroidery',
    'A snap-front coach jacket with a stitched chest badge.', 'embroidery'),
  streetwear('joggers', 'embroidered-joggers', 'Embroidered Joggers',
    'Forest green joggers with a small embroidered thigh badge', 'Embroidery',
    'Tapered joggers with an embroidered thigh mark and ribbed cuffs.', 'embroidery'),
  streetwear('caps', 'puff-embroidered-cap', 'Puff Embroidered Cap',
    'Rust six-panel cap with raised embroidered front artwork', '3D puff embroidery',
    'A structured six-panel cap with raised embroidery across the front.', 'embroidery'),
];

const processArticles = new Map(productSamples.map(({ slug, processArticle }) => [slug, processArticle]));

export function getSampleProcessArticle(slug: string) {
  return processArticles.get(slug);
}
