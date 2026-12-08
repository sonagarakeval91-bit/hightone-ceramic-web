import { CategoryMeta, ProductItem } from '../types';
import { CompanyInfoMap, normalizeCategory, SiteMediaMap } from '../services/googleSheetsService';
import { groupCategoriesByFilter, resolveCollectionGroup } from './collectionGroups';

export interface CatalogueTocItem {
  id: string;
  label: string;
  page: number;
  group: string;
}

export interface CataloguePageSection {
  category: CategoryMeta;
  divisionTitle: string;
  items: ProductItem[];
  partIndex: number;
  partTotal: number;
}

export interface CatalogueShowcaseEntry {
  category: CategoryMeta;
  divisionTitle: string;
}

export type CatalogueBookPage =
  | {
      type: 'cover';
      pageNumber: number;
      edition: string;
      heroImage: string;
      totalCollections: number;
      totalModels: number;
    }
  | {
      type: 'about';
      pageNumber: number;
      plantImage: string;
      companyInfo: CompanyInfoMap;
    }
  | {
      type: 'index';
      pageNumber: number;
      groupedToc: {
        groupTitle: string;
        items: { categoryId: string; title: string; page: number; count: number }[];
      }[];
    }
  | {
      type: 'key-features';
      pageNumber: number;
    }
  | {
      type: 'flush-technology';
      pageNumber: number;
    }
  | {
      type: 'catalogue-grid';
      pageNumber: number;
      sections: CataloguePageSection[];
    }
  | {
      type: 'collection-showcase-grid';
      pageNumber: number;
      collections: CatalogueShowcaseEntry[];
    }
  | {
      type: 'colour-range';
      pageNumber: number;
      colors: string[];
    }
  | {
      type: 'technical-spec';
      pageNumber: number;
    }
  | {
      type: 'back-cover';
      pageNumber: number;
      companyInfo: CompanyInfoMap;
    };

export interface BuiltCatalogueData {
  pages: CatalogueBookPage[];
  toc: CatalogueTocItem[];
  totalPages: number;
}

export function formatProductDimensionText(product: ProductItem): string {
  if (product.dimensions?.formatted && product.dimensions.formatted.trim()) {
    return product.dimensions.formatted.trim();
  }
  const len = product.dimensions?.length || 0;
  const wid = product.dimensions?.width || 0;
  const hgt = product.dimensions?.height || 0;
  if (len > 0 && wid > 0) {
    const unit = product.dimensions?.unit || (len <= 50 ? 'Inch' : 'mm');
    return `${len} × ${wid}${hgt > 0 ? ` × ${hgt}` : ''} ${unit}`;
  }
  return '';
}

/**
 * Row-unit capacity per A4 page:
 * - Page budget = 12.0 vertical units (~630px printable area)
 * - Compact section header = 0.9 units
 * - 1 product row (1–2 cards side-by-side) = 3.1 units
 * Result:
 *  - 1 full 6-model collection = 0.9 + 3*3.1 = 10.2 units (fits comfortably with zero cramped text)
 *  - 2 small collections of 1–2 models = 4.0 + 4.0 = 8.0 units -> fits a 3rd small collection (12.0u total!)
 *  - A 4-model collection (7.1u) + a 2-model collection (4.0u) = 11.1u -> packs together cleanly on 1 page!
 */
const PAGE_UNIT_BUDGET = 12.0;
const SECTION_HEADER_UNITS = 0.9;
const PRODUCT_ROW_UNITS = 3.1;

function estimateChunkUnits(itemCount: number): number {
  const rows = Math.max(1, Math.ceil(itemCount / 2));
  return SECTION_HEADER_UNITS + rows * PRODUCT_ROW_UNITS;
}

export interface CatalogueKeyFeature {
  id: string;
  title: string;
  description: string;
}

export const CATALOGUE_KEY_FEATURES: CatalogueKeyFeature[] = [
  {
    id: 'brilliance',
    title: 'Radiant Surface Purity',
    description: 'High-lustre white-body vitreous finish crafted for lasting clarity.'
  },
  {
    id: 'firing',
    title: '1,200°C Tunnel Firing',
    description: 'High-tempered firing creates a dense, hygiene-friendly body.'
  },
  {
    id: 'kiln',
    title: 'Computerized Kiln Control',
    description: 'Automated thermal firing curves prevent warpage across every batch.'
  },
  {
    id: 'water-saving',
    title: 'Water-Saving Hydraulics',
    description: 'Dual-flush 3L / 6L performance delivers strong wash with less water.'
  },
  {
    id: 'raw-materials',
    title: 'Certified Raw Materials',
    description: 'R&D-verified purified clays, feldspars, and premium ceramic glazes.'
  },
  {
    id: 'antibacterial',
    title: 'Anti-Bacterial Glaze',
    description: 'Ultra-smooth non-porous surface resists stains and bacterial growth.'
  },
  {
    id: 'gas-fired',
    title: 'Clean Natural Gas Fuel',
    description: 'Eco-friendly natural-gas firing enhances mirror gloss and smoothness.'
  },
  {
    id: 'soft-close',
    title: 'Soft-Close Seat Covers',
    description: 'Silent hydraulic urea and PP seat covers paired with closet suites.'
  },
  {
    id: 'standards',
    title: 'ISI & ISO Standards',
    description: 'Production methodology aligned strictly with IS 2556 & ISO benchmarks.'
  },
  {
    id: 'flow-tested',
    title: '100% Flow Inspected',
    description: 'Every piece passes glaze inspection and leak-proof trap flow testing.'
  }
];

export interface CatalogueFlushTechItem {
  id: 'tornado' | 'siphonic' | 'siphonic-tornado' | 'washdown';
  title: string;
  tag: string;
  description: string;
}

export const CATALOGUE_FLUSH_TECHNOLOGIES: CatalogueFlushTechItem[] = [
  {
    id: 'tornado',
    title: 'TORNADO',
    tag: 'Cyclonic Dual-Nozzle',
    description:
      'Utilizes dual powerful rim nozzles that generate a cyclonic 360° rinsing action, minimizing buildup and leaving the bowl spotless with one quiet, high-efficiency flush.'
  },
  {
    id: 'siphonic',
    title: 'SIPHONIC',
    tag: 'Q-Trap Suction Flush',
    description:
      'Operates via a vacuum suction principle created inside a precision narrow Q-shaped trapway—quietly drawing waste downward for a cleaner bowl and fewer marks.'
  },
  {
    id: 'siphonic-tornado',
    title: 'SIPHONIC WITH TORNADO',
    tag: '4D / 5D Hybrid Vortex',
    description:
      'Combines swirling Tornado rim jets with deep Siphonic suction for maximum hygiene, effortless maintenance, and next-generation multi-dimensional flushing performance.'
  },
  {
    id: 'washdown',
    title: 'WASHDOWN',
    tag: 'Dual Gravity Flow',
    description:
      'Uses the natural weight and gravitational velocity of cascading water from the full rim perimeter, paired with 3L / 6L dual flushing to conserve water effectively.'
  }
];

export interface ColourSwatch {
  name: string;
  hex: string;
  rustic?: boolean;
  bordered?: boolean;
}

export interface ColourRangeGroup {
  groupTitle: string;
  swatches: ColourSwatch[];
}

export const CATALOGUE_COLOUR_GROUPS: ColourRangeGroup[] = [
  {
    groupTitle: 'Classic Porcelain',
    swatches: [{ name: 'White', hex: '#FFFFFF', bordered: true }]
  },
  {
    groupTitle: 'Running Colours',
    swatches: [
      { name: 'T. Blue', hex: '#B4DCF0' },
      { name: 'Green', hex: '#E1F0C4' },
      { name: 'Pink', hex: '#FBE0D8' },
      { name: 'Ivory', hex: '#F7F3DB', bordered: true },
      { name: 'Grey', hex: '#D2D7DC' },
      { name: 'Red Brown', hex: '#9A4818' },
      { name: 'Co. Brown', hex: '#573630' }
    ]
  },
  {
    groupTitle: 'Special Colours',
    swatches: [
      { name: 'Magenta', hex: '#F0BFD1' },
      { name: 'Sorrento Blue', hex: '#BBC8EC' },
      { name: 'Mint Green', hex: '#C0D71C' },
      { name: 'Aqua Green', hex: '#B8E8EA' },
      { name: 'Oasis Green', hex: '#0B7B48' }
    ]
  },
  {
    groupTitle: 'Super Special Colours',
    swatches: [
      { name: 'Burgundy', hex: '#6E2A37' },
      { name: 'Pacific Blue', hex: '#2B3E93' },
      { name: 'Black', hex: '#16181A' }
    ]
  },
  {
    groupTitle: 'Exclusive Colours',
    swatches: [
      { name: 'Orange', hex: '#F28214' },
      { name: 'Red', hex: '#DF2B26' }
    ]
  },
  {
    groupTitle: 'Rustic Colours',
    swatches: [
      { name: 'Green', hex: '#436A53', rustic: true },
      { name: 'Co. Brown', hex: '#7D5C4F', rustic: true },
      { name: 'Magenta', hex: '#BA889D', rustic: true },
      { name: 'Alpine Blue', hex: '#6871A7', rustic: true },
      { name: 'Black', hex: '#383A3D', rustic: true }
    ]
  }
];

export interface TechnicalSpecRow {
  testName: string;
  standardReq: string;
  hightoneValue: string;
}

export const CATALOGUE_TECHNICAL_SPECS: TechnicalSpecRow[] = [
  {
    testName: '1. Crazing Test',
    standardReq: 'No crazing up to 2 cycles of 5 hrs each (or 10 hrs) at 0.34–0.37 MPa pressure',
    hightoneValue: 'Passes up to 4 cycles with zero crazing'
  },
  {
    testName: '2. Water Absorption',
    standardReq: 'Average value should not exceed 0.5%',
    hightoneValue: 'Max 0.30% — Superior vitrification'
  },
  {
    testName: '3. Modulus of Rupture',
    standardReq: 'Not less than 60 MPa',
    hightoneValue: 'Min 70 MPa / Min 80 MPa'
  },
  {
    testName: '4. Chemical Resistance',
    standardReq: 'No loss of glaze reflectivity compared with control sample',
    hightoneValue: 'Zero loss of glaze reflectivity vs. control sample'
  },
  {
    testName: '5. Staining & Burning',
    standardReq: 'No stain shall remain on either test piece',
    hightoneValue: 'Zero permanent stain retained on test pieces'
  },
  {
    testName: '6. Wavy Finish',
    standardReq: 'None on all visible surfaces',
    hightoneValue: 'None on all visible surfaces'
  },
  {
    testName: '7. Discoloration',
    standardReq: 'None on all visible surfaces',
    hightoneValue: 'None on all visible surfaces'
  }
];

export function buildLiveCatalogue(params: {
  categoriesList: CategoryMeta[];
  products: ProductItem[];
  companyInfo: CompanyInfoMap;
  siteMedia: SiteMediaMap;
  colorsList: string[];
  designCodesList: string[];
}): BuiltCatalogueData {
  const { categoriesList, products, companyInfo, siteMedia, colorsList } = params;

  const pages: CatalogueBookPage[] = [];
  const toc: CatalogueTocItem[] = [];

  // 1. Cover Page (Clean Architectural Masthead + Unobstructed Studio Photo)
  pages.push({
    type: 'cover',
    pageNumber: 1,
    edition: '2026 MASTER EDITION',
    heroImage: '/assets/hero-studio-cover.jpg',
    totalCollections: categoriesList.length,
    totalModels: products.length
  });
  toc.push({ id: 'cover', label: 'Cover Page', page: 1, group: 'Overview' });

  // 2. About Us & Mission/Vision Page
  pages.push({
    type: 'about',
    pageNumber: 2,
    plantImage: siteMedia.tunnel_kiln || '/assets/hero-craft-suite.jpg',
    companyInfo
  });
  toc.push({ id: 'about', label: 'About Us & Mission', page: 2, group: 'Overview' });

  // 3. Reserve Index Page at Page 3
  const indexPlaceholder: CatalogueBookPage = {
    type: 'index',
    pageNumber: 3,
    groupedToc: []
  };
  pages.push(indexPlaceholder);
  toc.push({ id: 'index', label: 'Catalogue Index', page: 3, group: 'Overview' });

  // 4. Key Features & Unique Qualities (Immediately after Index)
  pages.push({
    type: 'key-features',
    pageNumber: 4
  });
  toc.push({ id: 'key-features', label: 'Key Features & Qualities', page: 4, group: 'Overview' });

  // 5. Flush Technology (Immediately after Key Features)
  pages.push({
    type: 'flush-technology',
    pageNumber: 5
  });
  toc.push({ id: 'flush-technology', label: 'Flush Technology', page: 5, group: 'Overview' });

  // Prepare 5-Division index map
  const indexGroupMap = new Map<
    string,
    { groupTitle: string; order: number; items: { categoryId: string; title: string; page: number; count: number }[] }
  >();
  groupCategoriesByFilter(categoriesList).forEach((g) => {
    indexGroupMap.set(g.id, { groupTitle: g.title, order: g.order, items: [] });
  });

  // Pack product-bearing collections tightly onto shared A4 pages; batch empty collections into 2x2 showcase spreads
  let currentSections: CataloguePageSection[] = [];
  let currentUsedUnits = 0;
  const zeroModelQueue: { category: CategoryMeta; divisionId: string; divisionTitle: string }[] = [];

  const flushCurrentProductPage = () => {
    if (currentSections.length === 0) return;
    pages.push({
      type: 'catalogue-grid',
      pageNumber: pages.length + 1,
      sections: currentSections
    });
    currentSections = [];
    currentUsedUnits = 0;
  };

  for (const cat of categoriesList) {
    const curNorm = normalizeCategory(cat.id);
    const matchingProducts = products.filter((p) => {
      const pNorm = normalizeCategory(p.category);
      return pNorm === curNorm || p.category.trim().toLowerCase() === cat.id.trim().toLowerCase();
    });

    const division = resolveCollectionGroup(cat);

    if (matchingProducts.length === 0) {
      zeroModelQueue.push({
        category: cat,
        divisionId: division.id,
        divisionTitle: division.title
      });
      continue;
    }

    // Split collection into chunks that greedily fill the remaining units on the current page (min 2 products, max 6)
    let cursor = 0;
    const rawChunks: ProductItem[][] = [];
    while (cursor < matchingProducts.length) {
      const remainingOnPage = PAGE_UNIT_BUDGET - currentUsedUnits;
      const maxRowsHere = Math.floor((remainingOnPage - SECTION_HEADER_UNITS) / PRODUCT_ROW_UNITS);

      if (maxRowsHere <= 0) {
        flushCurrentProductPage();
        continue;
      }

      const maxItemsHere = Math.min(6, maxRowsHere * 2);
      const takeCount = Math.min(matchingProducts.length - cursor, maxItemsHere);
      rawChunks.push(matchingProducts.slice(cursor, cursor + takeCount));
      cursor += takeCount;

      const chunkCost = estimateChunkUnits(takeCount);
      const sectionEntry: CataloguePageSection = {
        category: cat,
        divisionTitle: division.title,
        items: rawChunks[rawChunks.length - 1],
        partIndex: rawChunks.length,
        partTotal: 1 // finalized below
      };

      const targetPageNum = pages.length + 1;
      if (rawChunks.length === 1) {
        toc.push({
          id: `cat-${cat.id}`,
          label: cat.title,
          page: targetPageNum,
          group: division.title
        });
        indexGroupMap.get(division.id)?.items.push({
          categoryId: cat.id,
          title: cat.title,
          page: targetPageNum,
          count: matchingProducts.length
        });
      }

      currentSections.push(sectionEntry);
      currentUsedUnits += chunkCost;

      // Flush page if fewer than 1 product-row + header fits cleanly left (~4.0u)
      if (PAGE_UNIT_BUDGET - currentUsedUnits < SECTION_HEADER_UNITS + PRODUCT_ROW_UNITS - 0.05) {
        flushCurrentProductPage();
      }
    }

    // Backfill partTotal on multi-part collections
    if (rawChunks.length > 1) {
      for (const page of pages) {
        if (page.type === 'catalogue-grid') {
          page.sections.forEach((s) => {
            if (s.category.id === cat.id) s.partTotal = rawChunks.length;
          });
        }
      }
      currentSections.forEach((s) => {
        if (s.category.id === cat.id) s.partTotal = rawChunks.length;
      });
    }
  }

  flushCurrentProductPage();

  // Pack any collections without individual model rows cleanly as 2x2 showcase spreads (4 per page)
  if (zeroModelQueue.length > 0) {
    for (let i = 0; i < zeroModelQueue.length; i += 4) {
      const slice = zeroModelQueue.slice(i, i + 4);
      const pageNum = pages.length + 1;
      pages.push({
        type: 'collection-showcase-grid',
        pageNumber: pageNum,
        collections: slice.map((s) => ({
          category: s.category,
          divisionTitle: s.divisionTitle
        }))
      });
      for (const entry of slice) {
        toc.push({
          id: `cat-${entry.category.id}`,
          label: entry.category.title,
          page: pageNum,
          group: entry.divisionTitle
        });
        indexGroupMap.get(entry.divisionId)?.items.push({
          categoryId: entry.category.id,
          title: entry.category.title,
          page: pageNum,
          count: 0
        });
      }
    }
  }

  // Finalize Page 3 Index
  indexPlaceholder.groupedToc = Array.from(indexGroupMap.values())
    .filter((g) => g.items.length > 0)
    .sort((a, b) => a.order - b.order)
    .map(({ groupTitle, items }) => ({ groupTitle, items }));

  // Colour Range Collection Page (Second to last before Technical Spec & Back Cover)
  const colourPageNum = pages.length + 1;
  pages.push({
    type: 'colour-range',
    pageNumber: colourPageNum,
    colors: colorsList
  });
  toc.push({
    id: 'colour-range',
    label: 'Colour Range Collection',
    page: colourPageNum,
    group: 'Overview'
  });

  // Technical Specification Page (IS 2556 Standard — at the end right before Back Cover)
  const techSpecPageNum = pages.length + 1;
  pages.push({
    type: 'technical-spec',
    pageNumber: techSpecPageNum
  });
  toc.push({
    id: 'technical-spec',
    label: 'Technical Specification',
    page: techSpecPageNum,
    group: 'Overview'
  });

  // Back Cover
  const backCoverNum = pages.length + 1;
  pages.push({
    type: 'back-cover',
    pageNumber: backCoverNum,
    companyInfo
  });
  toc.push({
    id: 'back-cover',
    label: 'Factory Contact & Back Cover',
    page: backCoverNum,
    group: 'Overview'
  });

  return {
    pages,
    toc,
    totalPages: pages.length
  };
}
