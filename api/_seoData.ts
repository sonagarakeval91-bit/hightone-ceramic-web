import { BAKED_OG_MANIFEST } from './_bakedOgManifest.js';
import { DEFAULT_SERVERLESS_BLOG_POSTS, ServerlessBlogPost } from './_blogDefaults.js';

export const SITE_ORIGIN = 'https://hightoneceramic.com';

export const DEFAULT_OG_IMAGE =
  'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&h=630&q=80';

const FIRESTORE_BASE_URL =
  'https://firestore.googleapis.com/v1/projects/gen-lang-client-0026104580/databases/ai-studio-hightoneceramicv-ac6a3ce5-36fb-4ddb-9665-be67d4140131/documents/app_settings';

export interface SeoCollectionMeta {
  id: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  description: string;
  coverImage: string;
  rawCoverImage?: string;
  order?: number;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  seoImage?: string;
}

export interface SeoProductSummary {
  id: string;
  name: string;
  series?: string;
  category: string;
  imageUrl?: string;
  trapType?: string;
  dimensionsText?: string;
}

export interface ResolvedSeoPayload {
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  image: string;
  imageMime: string;
  imageAlt: string;
  ogType?: 'website' | 'article';
  jsonLdList: Record<string, unknown>[];
  noscriptHtml: string;
  allCollections: SeoCollectionMeta[];
}

export function resolveOgImageAsset(key: string): { url: string; mime: string } {
  const cleanKey = String(key || 'one-piece').trim().toLowerCase();
  const baked = BAKED_OG_MANIFEST[cleanKey] || BAKED_OG_MANIFEST[key];
  if (baked && baked.path) {
    const versionSuffix = baked.hash ? `?v=${baked.hash}` : '';
    return {
      url: `${SITE_ORIGIN}${baked.path}${versionSuffix}`,
      mime: baked.mime || 'image/jpeg'
    };
  }
  return {
    url: `${SITE_ORIGIN}/og-image/${encodeURIComponent(cleanKey)}.jpg`,
    mime: 'image/jpeg'
  };
}

export const DEFAULT_COLLECTIONS: SeoCollectionMeta[] = [
  {
    id: 'one-piece',
    title: 'One Piece Closets',
    shortLabel: 'One Piece Closets',
    subtitle: 'Siphonic & Washdown Monolithic Water Closets',
    description:
      'Direct manufacturer of vitrified ceramic one piece closets in Thangadh, Gujarat. High-performance siphonic flush & concealed traps for wholesale dealers & builders.',
    coverImage:
      'https://images.unsplash.com/photo-1585060544812-6b45742d762f?auto=format&fit=crop&w=1200&h=630&q=80',
    order: 1,
    seoTitle: 'One Piece Closets Manufacturer & Wholesale | Hightone Ceramic',
    seoDescription:
      'Factory-direct vitrified ceramic one piece closets (onepiece toilets) in Thangadh, Gujarat. Siphonic flush, soft-close seat & concealed traps for B2B dealers.',
    seoKeywords:
      'one piece closet, onepiece toilet, one piece water closet, ceramic one piece commode, Hightone Ceramic Thangadh, siphonic toilet wholesale India'
  },
  {
    id: 'wall-hung',
    title: 'Wall Hung Closets',
    shortLabel: 'Wall Hung Closets',
    subtitle: 'Rimless Blind Fix Wall-Mounted Water Closets',
    description:
      'Direct manufacturer of rimless blind fix wall hung ceramic closets in Thangadh, Gujarat. 400kg load-tested floating suites for wholesale dealers.',
    coverImage:
      'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1200&h=630&q=80',
    order: 2,
    seoTitle: 'Wall Hung Closets Manufacturer & Wholesale | Hightone Ceramic',
    seoDescription:
      'Rimless blind-fix wall hung toilets manufactured in Thangadh, Gujarat. 400kg load-tested floating ceramic suites direct for B2B dealers and projects.',
    seoKeywords:
      'wall hung closet, wall mounted toilet wholesale, rimless wall hung WC, concealed bracket toilet manufacturer Thangadh, Hightone Ceramic'
  },
  {
    id: 'floor-mount',
    title: 'Floor Mount Closets',
    shortLabel: 'Floor Mount Closets',
    subtitle: 'European Water Closets & Couple Suites',
    description:
      'Floor-mounted European water closets engineered for heavy-duty residential and commercial installations directly from Hightone Ceramic Thangadh.',
    coverImage:
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&h=630&q=80',
    order: 3,
    seoTitle: 'Floor Mount & European Water Closets | Hightone Ceramic',
    seoDescription:
      'Heavy-duty European water closets, EWC P/S trap & couple suites manufactured in Thangadh, Gujarat for residential, commercial & B2B project supply.',
    seoKeywords:
      'floor mount closet, EWC manufacturer Thangadh, European water closet wholesale, couple suite toilet India, Hightone Ceramic'
  },
  {
    id: 'orissa-pan',
    title: 'Orissa Pan',
    shortLabel: 'Orissa Pan',
    subtitle: '20" & 21" Deep Vitrified Squatting Pans',
    description:
      '20" & 21" deep high-density vitrified squatting pans with aqua rim and integrated anti-slip textured footrests.',
    coverImage:
      'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1200&h=630&q=80',
    order: 4,
    seoTitle: 'Orissa Pan & Indian Closets Wholesale | Hightone Ceramic',
    seoDescription:
      '20 inch and 21 inch deep vitrified Orissa squatting pans with anti-slip footrests & aqua rim. Direct truckload supply from Thangadh, Gujarat.',
    seoKeywords:
      'orissa pan manufacturer, 20 inch orissa pan wholesale, 21 inch indian pan Thangadh, squatting pan ceramic Gujarat, Hightone Ceramic'
  },
  {
    id: 'table-top',
    title: 'Table Top Basins',
    shortLabel: 'Table Top Basins',
    subtitle: 'Designer Countertop Luxury Art Basins',
    description:
      'Contemporary countertop ceramic vanity art basins with razor-thin precision lip and nano-sheen glaze.',
    coverImage:
      'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1200&h=630&q=80',
    order: 5,
    seoTitle: 'Table Top Vanity Art Basins Wholesale | Hightone Ceramic',
    seoDescription:
      'Designer ceramic table top & countertop wash basins with slim rim & stain-resistant nano glaze. Direct manufacturer supply from Thangadh, Gujarat.',
    seoKeywords:
      'table top wash basin, countertop basin manufacturer, designer ceramic art basin Thangadh, vanity basin wholesale India, Hightone Ceramic'
  },
  {
    id: 'pedestal',
    title: 'Pedestal Basins',
    shortLabel: 'Pedestal Basins',
    subtitle: 'Full & Half Pedestal Ceramic Sets',
    description:
      'Freestanding ceramic basin sets featuring solid pedestals, integrated soap ledges, and pre-punched faucet holes.',
    coverImage:
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&h=630&q=80',
    order: 6,
    seoTitle: 'Wash Basin with Pedestal Sets (Full & Half) Wholesale | Hightone Ceramic',
    seoDescription:
      'Vitreous china wash basin sets with full and half pedestals, deep bowl profiles & glossy nano glaze. Ex-factory supply from Thangadh, Gujarat.',
    seoKeywords:
      'pedestal wash basin, half pedestal basin wholesale, full pedestal ceramic basin set Thangadh, vitreous wash basin factory, Hightone Ceramic'
  },
  {
    id: 'urinal',
    title: 'Commercial Urinals',
    shortLabel: 'Commercial Urinals',
    subtitle: 'Water-Saving Institutional Ceramic Urinals',
    description:
      'Heavy-duty ceramic urinals for high-traffic washrooms with deep parabolic bowls and eco spreaders.',
    coverImage:
      'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?auto=format&fit=crop&w=1200&h=630&q=80',
    order: 7,
    seoTitle: 'Commercial Urinals Manufacturer & Wholesale | Half Stall & Flat Back | Hightone',
    seoDescription:
      'Heavy-duty ceramic urinals with water-saving eco spreaders & deep parabolic bowls for projects and institutions. Direct from Thangadh, Gujarat.',
    seoKeywords:
      'commercial urinal manufacturer, ceramic urinal wholesale India, half stall urinal Thangadh, institutional sanitaryware Gujarat, Hightone Ceramic'
  }
];

export function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeJsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

export function normalizeSlug(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const SLUG_ALIASES: Record<string, string> = {
  onepiece: 'one-piece',
  'one-piece-closet': 'one-piece',
  'one-piece-closets': 'one-piece',
  'one-piece-toilets': 'one-piece',
  wallhung: 'wall-hung',
  'wall-hung-closet': 'wall-hung',
  'wall-hung-closets': 'wall-hung',
  floormount: 'floor-mount',
  'floor-mount-closet': 'floor-mount',
  'floor-mount-closets': 'floor-mount',
  ewc: 'floor-mount',
  orissapan: 'orissa-pan',
  'indian-pan': 'orissa-pan',
  tabletop: 'table-top',
  'table-top-basin': 'table-top',
  'table-top-basins': 'table-top',
  'pedestal-basin': 'pedestal',
  'pedestal-basins': 'pedestal',
  urinals: 'urinal',
  'commercial-urinal': 'urinal',
  'commercial-urinals': 'urinal'
};

export function canonicalizeCategorySlug(raw: string): string {
  const slug = normalizeSlug(raw);
  return SLUG_ALIASES[slug] || slug;
}

export function formatCategoryTitle(slug: string): string {
  return String(slug || '')
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Normalizes Google Drive, Dropbox, and relative image URLs to crawler-compatible absolute HTTPS URLs.
 * Note: Social crawlers (WhatsApp, Facebook, LinkedIn, X) cannot render inline base64 `data:image` URIs,
 * so those return '' to trigger the HTTPS fallback image.
 */
export function normalizeCrawlerImageUrl(url?: string | null): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  const lower = trimmed.toLowerCase();
  if (lower.includes('paste') || lower.includes('your image') || trimmed.startsWith('(')) {
    return '';
  }

  // WhatsApp & OpenGraph scrapers do not accept base64 data URIs
  if (lower.startsWith('data:image')) {
    return '';
  }

  // Relative asset path -> convert to canonical HTTPS origin
  if (trimmed.startsWith('/')) {
    return `${SITE_ORIGIN}${trimmed}`;
  }

  if (!lower.startsWith('http://') && !lower.startsWith('https://')) {
    return '';
  }

  // Google Image Search redirect URL -> extract real direct imgurl
  if (lower.includes('google.') && lower.includes('imgurl=')) {
    try {
      const parsed = new URL(trimmed);
      const directImgUrl = parsed.searchParams.get('imgurl');
      if (directImgUrl && (directImgUrl.startsWith('http://') || directImgUrl.startsWith('https://'))) {
        return normalizeCrawlerImageUrl(directImgUrl);
      }
    } catch {
      const match = trimmed.match(/[?&]imgurl=([^&]+)/i);
      if (match && match[1]) {
        try {
          return normalizeCrawlerImageUrl(decodeURIComponent(match[1]));
        } catch {
          // ignore malformed URI sequence
        }
      }
    }
  }

  // Google Drive -> lh3.googleusercontent.com direct image CDN
  if (lower.includes('drive.google.com') || lower.includes('docs.google.com')) {
    const fileIdMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileIdMatch && fileIdMatch[1]) {
      return `https://lh3.googleusercontent.com/d/${fileIdMatch[1]}`;
    }
    const queryIdMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (queryIdMatch && queryIdMatch[1]) {
      return `https://lh3.googleusercontent.com/d/${queryIdMatch[1]}`;
    }
  }

  // Dropbox -> dl.dropboxusercontent.com direct image CDN
  if (lower.includes('dropbox.com')) {
    try {
      const parsed = new URL(trimmed);
      parsed.hostname = 'dl.dropboxusercontent.com';
      parsed.searchParams.delete('dl');
      parsed.searchParams.delete('raw');
      return parsed.toString();
    } catch {
      let direct = trimmed.replace(/^https?:\/\/(www\.)?dropbox\.com\//i, 'https://dl.dropboxusercontent.com/');
      direct = direct.replace(/[?&]dl=[01]/g, '').replace(/[?&]raw=[01]/g, '');
      if (direct.includes('&') && !direct.includes('?')) {
        direct = direct.replace('&', '?');
      }
      return direct.replace(/[?&]$/, '');
    }
  }

  // Ensure HTTPS for og:image compatibility
  if (lower.startsWith('http://')) {
    return 'https://' + trimmed.slice(7);
  }

  return trimmed;
}

// --- Lightweight Firestore REST Decoder ---
interface FirestoreRestValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  nullValue?: null;
  timestampValue?: string;
  mapValue?: { fields?: Record<string, FirestoreRestValue> };
  arrayValue?: { values?: FirestoreRestValue[] };
}

function decodeFirestoreValue(val: FirestoreRestValue | undefined): unknown {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue ?? '';
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    const items = val.arrayValue?.values || [];
    return items.map((item) => decodeFirestoreValue(item));
  }
  if ('mapValue' in val) {
    return decodeFirestoreFields(val.mapValue?.fields);
  }
  return undefined;
}

function decodeFirestoreFields(fields?: Record<string, FirestoreRestValue>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  if (!fields) return result;
  for (const [key, val] of Object.entries(fields)) {
    result[key] = decodeFirestoreValue(val);
  }
  return result;
}

async function fetchPublicSettingDoc(docId: string): Promise<Record<string, unknown> | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3200);
  try {
    const response = await fetch(`${FIRESTORE_BASE_URL}/${encodeURIComponent(docId)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    if (!response.ok) return null;
    const json = (await response.json()) as { fields?: Record<string, FirestoreRestValue> };
    if (!json || !json.fields) return null;
    return decodeFirestoreFields(json.fields);
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export interface LiveCmsSeoSnapshot {
  collectionsMeta: Record<string, Partial<SeoCollectionMeta>>;
  collectionSeoMap: Record<string, { title?: string; description?: string; keywords?: string; ogImage?: string }>;
  siteMedia: Record<string, string>;
  products: SeoProductSummary[];
  blogPosts: ServerlessBlogPost[];
  fetchedAt: number;
}

function normalizeServerlessBlogPosts(raw: unknown): ServerlessBlogPost[] {
  if (!Array.isArray(raw)) return DEFAULT_SERVERLESS_BLOG_POSTS;
  const parsed: ServerlessBlogPost[] = [];
  const seen = new Set<string>();

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const p = item as Record<string, unknown>;
    const title = String(p.title || '').trim();
    const slug = normalizeSlug(String(p.slug || title));
    if (!title || !slug || seen.has(slug)) continue;
    seen.add(slug);

    const status = p.status === 'draft' ? 'draft' : 'published';
    const relatedRaw = Array.isArray(p.relatedCollectionIds) ? p.relatedCollectionIds : [];
    const relatedCollectionIds = relatedRaw
      .map((id) => String(id || '').trim())
      .filter(Boolean);

    parsed.push({
      id: String(p.id || `blog-${slug}`),
      slug,
      title,
      excerpt: String(p.excerpt || '').trim(),
      category: String(p.category || 'Technical Specs').trim(),
      coverImage: String(p.coverImage || '/og-image/collections.jpg').trim(),
      coverImageAlt: String(p.coverImageAlt || title).trim(),
      author: String(p.author || 'Hightone Ceramic Editorial Desk').trim(),
      publishedAt: String(p.publishedAt || new Date().toISOString().slice(0, 10)).trim(),
      updatedAt: String(p.updatedAt || p.publishedAt || new Date().toISOString().slice(0, 10)).trim(),
      readTimeMinutes: Math.max(1, Number(p.readTimeMinutes) || 5),
      status,
      featured: Boolean(p.featured),
      content: String(p.content || '').trim(),
      relatedCollectionIds,
      seoTitle: typeof p.seoTitle === 'string' && p.seoTitle.trim() ? p.seoTitle.trim() : undefined,
      seoDescription:
        typeof p.seoDescription === 'string' && p.seoDescription.trim() ? p.seoDescription.trim() : undefined,
      seoKeywords: typeof p.seoKeywords === 'string' && p.seoKeywords.trim() ? p.seoKeywords.trim() : undefined
    });
  }

  return parsed.length > 0 ? parsed : DEFAULT_SERVERLESS_BLOG_POSTS;
}

export function getPublishedBlogPosts(snapshot: LiveCmsSeoSnapshot): ServerlessBlogPost[] {
  const source =
    Array.isArray(snapshot.blogPosts) && snapshot.blogPosts.length > 0
      ? snapshot.blogPosts
      : DEFAULT_SERVERLESS_BLOG_POSTS;
  return source
    .filter((post) => post && post.status === 'published' && post.slug)
    .sort((a, b) => {
      if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
      return String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''));
    });
}

let cachedSnapshot: LiveCmsSeoSnapshot | null = null;
const CACHE_TTL_MS = 60 * 1000;

export async function getLiveCmsSeoSnapshot(forceRefresh = false): Promise<LiveCmsSeoSnapshot> {
  const now = Date.now();
  if (!forceRefresh && cachedSnapshot && now - cachedSnapshot.fetchedAt < CACHE_TTL_MS) {
    return cachedSnapshot;
  }

  const [catalogConfig, seoLegal, mediaCompany, cmsProducts, cmsBlog] = await Promise.all([
    fetchPublicSettingDoc('catalog_config'),
    fetchPublicSettingDoc('cms_seo_legal'),
    fetchPublicSettingDoc('cms_media_company'),
    fetchPublicSettingDoc('cms_products'),
    fetchPublicSettingDoc('cms_blog')
  ]);

  const rawCollectionsMeta =
    catalogConfig && typeof catalogConfig.collectionsMeta === 'object' && catalogConfig.collectionsMeta !== null
      ? (catalogConfig.collectionsMeta as Record<string, Partial<SeoCollectionMeta>>)
      : {};

  const rawSeoMap =
    seoLegal && typeof seoLegal.collectionSeoMap === 'object' && seoLegal.collectionSeoMap !== null
      ? (seoLegal.collectionSeoMap as Record<
          string,
          { title?: string; description?: string; keywords?: string; ogImage?: string }
        >)
      : {};

  const rawSiteMedia =
    mediaCompany && typeof mediaCompany.siteMedia === 'object' && mediaCompany.siteMedia !== null
      ? (mediaCompany.siteMedia as Record<string, string>)
      : {};

  const rawProductsList = Array.isArray(cmsProducts?.products) ? cmsProducts.products : [];
  const products: SeoProductSummary[] = rawProductsList
    .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
    .map((p) => {
      const dims = p.dimensions as Record<string, unknown> | undefined;
      let dimensionsText = '';
      if (dims && typeof dims.formatted === 'string' && dims.formatted.trim()) {
        dimensionsText = dims.formatted.trim();
      } else if (dims && Number(dims.length) > 0 && Number(dims.width) > 0) {
        dimensionsText = `${dims.length} x ${dims.width}${Number(dims.height) > 0 ? ` x ${dims.height}` : ''} ${
          typeof dims.unit === 'string' ? dims.unit : 'mm'
        }`;
      }
      return {
        id: String(p.id || ''),
        name: String(p.name || '').trim(),
        series: typeof p.series === 'string' ? p.series.trim() : undefined,
        category: String(p.category || '').trim(),
        imageUrl: typeof p.imageUrl === 'string' ? p.imageUrl : undefined,
        trapType: typeof p.trapType === 'string' ? p.trapType.trim() : undefined,
        dimensionsText: dimensionsText || undefined
      };
    })
    .filter((p) => p.name.length > 0 && p.category.length > 0);

  const blogPosts =
    cmsBlog && Array.isArray(cmsBlog.posts)
      ? normalizeServerlessBlogPosts(cmsBlog.posts)
      : DEFAULT_SERVERLESS_BLOG_POSTS;

  const snapshot: LiveCmsSeoSnapshot = {
    collectionsMeta: rawCollectionsMeta,
    collectionSeoMap: rawSeoMap,
    siteMedia: rawSiteMedia,
    products,
    blogPosts,
    fetchedAt: now
  };

  cachedSnapshot = snapshot;
  return snapshot;
}

export function buildMergedSeoCollections(snapshot: LiveCmsSeoSnapshot): SeoCollectionMeta[] {
  const { collectionsMeta, siteMedia, products } = snapshot;
  const metaKeys = Object.keys(collectionsMeta || {});
  const list: SeoCollectionMeta[] = [];
  const seen = new Set<string>();

  const resolveMediaCover = (id: string): string => {
    const underscoreKey = `collection_${id.replace(/-/g, '_')}`;
    const dashKey = `collection_${id}`;
    const categoryKey = `category_${id}`;
    return siteMedia[underscoreKey] || siteMedia[dashKey] || siteMedia[categoryKey] || '';
  };

  if (metaKeys.length > 0) {
    const sorted = Object.entries(collectionsMeta).sort((a, b) => (a[1]?.order ?? 999) - (b[1]?.order ?? 999));
    for (const [rawId, meta] of sorted) {
      const id = String(meta?.id || rawId).trim();
      if (!id || seen.has(id)) continue;
      seen.add(id);

      const def = DEFAULT_COLLECTIONS.find((c) => c.id === id);
      const mediaImg = resolveMediaCover(id);
      const firstProductImg = products.find(
        (p) => canonicalizeCategorySlug(p.category) === canonicalizeCategorySlug(id) && normalizeCrawlerImageUrl(p.imageUrl)
      )?.imageUrl;

      const rawCandidate =
        String(meta?.seoImage || '').trim() ||
        String(meta?.coverImage || '').trim() ||
        String(mediaImg || '').trim() ||
        String(firstProductImg || '').trim();

      const resolvedImg =
        normalizeCrawlerImageUrl(meta?.seoImage) ||
        normalizeCrawlerImageUrl(meta?.coverImage) ||
        normalizeCrawlerImageUrl(mediaImg) ||
        normalizeCrawlerImageUrl(firstProductImg) ||
        normalizeCrawlerImageUrl(def?.coverImage) ||
        DEFAULT_OG_IMAGE;

      const title = String(meta?.title || def?.title || formatCategoryTitle(id)).trim();

      list.push({
        id,
        title,
        shortLabel: String(meta?.shortLabel || title).trim(),
        subtitle: String(meta?.subtitle || def?.subtitle || 'High-Density Vitrified Sanitaryware Collection').trim(),
        description: String(
          meta?.description ||
            def?.description ||
            `Direct ceramic ${title.toLowerCase()} manufacturer from Hightone Ceramic, Thangadh, Gujarat.`
        ).trim(),
        coverImage: resolvedImg,
        rawCoverImage: rawCandidate || resolvedImg,
        order: meta?.order,
        seoTitle: meta?.seoTitle,
        seoDescription: meta?.seoDescription,
        seoKeywords: meta?.seoKeywords,
        seoImage: meta?.seoImage
      });
    }
  } else {
    for (const def of DEFAULT_COLLECTIONS) {
      seen.add(def.id);
      const mediaImg = resolveMediaCover(def.id);
      const firstProductImg = products.find(
        (p) => canonicalizeCategorySlug(p.category) === def.id && normalizeCrawlerImageUrl(p.imageUrl)
      )?.imageUrl;

      list.push({
        ...def,
        coverImage:
          normalizeCrawlerImageUrl(mediaImg) ||
          normalizeCrawlerImageUrl(firstProductImg) ||
          def.coverImage
      });
    }
  }

  // Always discover any extra category slugs present on products that do not yet have a collection row
  const seenNormalized = new Set(list.map((c) => canonicalizeCategorySlug(c.id)));
  for (const p of products) {
    const slug = canonicalizeCategorySlug(p.category);
    if (slug && !seen.has(slug) && !seenNormalized.has(slug)) {
      seen.add(slug);
      seenNormalized.add(slug);
      const title = formatCategoryTitle(slug);
      list.push({
        id: slug,
        title,
        shortLabel: title,
        subtitle: 'Vitrified Sanitaryware Collection',
        description: `Explore vitrified ceramic ${title.toLowerCase()} direct from Hightone Ceramic, Thangadh, Gujarat.`,
        coverImage: normalizeCrawlerImageUrl(p.imageUrl) || DEFAULT_OG_IMAGE,
        rawCoverImage: String(p.imageUrl || '').trim() || DEFAULT_OG_IMAGE,
        order: list.length + 1
      });
    }
  }

  return list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

function buildRecommendedCollectionSeo(col: SeoCollectionMeta): {
  title: string;
  description: string;
  keywords: string;
} {
  if (col.seoTitle && col.seoDescription) {
    return {
      title: col.seoTitle,
      description: col.seoDescription,
      keywords: col.seoKeywords || `${col.title.toLowerCase()}, ceramic sanitaryware Thangadh, Hightone Ceramic`
    };
  }

  const def = DEFAULT_COLLECTIONS.find((d) => d.id === col.id);
  if (def && def.seoTitle && def.seoDescription) {
    return {
      title: col.seoTitle || def.seoTitle,
      description: col.seoDescription || def.seoDescription,
      keywords: col.seoKeywords || def.seoKeywords || ''
    };
  }

  return {
    title: col.seoTitle || `${col.title} Manufacturer & Wholesale | Hightone Ceramic`,
    description:
      col.seoDescription ||
      `Direct manufacturer of vitrified ceramic ${col.title.toLowerCase()} in Thangadh, Gujarat for wholesale dealers, builders & projects.`,
    keywords:
      col.seoKeywords ||
      `${col.title.toLowerCase()}, ceramic sanitaryware wholesale Thangadh, vitrified sanitaryware Gujarat, Hightone Ceramic`
  };
}

function buildNavLinksHtml(allCollections: SeoCollectionMeta[]): string {
  const items = allCollections
    .map(
      (c) =>
        `<li><a href="${SITE_ORIGIN}/collections/${encodeURIComponent(c.id)}">${escapeHtml(c.title)}</a> — ${escapeHtml(
          c.subtitle
        )}</li>`
    )
    .join('');
  return `<nav aria-label="Sanitaryware Collections"><ul><li><a href="${SITE_ORIGIN}/">Home - Hightone Ceramic</a></li><li><a href="${SITE_ORIGIN}/collections">All Sanitaryware Collections</a></li><li><a href="${SITE_ORIGIN}/catalogue">2026 Digital Flipbook &amp; PDF Catalogue</a></li>${items}<li><a href="${SITE_ORIGIN}/blog">Blog &amp; Technical Sanitaryware Guides</a></li><li><a href="${SITE_ORIGIN}/b2b">Sanitaryware Manufacturer &amp; B2B Dealership</a></li><li><a href="${SITE_ORIGIN}/about">About Hightone Ceramic Plant</a></li></ul></nav>`;
}

const BLOG_FAQ_ENTRIES: Record<string, { q: string; a: string }[]> = {
  's-trap-vs-p-trap-one-piece-closet-guide': [
    {
      q: 'What does S-Trap 220mm mean in a commode or one-piece closet?',
      a: 'An S-Trap 220mm (9-inch) closet has its drain outlet facing downward into the floor, positioned 220mm (about 9 inches) from the finished tiled wall to the center of the floor waste pipe.'
    },
    {
      q: 'What is the main difference between S-Trap and P-Trap toilets?',
      a: 'An S-Trap toilet exits vertically through the bathroom floor slab (typically 220mm or 300mm from the finished wall), while a P-Trap toilet exits horizontally through the back wall (around 180mm above finished floor level).'
    },
    {
      q: 'How do I choose between S-Trap and P-Trap during installation?',
      a: 'Match the sanitaryware trap to your existing plumbing outlet after wall and floor tiling are finished—choose S-Trap for floor outlets and P-Trap for rear wall outlets to ensure a leak-proof seal and full flushing efficiency.'
    }
  ],
  'rimless-vs-siphonic-flush-toilet-comparison': [
    {
      q: 'What is the difference between Tornado, Siphonic, and Washdown flush systems?',
      a: 'Tornado flushing uses dual cyclonic nozzles to rinse the bowl cleanly; Siphonic flushing creates a quiet vacuum suction pull through a narrow Q-shaped trapway; Washdown flushing relies on gravity flow from the full perimeter rim with dual 3L/6L water conservation.'
    },
    {
      q: 'Which flush system is better for residential homes and hotels in India?',
      a: 'Siphonic and Siphonic-with-Tornado toilets are ideal for hotels, apartments, and modern bathrooms requiring whisper-quiet acoustics and deep trap clearance, while Washdown models excel where simplicity and high water drop force are preferred.'
    }
  ],
  'source-sanitaryware-direct-from-thangadh-manufacturers': [
    {
      q: 'How can wholesale dealers contact Hightone Ceramic in Thangadh directly?',
      a: 'Hightone Ceramic manufactures at Vagadiya Road, Thangadh - 363 530 (Dist. Surendranagar, Gujarat). Dealers can submit B2B inquiries via hightoneceramic.com/b2b or contact the Sales Desk at +91 81412 00924 / +91 76003 41434.'
    },
    {
      q: 'What grades and collections are supplied directly from the Thangadh factory?',
      a: 'Hightone Ceramic supplies One-Piece Closets, Wall-Hung Toilets, Floor-Mount Closets, Table-Top Basins, Pedestal Basin Sets, Commercial Urinals, and 20"/21" Orissa Pans in Uty, S.Uty, and ROK grades via full-truckload (FTL) dispatch across India.'
    }
  ],
  'vitrified-ceramic-water-absorption-quality-test-guide': [
    {
      q: 'What is the IS 2556 standard for vitreous sanitaryware water absorption?',
      a: 'As per IS 2556 (Part I): 1994/2004, average water absorption must not exceed 0.5%. Hightone Ceramic sanitaryware achieves Max 0.30% water absorption for superior vitrification and stain resistance.'
    },
    {
      q: 'What mechanical and glaze quality tests are performed on sanitaryware?',
      a: 'Every production batch is verified against IS 2556 benchmarks including Crazing Test (passes up to 4 cycles at 0.34–0.37 MPa), Modulus of Rupture (Min 70–80 MPa vs 60 MPa standard), Chemical Resistance, and Staining Resistance.'
    }
  ],
  'how-to-start-sanitaryware-dealership-india': [
    {
      q: 'How do I become an authorized Hightone Ceramic dealer in India?',
      a: 'Retailers, distributors, and building-material showrooms can apply directly through hightoneceramic.com/b2b to receive dealer price lists, the 2026 Digital Catalogue, shade boards, and direct FTL supply support from Thangadh, Gujarat.'
    }
  ],
  'table-top-vs-wall-hung-pedestal-wash-basin-guide': [
    {
      q: 'When should builders pick Table-Top basins vs Pedestal or Wall-Hung basins?',
      a: 'Choose designer Table-Top art basins for vanity counters in modern homes and hotels, Wall-Hung or Half-Pedestal basins to maximize compact floor space, and Full Pedestal sets to conceal exposed plumbing cleanly.'
    }
  ]
};

function buildFaqJsonLd(entries: { q: string; a: string }[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: entries.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a
      }
    }))
  };
}

function renderMarkdownExcerptHtml(markdown: string): string {
  const lines = String(markdown || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const parts: string[] = [];
  for (const line of lines.slice(0, 40)) {
    if (line.startsWith('### ')) {
      parts.push(`<h3>${escapeHtml(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      parts.push(`<h2>${escapeHtml(line.slice(3))}</h2>`);
    } else if (/^!\[([^\]]*)\]\(([^)]+)\)$/.test(line)) {
      const m = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      const altText = m?.[1]?.trim();
      if (altText) parts.push(`<p>${escapeHtml(altText)}</p>`);
    } else if (line.startsWith('|')) {
      continue;
    } else {
      const cleanText = line.replace(/^[-*>\d.]+\s+/, '').replace(/\*\*([^*]+)\*\*/g, '$1');
      parts.push(`<p>${escapeHtml(cleanText)}</p>`);
    }
  }
  return parts.join('');
}

export async function resolveSeoForRoute(
  route: string,
  collectionParam?: string,
  slugParam?: string
): Promise<ResolvedSeoPayload> {
  const snapshot = await getLiveCmsSeoSnapshot();
  const allCollections = buildMergedSeoCollections(snapshot);
  const heroFallback = normalizeCrawlerImageUrl(snapshot.siteMedia?.hero_lifestyle) || DEFAULT_OG_IMAGE;

  const cleanRoute = String(route || 'home').toLowerCase().trim();

  if (cleanRoute === 'blog') {
    const publishedPosts = getPublishedBlogPosts(snapshot);
    const cleanSlug = normalizeSlug(String(slugParam || collectionParam || ''));
    const matchedPost = cleanSlug
      ? publishedPosts.find((p) => normalizeSlug(p.slug) === cleanSlug)
      : undefined;

    if (matchedPost) {
      const title = (matchedPost.seoTitle || `${matchedPost.title} | Hightone Ceramic Blog`).trim();
      const description = (
        matchedPost.seoDescription ||
        matchedPost.excerpt ||
        `${matchedPost.title} — Technical sanitaryware guide from Hightone Ceramic, Thangadh, Gujarat.`
      ).trim();
      const keywords = (
        matchedPost.seoKeywords ||
        `${matchedPost.category.toLowerCase()}, ceramic sanitaryware guide, Thangadh manufacturer, Hightone Ceramic`
      ).trim();
      const canonicalUrl = `${SITE_ORIGIN}/blog/${encodeURIComponent(matchedPost.slug)}`;
      const ogAsset = resolveOgImageAsset(`blog-${matchedPost.slug}`);

      const relatedHtml = matchedPost.relatedCollectionIds.length
        ? `<section><h2>Related Sanitaryware Collections</h2><ul>${matchedPost.relatedCollectionIds
            .map((cid) => {
              const col = allCollections.find((c) => c.id === cid);
              const label = col?.title || formatCategoryTitle(cid);
              return `<li><a href="${SITE_ORIGIN}/collections/${encodeURIComponent(cid)}">${escapeHtml(label)}</a></li>`;
            })
            .join('')}</ul></section>`
        : '';

      const blogPostingJsonLd: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: matchedPost.title,
        description,
        image: ogAsset.url,
        datePublished: matchedPost.publishedAt,
        dateModified: matchedPost.updatedAt || matchedPost.publishedAt,
        articleSection: matchedPost.category,
        inLanguage: 'en-IN',
        author: {
          '@type': 'Organization',
          name: matchedPost.author || 'Hightone Ceramic Engineering Desk',
          url: SITE_ORIGIN
        },
        publisher: {
          '@type': 'Organization',
          name: 'Hightone Ceramic',
          url: SITE_ORIGIN,
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_ORIGIN}/favicon.png`
          }
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl
        },
        breadcrumb: {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_ORIGIN}/blog` },
            { '@type': 'ListItem', position: 3, name: matchedPost.title, item: canonicalUrl }
          ]
        }
      };

      const noscriptHtml = `<main><article><h1>${escapeHtml(matchedPost.title)}</h1><p>${escapeHtml(
        matchedPost.excerpt
      )}</p><p>By ${escapeHtml(matchedPost.author)} · ${escapeHtml(matchedPost.publishedAt)} · ${
        matchedPost.readTimeMinutes
      } min read</p>${renderMarkdownExcerptHtml(matchedPost.content)}${relatedHtml}</article>${buildNavLinksHtml(
        allCollections
      )}</main>`;

      const slugKey = normalizeSlug(matchedPost.slug);
      const faqEntries = BLOG_FAQ_ENTRIES[slugKey];
      const faqSchema = faqEntries && faqEntries.length > 0 ? buildFaqJsonLd(faqEntries) : null;

      return {
        title,
        description,
        keywords,
        canonicalUrl,
        image: ogAsset.url,
        imageMime: ogAsset.mime,
        imageAlt: matchedPost.coverImageAlt || matchedPost.title,
        ogType: 'article',
        jsonLdList: faqSchema ? [blogPostingJsonLd, faqSchema] : [blogPostingJsonLd],
        noscriptHtml,
        allCollections
      };
    }

    // Blog directory index (/blog)
    const title = 'Sanitaryware Technical Guides & B2B Blog | Hightone Ceramic Thangadh';
    const description =
      'Engineering guides, rough-in dimensions, dealer procurement playbooks, and vitreous ceramic quality insights from Hightone Ceramic in Thangadh, Gujarat.';
    const canonicalUrl = `${SITE_ORIGIN}/blog`;
    const ogAsset = resolveOgImageAsset('blog');

    const blogIndexJsonLd: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'Hightone Ceramic Technical Guides & B2B Blog',
      description,
      url: canonicalUrl,
      publisher: {
        '@type': 'Organization',
        name: 'Hightone Ceramic',
        url: SITE_ORIGIN,
        logo: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/favicon.png` }
      },
      blogPost: publishedPosts.map((p) => ({
        '@type': 'BlogPosting',
        headline: p.title,
        description: p.excerpt,
        datePublished: p.publishedAt,
        dateModified: p.updatedAt || p.publishedAt,
        url: `${SITE_ORIGIN}/blog/${encodeURIComponent(p.slug)}`,
        image: resolveOgImageAsset(`blog-${p.slug}`).url
      })),
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: canonicalUrl }
        ]
      }
    };

    const postsListHtml = `<ul>${publishedPosts
      .map(
        (p) =>
          `<li><a href="${SITE_ORIGIN}/blog/${encodeURIComponent(p.slug)}"><strong>${escapeHtml(
            p.title
          )}</strong></a> — ${escapeHtml(p.excerpt)}</li>`
      )
      .join('')}</ul>`;

    return {
      title,
      description,
      keywords:
        'sanitaryware blog India, Thangadh sanitaryware guides, S-trap vs P-trap rough-in, rimless vs siphonic toilet, sanitaryware dealership guide, Hightone Ceramic',
      canonicalUrl,
      image: ogAsset.url || heroFallback,
      imageMime: ogAsset.mime,
      imageAlt: 'Hightone Ceramic Sanitaryware Technical Guides and B2B Blog',
      ogType: 'website',
      jsonLdList: [blogIndexJsonLd],
      noscriptHtml: `<main><h1>Sanitaryware Technical Guides &amp; B2B Blog — Hightone Ceramic</h1><p>${escapeHtml(
        description
      )}</p>${postsListHtml}${buildNavLinksHtml(allCollections)}</main>`,
      allCollections
    };
  }

  if (cleanRoute === 'catalogue') {
    const title = 'Hightone Ceramic 2026 Digital Catalogue & PDF Download';
    const description =
      'Browse our interactive 3D flipbook catalogue or download the 2026 Hightone Ceramic Sanitaryware PDF — 28 collections, 270+ verified models, flush specs & IS 2556 data.';
    const canonicalUrl = `${SITE_ORIGIN}/catalogue`;
    const catalogueImage = `${SITE_ORIGIN}/assets/hero-studio-cover.jpg`;
    const catalogueFaq = buildFaqJsonLd([
      {
        q: 'Does the Hightone Ceramic Digital Catalogue include live dimensions and models?',
        a: 'Yes. Both the interactive 3D flipbook and downloadable PDF catalogue update automatically from Hightone Ceramic’s master product database with all models, dimensions, trap types, Key Features, Flush Technology, Colour Range, and IS 2556 specifications.'
      },
      {
        q: 'Can I download the Hightone Ceramic 2026 Sanitaryware Catalogue as a PDF?',
        a: 'Yes. Visit hightoneceramic.com/catalogue and click Download PDF to generate and save the complete 2026 vector catalogue for offline viewing or B2B project sharing.'
      }
    ]);
    return {
      title,
      description,
      keywords:
        'Hightone Ceramic catalogue PDF, sanitaryware digital catalogue 2026, bathware flipbook, ceramic product brochure download Thangadh, architectural sanitaryware catalog India',
      canonicalUrl,
      image: catalogueImage,
      imageMime: 'image/jpeg',
      imageAlt: 'Hightone Ceramic 2026 Digital Sanitaryware Master Catalogue',
      jsonLdList: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: title,
          description,
          url: canonicalUrl,
          image: catalogueImage,
          isPartOf: { '@type': 'WebSite', name: 'Hightone Ceramic', url: SITE_ORIGIN },
          breadcrumb: {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: 'Digital Catalogue', item: canonicalUrl }
            ]
          }
        },
        catalogueFaq
      ],
      noscriptHtml: `<main><h1>Hightone Ceramic 2026 Digital Catalogue &amp; PDF Download</h1><p>${escapeHtml(
        description
      )}</p>${buildNavLinksHtml(allCollections)}</main>`,
      allCollections
    };
  }

  if (cleanRoute === 'b2b') {
    const title = 'Sanitaryware Manufacturer in Thangadh — Wholesale Dealers & B2B | Hightone';
    const description =
      'Authorized sanitaryware dealership & factory-direct wholesale supply from Hightone Ceramic in Thangadh, Gujarat. Bulk FTL truckload dispatch & direct sales contact number.';
    const canonicalUrl = `${SITE_ORIGIN}/b2b`;
    const ogAsset = resolveOgImageAsset('b2b');
    const b2bFaq = buildFaqJsonLd([
      {
        q: 'Where is Hightone Ceramic manufacturing plant located in Thangadh?',
        a: 'Hightone Ceramic is located at Vagadiya Road, Thangadh - 363 530, District Surendranagar, Gujarat, India. Contact our Sales Desk directly at +91 81412 00924 or hightoneceramic@gmail.com.'
      },
      {
        q: 'Does Hightone Ceramic supply mixed-SKU full truckloads directly to dealers in Gujarat and across India?',
        a: 'Yes. Authorized B2B dealers and project buyers can build mixed-SKU orders across One-Piece Closets, Wall-Hung Toilets, Table-Top Basins, Pedestal Sets, Urinals, and Orissa Pans with direct factory loading from Thangadh.'
      }
    ]);
    return {
      title,
      description,
      keywords:
        'sanitaryware manufacturer in Thangadh, thangadh sanitaryware manufacturers list, sanitaryware dealership Gujarat, ceramic sanitaryware distributor India, thangadh direct wholesale contact number',
      canonicalUrl,
      image: ogAsset.url,
      imageMime: ogAsset.mime,
      imageAlt: 'Hightone Ceramic Factory Direct B2B Truckload Dispatch',
      jsonLdList: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: title,
          description,
          url: canonicalUrl,
          isPartOf: { '@type': 'WebSite', name: 'Hightone Ceramic', url: SITE_ORIGIN }
        },
        b2bFaq
      ],
      noscriptHtml: `<main><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p>${buildNavLinksHtml(
        allCollections
      )}</main>`,
      allCollections
    };
  }

  if (cleanRoute === 'about') {
    const title = 'About Hightone Ceramic | Thangadh Sanitaryware Plant, Specs & Contact';
    const description =
      'Discover Hightone Ceramic factory at Vagadiya Road, Thangadh, Gujarat: 120m ~1,200°C tunnel kiln, IS 2556 quality testing (<0.30% water absorption) & direct sales contact.';
    const canonicalUrl = `${SITE_ORIGIN}/about`;
    const ogAsset = resolveOgImageAsset('about');
    return {
      title,
      description,
      keywords:
        'Hightone Ceramic Thangadh plant, ceramic sanitaryware factory Gujarat, tunnel kiln sanitaryware manufacturing, IS 2556 sanitaryware plant India',
      canonicalUrl,
      image: ogAsset.url,
      imageMime: ogAsset.mime,
      imageAlt: 'Hightone Ceramic Tunnel Kiln Manufacturing Facility in Thangadh',
      jsonLdList: [
        {
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          name: title,
          description,
          url: canonicalUrl,
          isPartOf: { '@type': 'WebSite', name: 'Hightone Ceramic', url: SITE_ORIGIN }
        }
      ],
      noscriptHtml: `<main><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p>${buildNavLinksHtml(
        allCollections
      )}</main>`,
      allCollections
    };
  }

  // Collections directory (/collections) or specific collection (/collections/:slug)
  const rawSlug = String(collectionParam || '').trim();
  const normalizedTarget = canonicalizeCategorySlug(rawSlug);

  if (cleanRoute === 'collections' && (!rawSlug || normalizedTarget === 'all')) {
    const title = '28+ Sanitaryware Collections & Sizes (2026 Catalog) | Hightone Ceramic';
    const description =
      'Browse 270+ vitrified sanitaryware models: One-Piece Closets, Wall-Hung Toilets, Table-Top & Pedestal Wash Basins, Urinals & Orissa Pans direct from Thangadh, Gujarat.';
    const canonicalUrl = `${SITE_ORIGIN}/collections`;
    const ogAsset = resolveOgImageAsset('collections');
    return {
      title,
      description,
      keywords:
        'sanitaryware collections, one piece closet, wall hung toilet, table top basin, Hightone Ceramic catalog, sanitaryware manufacturer Thangadh',
      canonicalUrl,
      image: ogAsset.url,
      imageMime: ogAsset.mime,
      imageAlt: 'Hightone Ceramic Sanitaryware Collections',
      jsonLdList: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: title,
          description,
          url: canonicalUrl,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: allCollections.map((c, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: c.title,
              url: `${SITE_ORIGIN}/collections/${c.id}`
            }))
          }
        }
      ],
      noscriptHtml: `<main><h1>Sanitaryware Collections — Hightone Ceramic</h1><p>${escapeHtml(
        description
      )}</p>${buildNavLinksHtml(allCollections)}</main>`,
      allCollections
    };
  }

  // Find matching collection (supports exact id, alias like 'onepiece' -> 'one-piece', or '-collection' variants)
  const matchedCol =
    allCollections.find((c) => c.id.toLowerCase() === rawSlug.toLowerCase()) ||
    allCollections.find((c) => canonicalizeCategorySlug(c.id) === normalizedTarget) ||
    allCollections.find((c) => canonicalizeCategorySlug(c.id).replace(/-collection$/, '') === normalizedTarget) ||
    allCollections.find((c) => canonicalizeCategorySlug(c.title) === normalizedTarget) ||
    allCollections.find(
      (c) =>
        (normalizedTarget === 'pedestal' && c.id.includes('pedestal')) ||
        (normalizedTarget === 'orissa-pan' && (c.id.includes('orissapan') || c.id.includes('orissa-pan')))
    ) ||
    allCollections[0];

  const colId = matchedCol?.id || normalizedTarget || 'one-piece';
  const colTitle = matchedCol?.title || formatCategoryTitle(colId);
  const customOverride =
    snapshot.collectionSeoMap[colId] ||
    snapshot.collectionSeoMap[rawSlug] ||
    snapshot.collectionSeoMap[normalizedTarget] ||
    {};

  const recommended = matchedCol
    ? buildRecommendedCollectionSeo(matchedCol)
    : {
        title: `${colTitle} Manufacturer & Wholesale | Hightone Ceramic`,
        description: `Direct vitrified ceramic ${colTitle.toLowerCase()} manufacturer from Thangadh, Gujarat.`,
        keywords: `${colTitle.toLowerCase()}, ceramic sanitaryware, Hightone Ceramic Thangadh`
      };

  const title = (customOverride.title || recommended.title).trim();
  const description = (customOverride.description || recommended.description).trim();
  const keywords = (customOverride.keywords || recommended.keywords).trim();
  const canonicalUrl = `${SITE_ORIGIN}/collections/${colId}`;

  const colProducts = snapshot.products.filter((p) => {
    const pNorm = canonicalizeCategorySlug(p.category);
    return pNorm === canonicalizeCategorySlug(colId) || p.category.toLowerCase() === colId.toLowerCase();
  });

  // Use baked static Edge CDN image if present in manifest, otherwise fallback to /og-image proxy
  const ogAsset = resolveOgImageAsset(colId);
  const resolvedImage = ogAsset.url;

  const collectionJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    url: canonicalUrl,
    image: resolvedImage,
    isPartOf: {
      '@type': 'WebSite',
      name: 'Hightone Ceramic',
      url: SITE_ORIGIN
    },
    about: {
      '@type': 'Thing',
      name: colTitle
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${SITE_ORIGIN}/`
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Collections',
          item: `${SITE_ORIGIN}/collections`
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: colTitle,
          item: canonicalUrl
        }
      ]
    }
  };

  if (colProducts.length > 0) {
    collectionJsonLd.mainEntity = {
      '@type': 'ItemList',
      numberOfItems: colProducts.length,
      itemListElement: colProducts.slice(0, 30).map((prod, idx) => {
        const prodAnchor = `${canonicalUrl}#${encodeURIComponent(normalizeSlug(prod.name || prod.id) || String(idx + 1))}`;
        const prodImg = normalizeCrawlerImageUrl(prod.imageUrl);
        return {
          '@type': 'ListItem',
          position: idx + 1,
          name: prod.name,
          url: prodAnchor,
          item: {
            '@type': 'Thing',
            name: prod.name,
            url: prodAnchor,
            ...(prodImg ? { image: prodImg } : {}),
            description: [colTitle, prod.series, prod.dimensionsText, prod.trapType].filter(Boolean).join(' • ')
          }
        };
      })
    };
  }

  const modelsListHtml =
    colProducts.length > 0
      ? `<h2>${escapeHtml(colTitle)} Models (${colProducts.length})</h2><ul>${colProducts
          .slice(0, 40)
          .map(
            (p) =>
              `<li><strong>${escapeHtml(p.name)}</strong>${p.series ? ` (${escapeHtml(p.series)})` : ''}${
                p.dimensionsText ? ` — ${escapeHtml(p.dimensionsText)}` : ''
              }${p.trapType ? ` — ${escapeHtml(p.trapType)}` : ''}</li>`
          )
          .join('')}</ul>`
      : '';

  const noscriptHtml = `<main><h1>${escapeHtml(colTitle)} — Hightone Ceramic Thangadh</h1><p>${escapeHtml(
    matchedCol?.subtitle || ''
  )}</p><p>${escapeHtml(description)}</p>${modelsListHtml}${buildNavLinksHtml(allCollections)}</main>`;

  return {
    title,
    description,
    keywords,
    canonicalUrl,
    image: resolvedImage,
    imageMime: ogAsset.mime,
    imageAlt: `${colTitle} - Hightone Ceramic Sanitaryware Collection`,
    jsonLdList: [collectionJsonLd],
    noscriptHtml,
    allCollections
  };
}
