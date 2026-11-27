export type WorkArticleRoute = 'sublimation' | 'embroidery' | 'cutting' | 'stitching' | 'quality-checks' | 'fabric-selection' | 'packing' | 'puff-printing';

export type WorkArticle = {
  slug: string;
  route: WorkArticleRoute;
  title: string;
  summary: string;
  image?: string;
  mobileImage?: string;
  imageAlt?: string;
  placeholderColors: readonly [string, string];
};

export const workArticles: WorkArticle[] = [
  {
    slug: 'sublimation-artwork-fabric',
    route: 'sublimation',
    title: 'How sublimation turns artwork into fabric',
    summary: 'We print your design on transfer paper, then heat-press it into the fabric. The color becomes part of the garment, so it stays sharp wash after wash.',
    placeholderColors: ['#3a2f33', '#101012'],
  },
  {
    slug: 'embroidery-stitched-with-care',
    route: 'embroidery',
    title: 'Embroidery, stitched with care',
    summary: 'Your logo is converted into a stitch file and sewn straight into the garment, with thread colors matched to your brand.',
    placeholderColors: ['#3b3532', '#131110'],
  },
  {
    slug: 'consistent-cutting',
    route: 'cutting',
    title: 'Cutting that keeps every size consistent',
    summary: 'Fabric is laid out and cut to exact patterns, so the first piece and the last piece fit the same.',
    placeholderColors: ['#2e3036', '#0f1012'],
  },
  {
    slug: 'stitching-floor',
    route: 'stitching',
    title: 'On the stitching floor',
    summary: 'Skilled operators sew each garment on industrial machines and check every seam as they go.',
    image: '/media/stiching.webp',
    imageAlt: 'Hands guiding dark fabric through an industrial sewing machine',
    placeholderColors: ['#34343a', '#121214'],
  },
  {
    slug: 'hand-checked-before-shipping',
    route: 'quality-checks',
    title: 'Checked by hand before it ships',
    summary: 'Prints, stitching and measurements are inspected at each stage, then once more before packing.',
    placeholderColors: ['#2f3a36', '#0f1211'],
  },
  {
    slug: 'fabric-selection-testing',
    route: 'fabric-selection',
    title: 'Fabric selection and testing',
    summary: 'We choose and test the fabric before production starts, so the finished garment feels right and holds up.',
    placeholderColors: ['#33363a', '#101113'],
  },
  {
    slug: 'branded-packing-worldwide',
    route: 'packing',
    title: 'Packed under your brand, delivered worldwide',
    summary: 'Orders are folded, tagged and packed in your branded boxes, ready for safe export.',
    image: '/media/zateef-delivery.webp',
    imageAlt: 'Branded Zateef International apparel boxes and packed clothing',
    placeholderColors: ['#3a3532', '#121110'],
  },
  {
    slug: 'puff-printing',
    route: 'puff-printing',
    title: 'Puff printing',
    summary: 'See how screen-printed ink rises during curing, and what to check on a hoodie sample before approving production.',
    placeholderColors: ['#682d36', '#260f16'],
  },
];

export function workArticleHref(route: WorkArticleRoute) {
  return `/work/${route}`;
}
