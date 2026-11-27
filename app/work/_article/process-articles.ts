import { workArticles } from '@/data/work-articles';
import { embroideryArticle } from './embroidery';
import { detailSizes, type ArticleContent, type ProcessStoryKind } from './types';

type ProcessCopy = Omit<ArticleContent, 'title' | 'lead' | 'photos'>;

const processCopy = {
  cutting: {
    sections: {
      overview: {
        title: 'Reading the cutting layout',
        paragraphs: ['A garment takes its shape at the cutting table. Each pattern piece accounts for the size, seam allowance and direction of the fabric. A panel cut off grain or slightly short can pull a seam out of position when the garment is sewn.'],
      },
      process: {
        title: 'From pattern to bundle',
        steps: [
          ['Check the patterns', 'Confirm the size range and the pieces required for each style. Check notches and seam allowances against the approved sample.'],
          ['Lay out the fabric', 'Align the layers with the required grain or stretch direction and keep the fabric free of folds. Directional prints and pile need a consistent orientation.'],
          ['Cut and mark the panels', 'Follow the pattern outlines and mark the sewing alignment points. Keep any left and right pieces paired.'],
          ['Sort the pieces for sewing', 'Group the panels by style, size and color to make sure matching pieces move together to the stitching floor.'],
        ],
      },
      quality: {
        title: 'Before the bundle leaves',
        checks: ['Key panel dimensions against the pattern', 'Clean edges and correctly placed notches', 'Correct orientation for stretch, pile or directional prints', 'Complete bundles with matching sizes and colors'],
      },
      faq: {
        title: 'Questions',
        questions: [
          ['Can I order several sizes in one design?', 'Yes. Include the size breakdown with your order so we can plan the patterns and quantities for each size.'],
          ['How do you handle a directional print?', 'We plan the layout around the print direction before cutting. If a motif needs to align across a seam, flag that in your artwork or tech pack.'],
        ],
      },
    },
    related: ['stitching', 'fabric-selection'],
  },
  stitching: {
    sections: {
      overview: {
        title: 'At the machine',
        paragraphs: ['Each cut bundle arrives at the sewing floor with the pieces for a garment. Operators assemble them in sequence, following the approved sample for seam placement, hems and topstitching. The stitch type depends on what the seam needs to do. A stretch seam in activewear, for example, needs room to move.'],
      },
      process: {
        title: 'Follow the seam',
        steps: [
          ['Match panels and trims', 'Check the bundle against the style and size before joining any pieces. Keep left and right pieces in their correct positions.'],
          ['Set up the seam', 'Choose the stitch and thread for the construction and check the machine settings on the fabric.'],
          ['Assemble the garment', 'Join the panels in order, aligning notches and keeping the seam allowance consistent. Add hems, fastenings and labels where the style calls for them.'],
          ['Finish and inspect', 'Trim loose threads and check seams and stress points before moving the garment to finishing.'],
        ],
      },
      quality: {
        title: 'On the finished garment',
        checks: ['Seams lie flat without puckering or twisting', 'No skipped stitches, loose thread or open seams', 'Matching seam intersections and even hems', 'Reinforcement at stress points where specified'],
      },
      faq: {
        title: 'Questions',
        questions: [
          ['Can I specify a seam or stitch?', 'Include seam references or close-up photos in your tech pack. We can review the construction with you during sampling.'],
          ['What changes for stretch fabrics?', 'Needle, thread and stitch choice depend on the fabric and how much the seam needs to extend. The sample lets you check the seam and fit together.'],
        ],
      },
    },
    related: ['quality-checks', 'cutting'],
  },
  'quality-checks': {
    sections: {
      overview: {
        title: 'The inspection reference',
        paragraphs: ['The approved sample and your specifications give the inspection team a reference for the order. A color concern is easiest to investigate before assembly, while issues such as seam finish and completed measurements can be checked on the finished garment.'],
      },
      process: {
        title: 'Inside an inspection',
        steps: [
          ['Confirm the reference', 'Review the approved sample, measurement chart and decoration placement before inspection.'],
          ['Inspect artwork and construction', 'Look at print edges, embroidery outlines, seam finish and any visible fabric marks. Check that trims suit the approved design.'],
          ['Check measurements and labels', 'Measure the garment at the points listed in the spec and confirm the size and brand labels match the order.'],
          ['Set aside items that need attention', 'Flag issues before packing so affected pieces can be reviewed and checked again after correction.'],
        ],
      },
      quality: {
        title: 'The four checkpoints',
      },
      faq: {
        title: 'Questions',
        questions: [
          ['Can I send my own quality checklist?', 'Yes. Share the measurement points, tolerances and details that matter to your order before sampling.'],
          ['Why do you need an approved sample?', 'A sample gives both teams the same reference for fit, decoration and finish before production begins.'],
        ],
      },
    },
    related: ['packing', 'stitching'],
  },
  'fabric-selection': {
    sections: {
      overview: {
        title: 'Compare the fabrics',
        paragraphs: ['Fabric affects how a garment drapes, stretches and feels on the body. We start with how the garment will be used, then compare weight, construction and fiber content. Decoration matters too. Sublimation, for instance, calls for a fabric with enough polyester to take the dye.'],
      },
      process: {
        title: 'From swatch to approval',
        steps: [
          ['Define the garment requirements', 'Share its purpose, target feel, weight and any performance or care requirements.'],
          ['Compare suitable fabrics', 'Review swatches for hand feel, opacity, stretch and drape. Check how the material works with the planned decoration.'],
          ['Check the fabric in a sample', 'Make a sample to see how the material behaves when it is cut, sewn and worn. Discuss wash or performance requirements where relevant.'],
          ['Confirm the choice for production', 'Use the approved material and color as the reference. Review visible shade or handling differences before cutting.'],
        ],
      },
      quality: {
        title: 'What the sample tells us',
        checks: ['Weight, texture and opacity for the intended use', 'Stretch direction and recovery where needed', 'Color and finish against the approved swatch', 'Compatibility with sewing, decoration and care requirements'],
      },
      faq: {
        title: 'Questions',
        questions: [
          ['Can I send a fabric sample to match?', 'Yes. A physical swatch helps us compare weight, texture and stretch when suggesting options.'],
          ['Is one fabric suitable for every print method?', 'The choice depends on fiber content, surface and color. Tell us which decoration you want so we can review it while selecting fabric.'],
        ],
      },
    },
    related: ['cutting', 'sublimation'],
  },
  packing: {
    sections: {
      overview: {
        title: 'The finished order',
        paragraphs: ['Packing is the last factory step before a finished order leaves for delivery. An order can include different styles, colors and sizes, so we use the agreed packing instructions to decide how pieces are folded, tagged, grouped and boxed.'],
      },
      process: {
        title: 'From garment to carton',
        steps: [
          ['Confirm the packing instructions', 'Review the folding, tagging and grouping requirements and check any supplied branding assets.'],
          ['Fold, tag and protect each piece', 'Prepare garments for packing and attach the agreed hangtags or packaging labels.'],
          ['Pack and verify the quantities', 'Group pieces according to the order, verify counts and mark the cartons so the contents can be identified on arrival.'],
          ['Prepare the shipment', 'Confirm destination and shipment details, then hand the packed order over for transport.'],
        ],
      },
      quality: {
        title: 'Before dispatch',
      },
      faq: {
        title: 'Questions',
        questions: [
          ['Can I use my own branded packaging?', 'Share your box, label or hangtag specifications with the order so we can confirm how to use them.'],
          ['Can sizes be packed separately?', 'Yes. Send your carton breakdown or packing instructions before production so we can plan the quantities and labels.'],
        ],
      },
    },
    related: ['quality-checks', 'embroidery'],
  },
} satisfies Record<ProcessStoryKind, ProcessCopy>;

export const processArticles = new Map<string, ArticleContent>([['embroidery', embroideryArticle]]);

const storyPhotos = {
  cutting: ['cutting-bundle-sialkot', 'Cut garment panels stacked in separate bundles on a cutting table'],
  stitching: ['stitching-assembly-sialkot', 'An operator joins a sweatshirt side seam on an industrial overlocker'],
  'quality-checks': ['quality-reference-sialkot', 'An inspector compares the seams and necklines of two garments'],
  'fabric-selection': ['fabric-jersey', 'Close view of fine V-shaped knitted stitches on jersey fabric'],
  packing: ['packing-dispatch-sialkot', 'Folded garments sorted beside corrugated cartons on a dispatch bench'],
} satisfies Record<ProcessStoryKind, readonly [string, string]>;

for (const article of workArticles) {
  if (article.route === 'sublimation' || article.route === 'embroidery' || article.route === 'puff-printing') continue;

  const [name, alt] = storyPhotos[article.route];
  processArticles.set(article.route, {
    ...processCopy[article.route],
    story: article.route,
    title: article.title,
    lead: article.summary,
    photos: {
      cover: {
        src: `/media/articles/${name}.png`,
        alt,
        colors: article.placeholderColors,
        sizes: detailSizes,
      },
      ...(article.route === 'fabric-selection' && {
        detail: {
          src: '/media/articles/fabric-fleece.png',
          alt: 'Close view of the raised brushed surface on the inside of sweatshirt fleece',
          colors: article.placeholderColors,
          sizes: detailSizes,
        },
      }),
    },
  });
}
