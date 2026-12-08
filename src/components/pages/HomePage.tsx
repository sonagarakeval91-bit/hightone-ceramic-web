import React, { useEffect, useState } from 'react';
import { PageId, CategoryMeta } from '../../types';
import { useWebsiteData } from '../../context/DataContext';
import { CATEGORIES_META, buildMergedCategoriesList } from './CollectionsPage';
import { normalizeCategory, normalizeImageUrl } from '../../services/googleSheetsService';
import { sanitizePhoneForTel, sanitizePhoneForWhatsApp } from '../../utils/phone';
import {
  PhoneCall,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Building2,
  Truck,
  ShieldCheck,
  MessageSquare,
  Layers
} from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onOpenQuote: (productInterest?: string) => void;
  onSelectCollectionCategory?: (category: string) => void;
}

interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  fallbackImage: string;
  objectPositionClass: string;
  ctaLabel: string;
  onAction: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenQuote,
  onSelectCollectionCategory
}) => {
  const { products, siteMedia, collectionsMeta, companyInfo } = useWebsiteData();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const categoriesList: CategoryMeta[] = buildMergedCategoriesList(collectionsMeta, siteMedia, products);

  const explicitlyChosenForHome = categoriesList
    .filter((c) => c.showOnHome === true)
    .sort((a, b) => (a.homeOrder ?? a.order ?? 999) - (b.homeOrder ?? b.order ?? 999));

  const homeCategories: CategoryMeta[] =
    explicitlyChosenForHome.length > 0
      ? [
          ...explicitlyChosenForHome,
          ...categoriesList
            .filter((c) => c.showOnHome !== true)
            .sort((a, b) => (a.homeOrder ?? a.order ?? 999) - (b.homeOrder ?? b.order ?? 999))
        ].slice(0, 8)
      : [...categoriesList]
          .sort((a, b) => (a.homeOrder ?? a.order ?? 999) - (b.homeOrder ?? b.order ?? 999))
          .slice(0, 8);

  const heroSlides: HeroSlide[] = [
    {
      id: 'studio',
      title: 'HIGHTONE CERAMIC',
      subtitle: 'Part of Your Life',
      image: '/assets/hero-studio.jpg',
      fallbackImage: normalizeImageUrl(siteMedia.hero_lifestyle),
      objectPositionClass: 'object-[50%_34%] sm:object-[50%_42%] scale-[1.28] sm:scale-100 origin-[50%_75%]',
      ctaLabel: 'Explore Collections',
      onAction: () => {
        onNavigate('collections');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    {
      id: 'sanitation',
      title: 'The Future of Sanitation',
      subtitle: 'Thangadh, Gujarat',
      image: '/assets/hero-dark-suite.jpg',
      fallbackImage: normalizeImageUrl(siteMedia.hero_lifestyle),
      objectPositionClass: 'object-[67%_38%] sm:object-[50%_42%] scale-[1.26] sm:scale-100 origin-[50%_75%]',
      ctaLabel: 'Explore Collections',
      onAction: () => {
        onNavigate('collections');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    {
      id: 'craft',
      title: 'Precision Ceramic Craft',
      subtitle: '1,200°C Tunnel Kiln Fired',
      image: '/assets/hero-craft-suite.jpg',
      fallbackImage: normalizeImageUrl(siteMedia.tunnel_kiln),
      objectPositionClass: 'object-[55%_40%] sm:object-[50%_42%] scale-[1.26] sm:scale-100 origin-[50%_75%]',
      ctaLabel: 'Plant & Heritage',
      onAction: () => {
        onNavigate('about');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  ];

  useEffect(() => {
    if (isHeroPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [isHeroPaused, heroSlides.length]);

  const currentSlide = heroSlides[activeSlide];

  return (
    <div className="bg-[#F6F5F2]">

      {/* 1. CLEAN STUDIO & PHOTOGRAPHIC FULL-VIEWPORT HERO */}
      <section
        className="relative bg-[#14110F] text-white overflow-hidden"
        onMouseEnter={() => setIsHeroPaused(true)}
        onMouseLeave={() => setIsHeroPaused(false)}
        onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => {
          if (touchStartX === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX;
          const diff = touchStartX - endX;
          if (Math.abs(diff) > 45) {
            setActiveSlide((prev) =>
              diff > 0 ? (prev + 1) % heroSlides.length : (prev - 1 + heroSlides.length) % heroSlides.length
            );
          }
          setTouchStartX(null);
        }}
      >
        <div className="relative min-h-[calc(100dvh-57px)] sm:min-h-[calc(100dvh-73px)] flex flex-col justify-end">
          {/* Unobstructed Studio Photography (Top-74% Stage on Mobile so text sits cleanly below product) */}
          <div className="absolute inset-x-0 top-0 h-[74%] sm:h-full overflow-hidden">
            <img
              key={currentSlide.image}
              src={currentSlide.image}
              alt={currentSlide.title}
              referrerPolicy="no-referrer"
              onError={(e) => {
                if (e.currentTarget.src !== currentSlide.fallbackImage) {
                  e.currentTarget.src = currentSlide.fallbackImage;
                }
              }}
              className={`w-full h-full object-cover ${currentSlide.objectPositionClass} transition-opacity duration-700`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#14110F] via-[#14110F]/35 sm:via-black/15 to-transparent pointer-events-none" />
          </div>

          {/* Left / Right Circular Carousel Arrows (Desktop) */}
          <button
            type="button"
            onClick={() => setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
            aria-label="Previous slide"
            className="hidden md:flex absolute left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/85 hover:bg-white text-[#0B192C] items-center justify-center shadow-md transition-transform hover:scale-105 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setActiveSlide((prev) => (prev + 1) % heroSlides.length)}
            aria-label="Next slide"
            className="hidden md:flex absolute right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/85 hover:bg-white text-[#0B192C] items-center justify-center shadow-md transition-transform hover:scale-105 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Centered Minimal Bottom Signature (Leaves Ceramic Stage Unobstructed) */}
          <div className="relative z-10 max-w-5xl w-full mx-auto px-5 sm:px-8 pb-6 sm:pb-10 pt-16 sm:pt-20 text-center space-y-2 sm:space-y-3">
            <h1
              className={`font-display font-light text-white leading-none ${
                currentSlide.id === 'studio'
                  ? 'text-[1.4rem] sm:text-4xl lg:text-[2.65rem] tracking-[0.2em] sm:tracking-[0.22em] uppercase'
                  : 'text-[1.75rem] sm:text-5xl tracking-[-0.02em]'
              }`}
            >
              {currentSlide.title}
            </h1>

            <p className="text-[11px] sm:text-xs uppercase tracking-[0.24em] sm:tracking-[0.26em] text-[#D4B499] font-medium">
              {currentSlide.subtitle}
            </p>

            <div className="pt-1.5 sm:pt-2 flex flex-col items-center space-y-4 sm:space-y-5">
              <button
                type="button"
                onClick={currentSlide.onAction}
                className="inline-flex items-center space-x-2 px-5 sm:px-6 py-2.5 bg-white/95 hover:bg-white text-[#0B192C] text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] rounded-[2px] transition-colors cursor-pointer"
              >
                <span>{currentSlide.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* Minimal Slide Indicator */}
              <div className="flex items-center justify-center space-x-2">
                {heroSlides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Show slide ${idx + 1}`}
                    className={`h-[2px] transition-all duration-300 cursor-pointer ${
                      idx === activeSlide ? 'w-8 bg-white' : 'w-4 bg-white/35 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* 2. SANITARYWARE COLLECTIONS SHOWCASE */}
      <section className="bg-white border-b border-[#E6E4DF] py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-5 border-b border-[#E6E4DF] gap-4">
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-light text-[#0B192C] tracking-tight">
              Sanitaryware Collections
            </h2>

            <button
              onClick={() => {
                onNavigate('collections');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center space-x-2 px-4 py-2.5 border border-[#0B192C] text-xs font-semibold uppercase tracking-[0.08em] text-[#0B192C] hover:bg-[#0B192C] hover:text-white rounded-[2px] transition-colors group cursor-pointer self-start sm:self-auto"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          {/* Collection Cards Grid: 2 cols mobile, 3 cols desktop */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-6">
            {homeCategories.map((cat) => {
              const count = products.filter((p) => {
                const pCat = normalizeCategory(p.category);
                const curCat = normalizeCategory(cat.id);
                return pCat === curCat || p.category.trim().toLowerCase() === cat.id.trim().toLowerCase();
              }).length;

              const handleCardClick = () => {
                if (onSelectCollectionCategory) {
                  onSelectCollectionCategory(cat.id);
                } else {
                  onNavigate('collections');
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
              };

              return (
                <div
                  key={cat.id}
                  onClick={handleCardClick}
                  className="bg-white border border-[#E6E4DF] hover:border-[#0B192C] rounded-[2px] overflow-hidden flex flex-col justify-between transition-all duration-300 group cursor-pointer"
                >
                  <div>
                    <div className="relative aspect-4/3 sm:aspect-16/11 bg-[#EFECE6] overflow-hidden">
                      <img
                        src={normalizeImageUrl(cat.coverImage)}
                        alt={cat.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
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
                      <h3 className="font-display text-sm sm:text-lg font-semibold text-[#0B192C] leading-snug line-clamp-2">
                        {cat.title}
                      </h3>
                    </div>
                  </div>

                  <div className="px-3.5 pb-3.5 sm:px-5 sm:pb-5 pt-2.5 border-t border-[#F0EEE9]">
                    <a
                      href={`/collections/${cat.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                          e.preventDefault();
                          handleCardClick();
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

            {/* 9th Slot: Full Catalog Sage-Olive Feature Card (Harmonized with Collection Photos) */}
            <div
              onClick={() => {
                onNavigate('collections');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="relative overflow-hidden bg-gradient-to-br from-[#5B6350] via-[#464D3E] to-[#2F352A] hover:from-[#636C57] hover:via-[#4C5444] hover:to-[#343B2E] text-white border border-[#464D3E] rounded-[2px] p-5 sm:p-6 flex flex-col justify-between space-y-5 transition-all duration-300 group cursor-pointer col-span-2 sm:col-span-1"
            >
              {/* Subtle warm limestone ambient highlight matching collection room lighting */}
              <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#DFD2BC]/15 blur-2xl" />

              <div className="relative space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E6D9C5]">
                    {categoriesList.length} COLLECTIONS
                  </span>
                  <Layers className="w-4 h-4 text-[#E6D9C5]" />
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-display text-xl sm:text-2xl font-light leading-tight text-white">
                    Explore All Collections
                  </h3>
                  <p className="text-xs text-[#E8E4DC]/90 leading-relaxed">
                    Complete Thangadh vitrified catalog spanning water closets, sculptural basins, pedestals, and commercial fixtures.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10.5px] font-medium text-[#F4EFE6]">
                  <span className="px-2.5 py-1.5 bg-black/15 border border-white/15 rounded-[2px] truncate">
                    One-Piece Closets
                  </span>
                  <span className="px-2.5 py-1.5 bg-black/15 border border-white/15 rounded-[2px] truncate">
                    Wall-Hung Suites
                  </span>
                  <span className="px-2.5 py-1.5 bg-black/15 border border-white/15 rounded-[2px] truncate">
                    Table-Top Basins
                  </span>
                  <span className="px-2.5 py-1.5 bg-black/15 border border-white/15 rounded-[2px] truncate">
                    Urinals &amp; Pans
                  </span>
                </div>
              </div>

              <div className="relative pt-3.5 border-t border-white/15 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-white">
                <span>View Directory</span>
                <ArrowRight className="w-4 h-4 text-[#E6D9C5] group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* 3. B2B PARTNERSHIP & DEALERSHIP PORTAL SPLIT */}
      <section className="bg-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border border-[#E6E4DF] rounded-[2px] bg-[#F6F5F2] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

            <div className="lg:col-span-7 space-y-5">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8B5E3C] block">
                B2B DEALERSHIP PROGRAM
              </span>

              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-light text-[#0B192C] tracking-tight">
                Direct Plant Supply for Showrooms &amp; Projects
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="bg-white border border-[#E6E4DF] p-4 rounded-[2px] space-y-1.5">
                  <Truck className="w-4 h-4 text-[#8B5E3C]" />
                  <span className="block text-xs font-semibold text-[#0B192C]">Consolidated FTL</span>
                  <span className="block text-[11px] text-[#66707D]">Pan-India road dispatch</span>
                </div>
                <div className="bg-white border border-[#E6E4DF] p-4 rounded-[2px] space-y-1.5">
                  <Building2 className="w-4 h-4 text-[#0B192C]" />
                  <span className="block text-xs font-semibold text-[#0B192C]">Direct Plant Billing</span>
                  <span className="block text-[11px] text-[#66707D]">Ex-factory trade slabs</span>
                </div>
                <div className="bg-white border border-[#E6E4DF] p-4 rounded-[2px] space-y-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span className="block text-xs font-semibold text-[#0B192C]">Dealer Order Portal</span>
                  <span className="block text-[11px] text-[#66707D]">Online estimates &amp; tracking</span>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('b2b');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-[#0B192C] hover:text-[#8B5E3C] transition-colors cursor-pointer"
                >
                  <span>Open B2B &amp; Dealer Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onNavigate('catalogue');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-[#8B5E3C] hover:text-[#0B192C] transition-colors cursor-pointer"
                >
                  <span>View &amp; Download Catalogue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Immediate Plant Desk Action Panel */}
            <div className="lg:col-span-5 bg-white border border-[#E6E4DF] p-6 sm:p-8 rounded-[2px] space-y-4">
              <div className="space-y-1 pb-3 border-b border-[#F0EEE9]">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8B5E3C] font-semibold block">
                  DIRECT SALES DESK
                </span>
                <h3 className="font-display text-xl font-semibold text-[#0B192C]">
                  Request Trade Price List
                </h3>
              </div>

              <div className="space-y-2.5">
                <a
                  href={`https://wa.me/${sanitizePhoneForWhatsApp(companyInfo.primary_phone)}?text=${encodeURIComponent('Hello Hightone Ceramic, we are interested in becoming a dealer/stockist for sanitaryware.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] flex items-center justify-center space-x-2 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>WhatsApp Inquiry</span>
                </a>

                <button
                  type="button"
                  onClick={() => onOpenQuote('Wholesale Dealership & Price List')}
                  className="w-full py-3 px-4 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] flex items-center justify-center space-x-2 transition-colors cursor-pointer"
                >
                  <span>Request Factory Quote</span>
                </button>

                <a
                  href={sanitizePhoneForTel(companyInfo.primary_phone)}
                  className="w-full py-3 px-4 bg-white hover:bg-[#F6F5F2] text-[#0B192C] border border-[#D4D0C7] hover:border-[#0B192C] text-xs font-semibold uppercase tracking-wider rounded-[2px] flex items-center justify-center space-x-2 transition-colors"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-[#8B5E3C]" />
                  <span>Call Factory Desk</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* 4. PRE-FOOTER ARCHITECTURAL CTA BAR */}
      <section className="bg-[#122640] text-white py-12 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D4B499] block">
              THANGADH, GUJARAT
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-light text-white">
              Direct Ceramic Orders &amp; Dealer Inquiries
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <a
              href={`https://wa.me/${sanitizePhoneForWhatsApp(companyInfo.primary_phone)}?text=${encodeURIComponent('Hello Hightone Ceramic, requesting wholesale dealer price list.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] flex items-center justify-center space-x-2 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Inquiry</span>
            </a>

            <a
              href={sanitizePhoneForTel(companyInfo.primary_phone)}
              className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-[#F6F5F2] text-[#0B192C] text-xs font-semibold uppercase tracking-wider rounded-[2px] flex items-center justify-center space-x-2 transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call Us</span>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
};
