import type { WorkArticle, WorkArticleRoute } from './work-articles';

export const puffPrintingImage = {
  image: '/media/work/puff-printing.webp',
  imageAlt: 'Close-up of raised cream puff ink on burgundy fleece beside a screen-printing frame',
};

export const workCardImages: Record<WorkArticleRoute, Pick<WorkArticle, 'image' | 'mobileImage' | 'imageAlt'>> = {
  sublimation: {
    image: '/media/work/sublimation-desktop.png',
    mobileImage: '/media/work/sublimation-mobile.png',
    imageAlt: 'Illustration of transfer paper and patterned fabric feeding through a sublimation heat press',
  },
  embroidery: {
    image: '/media/work/embroidery.png',
    imageAlt: 'Illustration of an embroidery machine stitching a Z mark onto hooped fabric',
  },
  cutting: {
    image: '/media/work/cutting.png',
    imageAlt: 'Illustration of paper garment patterns laid over fabric on a cutting table',
  },
  stitching: {
    image: '/media/work/stitching.png',
    imageAlt: 'Illustration of an operator guiding a garment seam through an industrial sewing machine',
  },
  'quality-checks': {
    image: '/media/work/quality-checks-sialkot.png',
    imageAlt: 'Illustration of a quality inspector checking the chest measurement of a garment',
  },
  'fabric-selection': {
    image: '/media/work/fabric-selection.png',
    imageAlt: 'Illustration of hands comparing knit and fleece fabric swatches',
  },
  packing: {
    image: '/media/work/packing.png',
    imageAlt: 'Illustration of folded apparel being placed into a kraft shipping box',
  },
  'puff-printing': puffPrintingImage,
};
