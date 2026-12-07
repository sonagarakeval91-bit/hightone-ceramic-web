import React, { useState, useEffect, useMemo } from 'react';
import { PageId, ProductItem, CategoryMeta } from '../../types';
import { useWebsiteData } from '../../context/DataContext';
import {
  ArrowLeft,
  ArrowRight,
  PhoneCall,
  MessageSquare,
  Package,
  ZoomIn,
  Search,
  X,
  ChevronRight
} from 'lucide-react';
import { ProductDetailModal } from '../ProductDetailModal';
import { formatCategoryName, normalizeCategory, normalizeImageUrl, SiteMediaMap } from '../../services/googleSheetsService';
import { groupCategoriesByFilter, resolveCollectionGroup } from '../../utils/collectionGroups';
import { sanitizePhoneForWhatsApp, sanitizePhoneForTel } from '../../utils/phone';
import { updateDocumentSeo, generateRecommendedSeo } from '../../services/seoService';
import { trackEvent, trackDwellTime, formatDwellTime } from '../../services/analyticsService';

interface CollectionsPageProps {
  onNavigate: (page: PageId) => void;
  onOpenQuote: (productInterest?: string) => void;
  activeCategory?: string;
  onSelectCategory?: (category: string) => void;
}

export const CATEGORIES_META: CategoryMeta[] = [
  {
    id: 'one-piece',
    title: 'One Piece Closets',
    shortLabel: 'One Piece Closets',
    subtitle: 'Siphonic & Washdown Monolithic Water Closets',
    tagBadge: 'SIPHONIC & WASHDOWN',
    description: 'Monolithic single-piece ceramic water closets with integrated cistern tanks and concealed trapways.',
    coverImage: 'https://images.unsplash.com/photo-1585060544812-6b45742d762f?auto=format&fit=crop&w=800&q=80',
    relatedCollections: ['Wall Hung Closets', 'Water Closets & Floor Mounts', 'Orissa Pan & Indian Closets']
  },
  {
    id: 'wall-hung',
    title: 'Wall Hung Closets',
    shortLabel: 'Wall Hung Closets',
    subtitle: 'Rimless Blind Fix Wall-Mounted Water Closets',
    tagBadge: 'RIMLESS BLIND FIX • 400KG LOAD TESTED',
    description: 'Floating wall-mounted ceramic water closets with dynamic 360° rimless flush and concealed mounting.',
    coverImage: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=800&q=80',
    relatedCollections: ['One Piece Closets', 'Water Closets & Floor Mounts', 'Commercial Urinals']
  },
  {
    id: 'floor-mount',
    title: 'Floor Mount Closets',
    shortLabel: 'Floor Mount Closets',
    subtitle: 'European Water Closets & Couple Suites',
    tagBadge: 'EUROPEAN WATER CLOSET',
    description: 'Floor-mounted European water closets engineered for heavy-duty residential and commercial installations.',
    coverImage: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80',
    relatedCollections: ['One Piece Closets', 'Wall Hung Closets', 'Orissa Pan & Indian Closets']
  },
  {
    id: 'orissa-pan',
    title: 'Orissa Pan',
    shortLabel: 'Orissa Pan',
    subtitle: '20" & 21" Deep Vitrified Squatting Pans',
    tagBadge: '20" & 21" DEEP PAN • AQUA RIM',
    description: 'High-density vitrified Indian squatting pans with integrated anti-slip textured footrests.',
    coverImage: 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=800&q=80',
    relatedCollections: ['One Piece Closets', 'Floor Mount Closets', 'Orissa Pan Rustic Collection']
  },
  {
    id: 'table-top',
    title: 'Table Top Basins',
    shortLabel: 'Table Top Basins',
    subtitle: 'Designer Countertop Luxury Art Basins',
    tagBadge: 'DESIGNER VANITY • ULTRA SLIM EDGE',
    description: 'Contemporary countertop ceramic vanity art basins with razor-thin precision lip and nano-sheen glaze.',
    coverImage: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=800&q=80',
    relatedCollections: ['Basin with Pedestal', 'Half Wall Hung Basins', 'Wall Hung Basins']
  },
  {
    id: 'pedestal',
    title: 'Pedestal Basins',
    shortLabel: 'Pedestal Basins',
    subtitle: 'Full & Half Pedestal Ceramic Sets',
    tagBadge: 'FULL & HALF PEDESTAL SETS',
    description: 'Freestanding basin sets featuring solid ceramic pedestals, integrated soap ledges, and pre-punched faucet holes.',
    coverImage: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80',
    relatedCollections: ['Table Top Basins', 'Half Wall Hung Basins', 'Wall Hung Basins']
  },
  {
    id: 'urinal',
    title: 'Commercial Urinals',
    shortLabel: 'Commercial Urinals',
    subtitle: 'Water-Saving Institutional Ceramic Urinals',
    tagBadge: 'INSTITUTIONAL GRADE • ECO SPREADER',
    description: 'Heavy-duty ceramic urinals for high-traffic washrooms with deep parabolic bowls and eco spreaders.',
    coverImage: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?auto=format&fit=crop&w=800&q=80',
    relatedCollections: ['One Piece Closets', 'Wall Hung Closets']
  }
];

export function buildMergedCategoriesList(
  collectionsMeta: Record<string, Partial<CategoryMeta>> | undefined,
  siteMedia: SiteMediaMap | undefined,
  products?: ProductItem[]
): CategoryMeta[] {
  const metaKeys = collectionsMeta ? Object.keys(collectionsMeta) : [];

  if (metaKeys.length === 0 && (!products || products.length === 0)) {
    return CATEGORIES_META.map((cat, idx) => ({
      ...cat,
      order: idx + 1
    }));
  }

  const list: CategoryMeta[] = [];
  const processedIds = new Set<string>();

  const sortedEntries = Object.entries(collectionsMeta || {}).sort((a, b) => {
    const orderA = a[1].order ?? 999;
    const orderB = b[1].order ?? 999;
    return orderA - orderB;
  });

  for (const [rawId, meta] of sortedEntries) {
    const id = meta.id || rawId;
    if (processedIds.has(id)) continue;
    processedIds.add(id);

    const defaultCat = CATEGORIES_META.find((c) => c.id === id);
    const underscoreKey = `collection_${id.replace(/-/g, '_')}`;
    const dashKey = `collection_${id}`;
    const categoryKey = `category_${id}`;
    const mediaCover = siteMedia?.[underscoreKey] || siteMedia?.[dashKey] || siteMedia?.[categoryKey];

    const fallbackTitle = formatCategoryName(id);
    const resolvedTitle = meta.title || defaultCat?.title || fallbackTitle;
    const resolvedShort = meta.shortLabel || meta.title || defaultCat?.shortLabel || resolvedTitle;

    list.push({
      id,
      title: resolvedTitle,
      shortLabel: resolvedShort,
      subtitle: meta.subtitle || defaultCat?.subtitle || 'High-Density Vitrified Sanitaryware Collection',
      tagBadge: meta.tagBadge || defaultCat?.tagBadge || 'THANGADH CLUSTER DIRECT',
      description: meta.description || defaultCat?.description || 'Premium grade vitrified ceramic sanitaryware manufactured with high-purity clay slip and nano glaze finish.',
      coverImage: meta.coverImage || mediaCover || defaultCat?.coverImage || 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80',
      showOnHome: meta.showOnHome,
      order: meta.order,
      homeOrder: meta.homeOrder,
      ...(meta.collectionFilter ? { collectionFilter: meta.collectionFilter } : {}),
      relatedCollections: meta.relatedCollections || defaultCat?.relatedCollections
    });
  }

  if (metaKeys.length === 0) {
    CATEGORIES_META.forEach((defaultCat) => {
      if (!processedIds.has(defaultCat.id)) {
        const underscoreKey = `collection_${defaultCat.id.replace(/-/g, '_')}`;
        const dashKey = `collection_${defaultCat.id}`;
        const categoryKey = `category_${defaultCat.id}`;
        const mediaCover = siteMedia?.[underscoreKey] || siteMedia?.[dashKey] || siteMedia?.[categoryKey];

        list.push({
          ...defaultCat,
          coverImage: mediaCover || defaultCat.coverImage,
          order: defaultCat.order ?? list.length + 1
        });
        processedIds.add(defaultCat.id);
      }
    });

    if (products && products.length > 0) {
      for (const p of products) {
        if (p.category && !processedIds.has(p.category)) {
          const catName = formatCategoryName(p.category);
          list.push({
            id: p.category,
            title: catName,
            shortLabel: catName,
            subtitle: 'Vitrified Sanitaryware Collection',
            tagBadge: 'THANGADH CLUSTER DIRECT',
            description: 'Premium grade vitrified ceramic sanitaryware manufactured with high-purity clay slip and nano glaze finish.',
            coverImage: p.imageUrl || 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80',
            order: list.length + 1
          });
          processedIds.add(p.category);
        }
      }
    }
  }

  list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  return list;
}

export function getRelatedCategories(
  selectedCat: CategoryMeta | undefined,
  allCategories: CategoryMeta[]
): CategoryMeta[] {
  if (!selectedCat) return allCategories.slice(0, 4);

  const matchedList: CategoryMeta[] = [selectedCat];
  const addedIds = new Set<string>([selectedCat.id]);

  if (selectedCat.relatedCollections && selectedCat.relatedCollections.length > 0) {
    for (const relItem of selectedCat.relatedCollections) {
      const cleanRel = relItem.trim().toLowerCase();
      if (!cleanRel) continue;
      const cleanSlug = normalizeCategory(cleanRel);

      const found = allCategories.find((cat) => {
        if (addedIds.has(cat.id)) return false;
        const catIdNorm = normalizeCategory(cat.id);
        const catTitleLower = cat.title.toLowerCase().trim();
        const catShortLower = cat.shortLabel.toLowerCase().trim();

        return (
          catIdNorm === cleanSlug ||
          catTitleLower === cleanRel ||
          catShortLower === cleanRel ||
          catTitleLower.includes(cleanRel) ||
          cleanRel.includes(catTitleLower) ||
          catShortLower.includes(cleanRel) ||
          cleanRel.includes(catShortLower)
        );
      });

      if (found && !addedIds.has(found.id)) {
        matchedList.push(found);
        addedIds.add(found.id);
      }
    }
  } else {
    const currentIdLower = selectedCat.id.toLowerCase();
    const currentTitleLower = selectedCat.title.toLowerCase();

    const isCloset =
      currentIdLower.includes('closet') ||
      currentTitleLower.includes('closet') ||
      currentIdLower === 'one-piece' ||
      currentIdLower === 'wall-hung' ||
      currentIdLower === 'floor-mount';
    const isBasin =
      currentIdLower.includes('basin') ||
      currentTitleLower.includes('basin') ||
      currentIdLower.includes('pedestal') ||
      currentIdLower.includes('table-top');
    const isPan = currentIdLower.includes('pan') || currentTitleLower.includes('pan');

    const siblings = allCategories.filter((cat) => {
      if (addedIds.has(cat.id)) return false;
      const idL = cat.id.toLowerCase();
      const titleL = cat.title.toLowerCase();
      if (isCloset) {
        return idL.includes('closet') || titleL.includes('closet') || idL === 'one-piece' || idL === 'wall-hung' || idL === 'floor-mount';
      }
      if (isBasin) {
        return idL.includes('basin') || titleL.includes('basin') || idL.includes('pedestal') || idL.includes('table-top');
      }
      if (isPan) {
        return idL.includes('pan') || titleL.includes('pan');
      }
      return false;
    });

    for (const sib of siblings.slice(0, 4)) {
      matchedList.push(sib);
      addedIds.add(sib.id);
    }

    if (matchedList.length <= 1) {
      for (const cat of allCategories) {
        if (!addedIds.has(cat.id)) {
          matchedList.push(cat);
          addedIds.add(cat.id);
          if (matchedList.length >= 4) break;
        }
      }
    }
  }

  return matchedList;
}

const hasValidTrap = (trap?: string | null): boolean => {
  if (!trap) return false;
  const trimmed = trap.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  const invalid = [
    'standard outlet',
    'standard',
    'n/a',
    'na',
    '-',
    '--',
    '---',
    'none',
    'no',
    'null',
    'nil',
    '0',
    'not applicable',
    'empty',
    'undefined'
  ];
  return !invalid.includes(lower);
};

export const CollectionsPage: React.FC<CollectionsPageProps> = ({
  onNavigate,
  onOpenQuote,
  activeCategory = 'all',
  onSelectCategory
}) => {
  const { products, companyInfo, siteMedia, collectionsMeta, collectionSeoMap } = useWebsiteData();
  const [currentCategory, setCurrentCategory] = useState<string>(activeCategory);
  const [selectedProductForModal, setSelectedProductForModal] = useState<ProductItem | null>(null);
  const [categorySearch, setCategorySearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [modelSearch, setModelSearch] = useState('');
  const [trapFilter, setTrapFilter] = useState<'all' | 's-trap' | 'p-trap'>('all');

  useEffect(() => {
    if (activeCategory) {
      setCurrentCategory(activeCategory);
      setModelSearch('');
      setTrapFilter('all');
    }
  }, [activeCategory]);

  const categoriesList = buildMergedCategoriesList(collectionsMeta, siteMedia, products);

  const handleSelectCategory = (catId: string) => {
    const foundCat = categoriesList.find((c) => c.id === catId);
    trackEvent('collection_view', foundCat?.title || catId, `Category: ${catId}`);
    setCurrentCategory(catId);
    setModelSearch('');
    setTrapFilter('all');
    if (onSelectCategory) {
      onSelectCategory(catId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToAll = () => {
    setCurrentCategory('all');
    setModelSearch('');
    setTrapFilter('all');
    if (onSelectCategory) {
      onSelectCategory('all');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const normalizedActiveSlug = normalizeCategory(currentCategory);
  const selectedMeta =
    categoriesList.find((c) => c.id === currentCategory) ||
    categoriesList.find((c) => normalizeCategory(c.id) === normalizedActiveSlug);
  const effectiveCategoryId = selectedMeta?.id || currentCategory;

  useEffect(() => {
    if (effectiveCategoryId === 'all' || !selectedMeta) return;

    const startTime = Date.now();
    const colTitle = selectedMeta.title || selectedMeta.shortLabel || effectiveCategoryId;

    return () => {
      const elapsedSeconds = (Date.now() - startTime) / 1000;
      if (elapsedSeconds >= 3) {
        trackDwellTime(
          'collection_dwell',
          colTitle,
          elapsedSeconds,
          `Spent ${formatDwellTime(elapsedSeconds)} exploring collection`
        );
      }
    };
  }, [effectiveCategoryId, selectedMeta?.title]);

  useEffect(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://hightoneceramic.com';

    if (effectiveCategoryId === 'all' || !selectedMeta) {
      updateDocumentSeo({
        title: 'Ceramic Sanitaryware Collections | Hightone Ceramic Thangadh Wholesale',
        description:
          'Explore complete vitrified sanitaryware collections: One Piece Closets, Wall Hung Toilets, Table Top & Pedestal Basins direct from Thangadh manufacturer.',
        keywords:
          'sanitaryware collections, ceramic manufacturer thangadh, wholesale toilets india, vitrified sanitaryware gujarat',
        url: `${origin}/collections`,
        categoryName: 'Sanitaryware Collections'
      });
      return;
    }

    const customSeo = collectionSeoMap[effectiveCategoryId] || collectionSeoMap[currentCategory] || {};
    const recommended = generateRecommendedSeo(selectedMeta);

    const finalTitle = customSeo.title || selectedMeta.seoTitle || recommended.title;
    const finalDescription = customSeo.description || selectedMeta.seoDescription || recommended.description;
    const finalKeywords = customSeo.keywords || selectedMeta.seoKeywords || recommended.keywords;
    const finalImage = selectedMeta.coverImage ? normalizeImageUrl(selectedMeta.coverImage) : undefined;
    const currentUrl = `${origin}/collections/${effectiveCategoryId}`;

    updateDocumentSeo({
      title: finalTitle,
      description: finalDescription,
      keywords: finalKeywords,
      image: finalImage,
      url: currentUrl,
      categoryName: selectedMeta.title
    });
  }, [effectiveCategoryId, currentCategory, selectedMeta, collectionSeoMap]);

  const switchCollectionsList = getRelatedCategories(selectedMeta, categoriesList);
  const relatedCategories = switchCollectionsList.filter((cat) => cat.id !== currentCategory);

  const categoryProducts = useMemo(() => {
    if (currentCategory === 'all') return products;
    return products.filter((p) => {
      const pCat = normalizeCategory(p.category);
      const curCat = normalizeCategory(currentCategory);
      return (
        pCat === curCat ||
        p.category.trim().toLowerCase() === currentCategory.trim().toLowerCase()
      );
    });
  }, [products, currentCategory]);

  const hasSTrap = useMemo(
    () => categoryProducts.some((p) => (p.trapType || '').toLowerCase().includes('s-trap')),
    [categoryProducts]
  );
  const hasPTrap = useMemo(
    () => categoryProducts.some((p) => (p.trapType || '').toLowerCase().includes('p-trap')),
    [categoryProducts]
  );

  const filteredCategoryProducts = useMemo(() => {
    const q = modelSearch.trim().toLowerCase();
    return categoryProducts.filter((p) => {
      if (trapFilter === 's-trap' && !(p.trapType || '').toLowerCase().includes('s-trap')) return false;
      if (trapFilter === 'p-trap' && !(p.trapType || '').toLowerCase().includes('p-trap')) return false;
      if (!q) return true;
      const hay = `${p.name} ${p.series} ${p.trapType || ''} ${p.dimensions?.formatted || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [categoryProducts, modelSearch, trapFilter]);

  const groupedCollections = useMemo(
    () => groupCategoriesByFilter(categoriesList),
    [categoriesList]
  );

  const filteredCategoriesList = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    return categoriesList.filter((cat) => {
      if (groupFilter !== 'all' && resolveCollectionGroup(cat).id !== groupFilter) {
        return false;
      }
      if (!q) return true;
      return `${cat.title} ${cat.subtitle} ${cat.tagBadge} ${cat.description} ${cat.collectionFilter || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [categoriesList, categorySearch, groupFilter]);

  return (
    <div className="bg-[#F6F5F2] pb-20">

      {/* VIEW A: MAIN COLLECTIONS DIRECTORY */}
      {currentCategory === 'all' ? (
        <>
          {/* Architectural Header Masthead */}
          <section className="bg-white border-b border-[#E6E4DF] pt-8 pb-10 sm:pt-12 sm:pb-14">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
              <nav aria-label="Breadcrumb" className="flex items-center space-x-1.5 text-xs text-[#66707D]">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#0B192C] cursor-pointer"
                >
                  Home
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-[#A09D95]" />
                <span className="text-[#0B192C] font-medium">Collections</span>
              </nav>

              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-2.5 max-w-2xl">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8B5E3C] block">
                    HIGHTONE CERAMIC · THANGADH CLUSTER
                  </span>
                  <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-light text-[#0B192C] tracking-tight">
                    Sanitaryware Collections
                  </h1>
                  <p className="text-xs sm:text-sm text-[#525A65] leading-relaxed">
                    Select any collection category to inspect exact rough-in dimensions, trapway configurations, and ex-factory supply options.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-[#66707D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                      placeholder="Filter collections..."
                      aria-label="Filter collections"
                      className="w-full pl-9 pr-8 py-2.5 bg-[#F6F5F2] border border-[#D4D0C7] focus:border-[#0B192C] focus:bg-white rounded-[2px] text-xs text-[#12161B] placeholder:text-[#66707D] focus:outline-none transition-colors"
                    />
                    {categorySearch && (
                      <button
                        type="button"
                        onClick={() => setCategorySearch('')}
                        aria-label="Clear search"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#66707D] hover:text-[#0B192C] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => onOpenQuote('Complete Ceramic Sanitaryware Catalog')}
                    className="px-5 py-2.5 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Request Price List
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Directory Grid */}
          <section className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-6 sm:pt-10">
            {/* 5-Part Collection Filter Pills (Synced with Sheet Column H) */}
            {groupedCollections.length > 1 && (
              <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setGroupFilter('all')}
                  className={`px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] rounded-[2px] border whitespace-nowrap transition-colors cursor-pointer ${
                    groupFilter === 'all'
                      ? 'bg-[#0B192C] text-white border-[#0B192C]'
                      : 'bg-white text-[#525A65] border-[#D4D0C7] hover:border-[#0B192C] hover:text-[#0B192C]'
                  }`}
                >
                  All ({categoriesList.length})
                </button>
                {groupedCollections.map((group) => (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => setGroupFilter(group.id)}
                    className={`px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] rounded-[2px] border whitespace-nowrap transition-colors cursor-pointer ${
                      groupFilter === group.id
                        ? 'bg-[#0B192C] text-white border-[#0B192C]'
                        : 'bg-white text-[#525A65] border-[#D4D0C7] hover:border-[#0B192C] hover:text-[#0B192C]'
                    }`}
                  >
                    {group.title} ({group.items.length})
                  </button>
                ))}
              </div>
            )}

            <div className="mb-5 flex items-center justify-between pb-3 border-b border-[#E6E4DF]">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#66707D]">
                CATEGORIES ({filteredCategoriesList.length})
              </span>
              <span className="text-[11px] text-[#525A65]">
                Tap a category to view technical models
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-6">
              {filteredCategoriesList.map((cat) => {
                const count = products.filter((p) => {
                  const pCat = normalizeCategory(p.category);
                  const curCat = normalizeCategory(cat.id);
                  return pCat === curCat || p.category.trim().toLowerCase() === cat.id.trim().toLowerCase();
                }).length;

                return (
                  <div
                    key={cat.id}
                    onClick={() => handleSelectCategory(cat.id)}
                    className="bg-white border border-[#E6E4DF] hover:border-[#0B192C] rounded-[2px] overflow-hidden flex flex-col justify-between transition-all duration-300 group cursor-pointer"
                  >
                    <div>
                      <div className="relative aspect-4/3 sm:aspect-16/11 bg-[#EFECE6] overflow-hidden">
                        <img
                          src={normalizeImageUrl(cat.coverImage)}
                          alt={cat.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const match = CATEGORIES_META.find(
                              (c) =>
                                c.id === cat.id ||
                                normalizeCategory(c.id) === normalizeCategory(cat.id) ||
                                normalizeCategory(c.title) === normalizeCategory(cat.title)
                            );
                            const defaultImg =
                              match?.coverImage ||
                              'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80';
                            if (e.currentTarget.src !== defaultImg) {
                              e.currentTarget.src = defaultImg;
                            }
                          }}
                          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#07111E]/35 via-transparent to-transparent opacity-60 pointer-events-none" />
                        <div className="absolute bottom-2.5 right-2.5 flex items-center justify-end">
                          <span className="text-[9px] sm:text-[10px] font-mono text-white/95 bg-black/45 backdrop-blur-sm px-2 py-0.5 rounded-[2px] shrink-0">
                            {count > 0 ? `${count} ${count === 1 ? 'Model' : 'Models'}` : 'Catalog'}
                          </span>
                        </div>
                      </div>

                      <div className="p-3.5 sm:p-5">
                        <h2 className="font-display text-sm sm:text-lg font-semibold text-[#0B192C] leading-snug line-clamp-2">
                          {cat.title}
                        </h2>
                      </div>
                    </div>

                    <div className="px-3.5 pb-3.5 sm:px-5 sm:pb-5 pt-2.5 border-t border-[#F0EEE9]">
                      <a
                        href={`/collections/${cat.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                            e.preventDefault();
                            handleSelectCategory(cat.id);
                          }
                        }}
                        className="flex items-center justify-between text-[11px] sm:text-xs font-semibold text-[#0B192C] group-hover:text-[#8B5E3C] transition-colors"
                      >
                        <span>Explore</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform shrink-0" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      ) : (
        /* VIEW B: COLLECTION SUBPAGE */
        <>
          {/* Breadcrumb Bar */}
          <div className="bg-white border-b border-[#E6E4DF]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <button
                onClick={handleBackToAll}
                className="inline-flex items-center space-x-2 text-xs font-semibold text-[#0B192C] hover:text-[#8B5E3C] transition-colors cursor-pointer self-start"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Collections</span>
              </button>

              <nav aria-label="Breadcrumb" className="flex items-center space-x-1.5 text-xs text-[#66707D]">
                <button
                  onClick={() => {
                    onNavigate('home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#0B192C] cursor-pointer"
                >
                  Home
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-[#A09D95]" />
                <button onClick={handleBackToAll} className="hover:text-[#0B192C] cursor-pointer">
                  Collections
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-[#A09D95]" />
                <span className="font-medium text-[#0B192C] truncate max-w-[200px] sm:max-w-none">
                  {selectedMeta?.title || currentCategory}
                </span>
              </nav>
            </div>
          </div>

          {/* Subpage Hero Banner */}
          {selectedMeta && (
            <section className="bg-white border-b border-[#E6E4DF] py-8 sm:py-12">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                  <div className="lg:col-span-7 space-y-3 sm:space-y-4">
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8B5E3C] block">
                      {selectedMeta.tagBadge}
                    </span>

                    <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.75rem] font-light text-[#0B192C] tracking-tight">
                      {selectedMeta.title}
                    </h1>

                    <p className="text-xs sm:text-base font-medium text-[#3E4652]">
                      {selectedMeta.subtitle}
                    </p>

                    <p className="text-xs sm:text-sm text-[#525A65] leading-relaxed max-w-xl">
                      {selectedMeta.description}
                    </p>

                    <div className="pt-2 flex flex-wrap gap-2.5">
                      <a
                        href={`https://wa.me/${sanitizePhoneForWhatsApp(companyInfo.primary_phone)}?text=${encodeURIComponent(
                          `Hello Hightone Ceramic, I am inquiring about wholesale pricing and catalog for ${selectedMeta.title}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] flex items-center space-x-1.5 transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Inquire on WhatsApp</span>
                      </a>

                      <button
                        onClick={() => onOpenQuote(`${selectedMeta.title}`)}
                        className="px-4 py-2.5 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] transition-colors cursor-pointer"
                      >
                        Request Dealer Quote
                      </button>

                      <a
                        href={sanitizePhoneForTel(companyInfo.primary_phone)}
                        className="px-4 py-2.5 bg-white border border-[#D4D0C7] hover:border-[#0B192C] text-[#0B192C] text-xs font-semibold uppercase tracking-wider rounded-[2px] flex items-center space-x-1.5 transition-colors"
                      >
                        <PhoneCall className="w-3.5 h-3.5 text-[#8B5E3C]" />
                        <span>Call Plant Desk</span>
                      </a>
                    </div>
                  </div>

                  {/* Right Hero Photo (Desktop) */}
                  <div className="hidden lg:block lg:col-span-5">
                    <div className="relative aspect-16/10 rounded-[2px] overflow-hidden border border-[#E6E4DF] bg-[#EFECE6]">
                      <img
                        src={normalizeImageUrl(selectedMeta.coverImage)}
                        alt={selectedMeta.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Filter & Models Grid */}
          <section className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-8 sm:pt-10 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E6E4DF]">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#66707D] block">
                  MODELS IN THIS COLLECTION ({filteredCategoryProducts.length}
                  {filteredCategoryProducts.length !== categoryProducts.length ? ` of ${categoryProducts.length}` : ''})
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {(hasSTrap || hasPTrap) && (
                  <div className="inline-flex items-center bg-white border border-[#E6E4DF] rounded-[2px] p-0.5 text-[11px]">
                    {(['all', ...(hasSTrap ? ['s-trap'] : []), ...(hasPTrap ? ['p-trap'] : [])] as Array<'all' | 's-trap' | 'p-trap'>).map(
                      (tf) => (
                        <button
                          key={tf}
                          type="button"
                          onClick={() => setTrapFilter(tf)}
                          className={`px-2.5 py-1 rounded-[2px] font-medium uppercase tracking-wider transition-colors cursor-pointer ${
                            trapFilter === tf
                              ? 'bg-[#0B192C] text-white'
                              : 'text-[#525A65] hover:text-[#0B192C]'
                          }`}
                        >
                          {tf === 'all' ? 'All Traps' : tf.toUpperCase()}
                        </button>
                      )
                    )}
                  </div>
                )}

                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-[#66707D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={modelSearch}
                    onChange={(e) => setModelSearch(e.target.value)}
                    placeholder="Search model or size..."
                    aria-label="Search models in collection"
                    className="w-full pl-8 pr-7 py-1.5 bg-white border border-[#D4D0C7] focus:border-[#0B192C] rounded-[2px] text-xs text-[#12161B] placeholder:text-[#66707D] focus:outline-none"
                  />
                  {modelSearch && (
                    <button
                      type="button"
                      onClick={() => setModelSearch('')}
                      aria-label="Clear model search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#66707D] hover:text-[#0B192C] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {filteredCategoryProducts.length === 0 ? (
              <div className="p-10 text-center bg-white border border-[#E6E4DF] rounded-[2px] space-y-3">
                <Package className="w-8 h-8 text-[#66707D] mx-auto" />
                <div className="space-y-1">
                  <h3 className="font-display font-semibold text-base text-[#0B192C]">
                    {categoryProducts.length === 0
                      ? `No Models Currently Listed for "${selectedMeta?.title}"`
                      : 'No Models Match Your Filter'}
                  </h3>
                  <p className="text-xs text-[#525A65] max-w-md mx-auto leading-relaxed">
                    {categoryProducts.length === 0
                      ? `Add new rows in your Google Sheet under the Products tab with category "${currentCategory}".`
                      : 'Try clearing your search text or switching back to all trap types.'}
                  </p>
                </div>
                <div className="pt-2 flex justify-center gap-3">
                  {categoryProducts.length > 0 ? (
                    <button
                      onClick={() => {
                        setModelSearch('');
                        setTrapFilter('all');
                      }}
                      className="px-4 py-2 bg-[#0B192C] text-white text-xs font-semibold rounded-[2px] cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  ) : (
                    <button
                      onClick={handleBackToAll}
                      className="px-4 py-2 bg-[#0B192C] text-white text-xs font-semibold rounded-[2px] cursor-pointer"
                    >
                      View All Collections
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {filteredCategoryProducts.map((product, index) => (
                  <div
                    key={`${product.id}-${index}`}
                    onClick={() => setSelectedProductForModal(product)}
                    className="bg-white border border-[#E6E4DF] hover:border-[#0B192C] rounded-[2px] overflow-hidden flex flex-col transition-all duration-300 group cursor-pointer"
                  >
                    <div className="relative aspect-[4/3] bg-[#F9F8F6] overflow-hidden border-b border-[#F0EEE9]">
                      <img
                        src={normalizeImageUrl(product.imageUrl)}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={(e) => {
                          const fallback =
                            normalizeImageUrl(selectedMeta?.coverImage || '') ||
                            'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80';
                          if (e.currentTarget.src !== fallback) {
                            e.currentTarget.src = fallback;
                          }
                        }}
                        className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                      />

                      <div className="absolute inset-0 bg-[#07111E]/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center p-2 pointer-events-none">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-white/95 text-[#0B192C] text-[10px] sm:text-xs font-semibold shadow-sm">
                          <ZoomIn className="w-3.5 h-3.5" />
                          <span>Inspect &amp; Specs</span>
                        </span>
                      </div>
                    </div>

                    <div className="px-4 py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-display text-base sm:text-[17px] font-semibold text-[#0B192C] leading-tight truncate">
                          {product.name}
                        </h2>

                        {product.dimensions && product.dimensions.length > 0 && product.dimensions.width > 0 && (
                          <p className="text-[11px] font-mono text-[#66707D] tabular-nums truncate mt-0.5">
                            {product.dimensions.formatted ||
                              `${product.dimensions.length} × ${product.dimensions.width}${
                                product.dimensions.height && product.dimensions.height > 0 ? ` × ${product.dimensions.height}` : ''
                              } ${product.dimensions.unit || (product.dimensions.length <= 50 ? 'Inch' : 'mm')}`}
                          </p>
                        )}
                      </div>

                      <div className="inline-flex items-center space-x-1 text-xs font-semibold text-[#0B192C] group-hover:text-[#8B5E3C] transition-colors shrink-0">
                        <span>Specification</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform shrink-0" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Related Collections Section */}
          {relatedCategories.length > 0 && (
            <section className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 mt-12 pt-10 border-t border-[#E6E4DF]">
              <div className="bg-white border border-[#E6E4DF] rounded-[2px] p-5 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-[#E6E4DF]">
                  <div>
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8B5E3C] block">
                      COMPANION SERIES
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-light text-[#0B192C]">
                      Related Collections
                    </h3>
                    <p className="text-xs text-[#66707D] mt-0.5">
                      Explore companion sanitaryware collections matching {selectedMeta?.title || 'this category'}
                    </p>
                  </div>

                  <button
                    onClick={handleBackToAll}
                    className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#0B192C] hover:bg-[#0B192C] hover:text-white px-4 py-2 rounded-[2px] border border-[#D4D0C7] hover:border-[#0B192C] transition-colors cursor-pointer self-start sm:self-auto"
                  >
                    <span>All Collections ({categoriesList.length})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {relatedCategories.map((cat) => (
                    <div
                      key={cat.id}
                      onClick={() => handleSelectCategory(cat.id)}
                      className="group bg-[#F6F5F2] hover:bg-white border border-[#E6E4DF] hover:border-[#0B192C] rounded-[2px] overflow-hidden flex flex-col justify-between transition-all duration-300 cursor-pointer"
                    >
                      {cat.coverImage && (
                        <div className="relative aspect-16/10 bg-[#EFECE6] overflow-hidden border-b border-[#E6E4DF]">
                          <img
                            src={normalizeImageUrl(cat.coverImage)}
                            alt={cat.title}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                          />
                        </div>
                      )}

                      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="font-display text-sm sm:text-base font-semibold text-[#0B192C] line-clamp-1">
                            {cat.title}
                          </h4>
                        </div>

                        <div className="pt-3 mt-2 border-t border-[#E6E4DF] flex items-center justify-between text-xs font-semibold text-[#0B192C] group-hover:text-[#8B5E3C]">
                          <span>Explore</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t border-[#E6E4DF] flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#66707D] mr-1">
                    Quick Jump:
                  </span>
                  {relatedCategories.map((cat) => (
                    <button
                      key={`btn-${cat.id}`}
                      onClick={() => handleSelectCategory(cat.id)}
                      className="px-3 py-1.5 text-[11px] font-medium rounded-[2px] bg-[#F6F5F2] hover:bg-[#0B192C] text-[#12161B] hover:text-white border border-[#E6E4DF] hover:border-[#0B192C] transition-colors cursor-pointer"
                    >
                      {cat.shortLabel}
                    </button>
                  ))}
                  <button
                    onClick={handleBackToAll}
                    className="px-3 py-1.5 text-[11px] font-semibold rounded-[2px] bg-[#0B192C] text-white hover:bg-[#162B47] transition-colors cursor-pointer"
                  >
                    View All Collections →
                  </button>
                </div>
              </div>
            </section>
          )}
        </>
      )}

      <ProductDetailModal
        product={selectedProductForModal}
        allProducts={filteredCategoryProducts}
        categoryMeta={selectedMeta}
        isOpen={!!selectedProductForModal}
        onClose={() => setSelectedProductForModal(null)}
        onSelectProduct={(p) => setSelectedProductForModal(p)}
        onOpenQuote={onOpenQuote}
      />
    </div>
  );
};
