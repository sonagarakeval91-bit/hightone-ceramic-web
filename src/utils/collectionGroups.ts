import { CategoryMeta } from '../types';

export type CollectionGroupId =
  | 'western-closets'
  | 'table-top-wall-hung'
  | 'pedestal-sets'
  | 'orissa-pans'
  | 'commercial-addons';

export interface CollectionGroupDef {
  id: string;
  title: string;
  shortTitle: string;
  order: number;
}

export const COLLECTION_GROUPS: CollectionGroupDef[] = [
  {
    id: 'western-closets',
    title: 'Western Closets & Concepts',
    shortTitle: 'Western Closets',
    order: 1
  },
  {
    id: 'table-top-wall-hung',
    title: 'Table Top & Wall Hung Basins',
    shortTitle: 'Basins & Table Tops',
    order: 2
  },
  {
    id: 'pedestal-sets',
    title: 'Pedestal Basin Sets',
    shortTitle: 'Pedestal Sets',
    order: 3
  },
  {
    id: 'orissa-pans',
    title: 'Orissa Pans / Squatting Pans',
    shortTitle: 'Orissa Pans',
    order: 4
  },
  {
    id: 'commercial-addons',
    title: 'Commercial & Add-Ons',
    shortTitle: 'Commercial & Add-Ons',
    order: 5
  }
];

function matchGroupFromSheetFilter(rawFilter: string): CollectionGroupDef | { id: string; title: string; shortTitle: string; order: number } {
  const clean = rawFilter.trim();
  const lower = clean.toLowerCase();

  // Numeric prefix support (e.g. "1", "1)", "2) Table Top...")
  if (/^1(\D|$)/.test(lower) || lower.includes('western') || lower.includes('high-ticket') || lower.includes('closet concept')) {
    return COLLECTION_GROUPS[0];
  }
  if (/^2(\D|$)/.test(lower) || lower.includes('table top & wall hung') || lower.includes('tabletop & wall hung') || lower.includes('wash basin')) {
    return COLLECTION_GROUPS[1];
  }
  if (/^3(\D|$)/.test(lower) || lower.includes('pedestal')) {
    return COLLECTION_GROUPS[2];
  }
  if (/^4(\D|$)/.test(lower) || lower.includes('orissa') || lower.includes('squatting') || lower.includes('acupressure')) {
    return COLLECTION_GROUPS[3];
  }
  if (/^5(\D|$)/.test(lower) || lower.includes('commercial') || lower.includes('add-on') || lower.includes('addon') || lower.includes('urinal') || lower.includes('accessor')) {
    return COLLECTION_GROUPS[4];
  }

  // Fallback for any custom group label added in Google Sheet Column H
  const slug = lower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom';
  return {
    id: slug,
    title: clean,
    shortTitle: clean,
    order: 50
  };
}

/**
 * Resolves which of the 5 catalog divisions a collection belongs to.
 * Honors explicit Google Sheet Column H (`collection filter`) first,
 * falling back to Hightone's 28-collection catalog classification.
 */
export function resolveCollectionGroup(cat: CategoryMeta): CollectionGroupDef {
  if (cat.collectionFilter && cat.collectionFilter.trim().length > 0) {
    return matchGroupFromSheetFilter(cat.collectionFilter);
  }

  const hay = `${cat.id} ${cat.title} ${cat.shortLabel || ''}`.toLowerCase();

  // 4. Orissa Pans / Squatting Pans (check before "rustic" and generic patterns)
  if (
    hay.includes('orissa') ||
    hay.includes('squatting') ||
    hay.includes('acupressure')
  ) {
    return COLLECTION_GROUPS[3];
  }

  // 5. Commercial & Add-Ons
  if (hay.includes('urinal') || hay.includes('accessor')) {
    return COLLECTION_GROUPS[4];
  }

  // 3. Pedestal Basin Sets (check before generic basin matching)
  if (
    hay.includes('pedestal') ||
    hay.includes('star gold') ||
    hay.includes('sterling') ||
    hay.includes('chorus') ||
    hay.includes('baleno')
  ) {
    return COLLECTION_GROUPS[2];
  }

  // 2. Table Top & Wall Hung Basins (check before "wall hung" toilet rule)
  if (
    hay.includes('table top') ||
    hay.includes('tabletop') ||
    hay.includes('wall hung basin') ||
    hay.includes('wall-hung basin') ||
    hay.includes('wall_hung_basin') ||
    hay.includes('half wall') ||
    hay.includes('half-wall') ||
    hay.includes('rani vitrossa') ||
    hay.includes('18x12') ||
    hay.includes('rustic')
  ) {
    return COLLECTION_GROUPS[1];
  }

  // 1. Western Closets & Concepts
  if (
    hay.includes('one piece') ||
    hay.includes('one-piece') ||
    hay.includes('wall hung') ||
    hay.includes('wall-hung') ||
    hay.includes('floor mount') ||
    hay.includes('floor-mount') ||
    hay.includes('black bathroom') ||
    hay.includes('water closet') ||
    hay.includes('closet')
  ) {
    return COLLECTION_GROUPS[0];
  }

  return COLLECTION_GROUPS[4];
}

const RANK_RULES: Array<[RegExp, number]> = [
  [/one.?piece/, 1],
  [/^wall.?hung(?!.*basin)/, 2],
  [/wall.?hung.?(closet|collection)/, 2],
  [/designer.?floor/, 4],
  [/floor.?mount|water.?closet/, 3],
  [/black.?bathroom/, 5],
  [/designer.?table/, 7],
  [/table.?top/, 6],
  [/half.?wall/, 9],
  [/wall.?hung.?basin/, 8],
  [/orissa.?pan.?rustic/, 24],
  [/^rustic|rustic.?collection/, 10],
  [/rani.?vitrossa/, 11],
  [/18x12/, 12],
  [/pedestal/, 13],
  [/star.?gold.?vitrossa/, 14],
  [/star.?gold.?marble/, 15],
  [/sterling/, 16],
  [/chorus.?set.?double/, 17],
  [/chorus.?set.?designer.?premium/, 19],
  [/chorus.?set.?designer/, 18],
  [/baleno/, 20],
  [/orissa.?pan.?double|20".*double/, 22],
  [/orissa.?pan.?designer|20".*designer/, 23],
  [/orissa.?pan.?rustic/, 24],
  [/orissa/, 21],
  [/acupressure.*double/, 26],
  [/acupressure/, 25],
  [/urinal/, 27],
  [/accessor/, 28]
];

function getItemSortRank(cat: CategoryMeta, fallbackIndex: number): number {
  const hay = `${cat.title} ${cat.id}`.toLowerCase();
  for (const [pattern, rank] of RANK_RULES) {
    if (pattern.test(hay)) return rank;
  }
  return cat.order ?? 100 + fallbackIndex;
}

export interface GroupedCategories {
  id: string;
  title: string;
  shortTitle: string;
  order: number;
  items: CategoryMeta[];
}

export function groupCategoriesByFilter(categoriesList: CategoryMeta[]): GroupedCategories[] {
  const map = new Map<string, GroupedCategories>();

  for (const g of COLLECTION_GROUPS) {
    map.set(g.id, { ...g, items: [] });
  }

  categoriesList.forEach((cat, idx) => {
    const group = resolveCollectionGroup(cat);
    const existing = map.get(group.id);
    if (existing) {
      existing.items.push(cat);
    } else {
      map.set(group.id, { ...group, items: [cat] });
    }
    void idx;
  });

  return Array.from(map.values())
    .filter((g) => g.items.length > 0)
    .sort((a, b) => a.order - b.order)
    .map((g) => ({
      ...g,
      items: [...g.items].sort((a, b) => getItemSortRank(a, 0) - getItemSortRank(b, 0))
    }));
}
