export const HERO_ARTWORK_REVISION = 8;
export const CAPS_HERO_SLIDE_ID = 'approved-hero-caps';
export const STREETWEAR_HERO_SLIDE_ID = 'approved-hero-streetwear';

export function getCapsHeroOrder(slides: { id: string; order?: number }[]) {
  const streetwearOrder = slides.find(({ id }) => id === STREETWEAR_HERO_SLIDE_ID)?.order ?? 2;
  const nextOrder = slides.reduce((next, { order }) => (
    typeof order === 'number' && order > streetwearOrder ? Math.min(next, order) : next
  ), streetwearOrder + 1);
  return (streetwearOrder + nextOrder) / 2;
}

export const approvedHeroArtwork = [
  {
    id: 'approved-hero-sportswear',
    image: '/media/hero/sportswear-mobile-hd-v2.webp',
    imageDesktop: '/media/hero/sportswear-desktop-hd-v2.webp',
    imagePosition: '65% 50%',
    alt: 'Two runners in cobalt and off-white performance tops on an indoor track',
    title: 'Built to Move',
    subtitle: 'SPORTSWEAR · PERFORMANCE FABRICS',
    linkType: 'Custom URL',
    customUrl: '/viewproducts',
    buttonText: 'View products',
    order: 1,
  },
  {
    id: STREETWEAR_HERO_SLIDE_ID,
    image: '/media/hero/streetwear-mobile-hd-v2.webp',
    imageDesktop: '/media/hero/streetwear-desktop-hd-v2.webp',
    imagePosition: '64% 50%',
    alt: 'A model in a washed charcoal hoodie and olive cargo trousers beside a concrete wall',
    title: 'Street Ready',
    subtitle: 'STREETWEAR · HOODIES & CARGOS',
    linkType: 'Custom URL',
    customUrl: '/viewproducts',
    buttonText: 'View products',
    order: 2,
  },
  {
    id: CAPS_HERO_SLIDE_ID,
    image: '/media/hero/caps-mobile-hd.webp',
    imageDesktop: '/media/hero/caps-desktop-hd.webp',
    imagePosition: '58% 50%',
    alt: 'An editorial display of caps, knit beanies, and a bucket hat on dark studio plinths',
    title: 'Caps & Beanies',
    subtitle: '',
    linkType: 'Custom URL',
    customUrl: '/viewproducts',
    buttonText: 'View products',
    order: 2.5,
  },
  {
    id: 'approved-hero-tshirts',
    image: '/media/hero/premium-tshirts-mobile-hd.webp',
    imageDesktop: '/media/hero/premium-tshirts-desktop-hd.webp',
    imagePosition: '54% 50%',
    alt: 'An off-white heavyweight T-shirt displayed against a charcoal studio wall',
    title: 'Premium T-Shirts',
    subtitle: 'HEAVYWEIGHT COTTON · CLEAN FINISHING',
    linkType: 'Custom URL',
    customUrl: '/viewproducts',
    buttonText: 'View products',
    order: 3,
  },
  {
    id: 'approved-hero-stitching',
    image: '/media/hero/stitching-mobile-machinist.webp',
    imageDesktop: '/media/hero/stitching-desktop-machinist.webp',
    imagePosition: '57% 50%',
    alt: 'A male garment machinist guiding a navy seam through an industrial sewing machine',
    title: 'Stitch by Stitch',
    subtitle: 'IN-HOUSE PRODUCTION · SAMPLE TO BULK',
    linkType: 'Custom URL',
    customUrl: '/work/stitching',
    buttonText: 'See the stitching process',
    order: 4,
  },
  {
    id: 'approved-hero-packing',
    image: '/media/hero/packing-mobile-hd.webp',
    imageDesktop: '/media/hero/packing-desktop-hd.webp',
    imagePosition: '60% 50%',
    alt: 'Hands placing a folded cream sweatshirt in a black apparel box on a packing bench',
    title: 'Ready to Ship',
    subtitle: 'PACKING · GLOBAL DELIVERY',
    linkType: 'Custom URL',
    customUrl: '/work/packing',
    buttonText: 'See the packing process',
    order: 5,
  },
] as const;

export const approvedHeroDisplay = {
  visible: true,
  useMobileImage: true,
  useDesktopImage: true,
  mobileImageFit: 'cover',
  desktopImageFit: 'cover',
  imageZoom: 1,
  desktopImageZoom: 1,
  mobileImageZoom: 1,
  imageZoomOrigin: 'center',
} as const;

export function isApprovedHeroArtworkId(id: string) {
  return approvedHeroArtwork.some((slide) => slide.id === id);
}

export function approvedHeroImageFields(slide: {
  image: string;
  imageDesktop: string;
  alt: string;
  imagePosition?: string;
}) {
  return {
    image: slide.image,
    imageDesktop: slide.imageDesktop,
    alt: slide.alt,
    mobileImageFit: approvedHeroDisplay.mobileImageFit,
    desktopImageFit: approvedHeroDisplay.desktopImageFit,
    useMobileImage: approvedHeroDisplay.useMobileImage,
    useDesktopImage: approvedHeroDisplay.useDesktopImage,
    imagePosition: slide.imagePosition ?? 'center',
    imageZoom: approvedHeroDisplay.imageZoom,
    desktopImageZoom: approvedHeroDisplay.desktopImageZoom,
    mobileImageZoom: approvedHeroDisplay.mobileImageZoom,
    imageZoomOrigin: approvedHeroDisplay.imageZoomOrigin,
  };
}

export function isPreviousHeroArtwork(revision: unknown) {
  return typeof revision === 'number' && revision >= 2 && revision < HERO_ARTWORK_REVISION;
}

export function needsApprovedHeroImageUpdate(id: string, revision: unknown) {
  return revision !== HERO_ARTWORK_REVISION && revision !== 7
    && (revision !== 6 || id === 'approved-hero-stitching');
}
