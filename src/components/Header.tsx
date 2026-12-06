import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CategoryMeta, PageId } from '../types';
import { useWebsiteData } from '../context/DataContext';
import { buildMergedCategoriesList } from './pages/CollectionsPage';
import { groupCategoriesByFilter } from '../utils/collectionGroups';
import { normalizeImageUrl } from '../services/googleSheetsService';
import {
  Menu,
  X,
  PhoneCall,
  ChevronRight,
  ChevronDown,
  MessageSquare,
  ArrowRight
} from 'lucide-react';
import { sanitizePhoneForTel, sanitizePhoneForWhatsApp } from '../utils/phone';
import { trackEvent } from '../services/analyticsService';

interface HeaderProps {
  currentPage: PageId;
  onNavigate: (page: PageId, category?: string) => void;
  onOpenQuote: (initialInterest?: string) => void;
}

type DesktopMenuId = 'collections' | 'b2b' | 'about' | null;

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  onOpenQuote
}) => {
  const { siteMedia, companyInfo, collectionsMeta, products } = useWebsiteData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<'collections' | 'b2b' | 'about' | null>(null);
  const [mobileCollectionGroup, setMobileCollectionGroup] = useState<string | null>(null);
  const [logoLoadError, setLogoLoadError] = useState(false);
  const [openMenu, setOpenMenu] = useState<DesktopMenuId>(null);
  const [hoveredCategory, setHoveredCategory] = useState<CategoryMeta | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  const categoriesList = useMemo(
    () => buildMergedCategoriesList(collectionsMeta, siteMedia, products),
    [collectionsMeta, siteMedia, products]
  );

  const groupedCollections = useMemo(
    () => groupCategoriesByFilter(categoriesList),
    [categoriesList]
  );

  const previewCategory = hoveredCategory || categoriesList[0] || null;

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleOpenMenu = (menu: DesktopMenuId) => {
    clearCloseTimer();
    setOpenMenu(menu);
  };

  const handleScheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 140);
  };

  const handleNavClick = (page: PageId, category?: string, hash?: string) => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
    onNavigate(page, category);
    if (hash && typeof window !== 'undefined') {
      window.setTimeout(() => {
        window.location.hash = hash;
      }, 30);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const b2bMenuItems = [
    { label: 'Dealer Portal & Orders', hash: '#dealer-portal' },
    { label: 'Create Dealer Order', hash: '#order' },
    { label: 'Become an Authorized Dealer', hash: '#become-dealer' },
    { label: 'Wholesale Inquiry & Dispatch', hash: '#inquiry' }
  ];

  const aboutMenuItems = [
    { label: 'Thangadh Plant Overview', page: 'about' as PageId },
    { label: '1,200°C Tunnel Kiln & QA', page: 'about' as PageId },
    { label: 'Visit Factory & Directions', page: 'about' as PageId },
    { label: 'Technical Journal & Guides', page: 'blog' as PageId }
  ];

  return (
    <header
      ref={headerRef}
      onMouseLeave={handleScheduleClose}
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E6E4DF] transition-colors"
    >
      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative flex items-center justify-between h-14 sm:h-18">
          {/* Mobile Left Hamburger (Kajaria-style centered logo layout) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 -ml-2 text-[#0B192C] rounded-[2px] hover:bg-[#F6F5F2] focus:outline-none transition-colors cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Brand Logo (Dead-center on mobile like Kajaria, left-aligned on desktop) */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center space-x-3 cursor-pointer group focus:outline-none md:static absolute left-1/2 -translate-x-1/2 md:translate-x-0"
            aria-label="Hightone Ceramic Home"
          >
            {!logoLoadError ? (
              <img
                src="/assets/logo-color.png"
                alt="Hightone Ceramic"
                onError={() => setLogoLoadError(true)}
                className="h-9 sm:h-9 w-auto max-w-[175px] sm:max-w-[195px] object-contain"
              />
            ) : siteMedia?.logo ? (
              <img
                src={siteMedia.logo}
                alt="Hightone Ceramic"
                className="h-7 sm:h-10 w-auto max-w-[165px] sm:max-w-[190px] object-contain"
              />
            ) : (
              <div className="flex flex-col items-start text-left">
                <span className="font-display text-lg sm:text-xl font-bold tracking-[0.06em] text-[#0B192C] leading-none">
                  HIGHTONE
                </span>
                <span className="text-[9.5px] sm:text-[10px] font-medium tracking-[0.32em] text-[#66707D] uppercase leading-tight mt-0.5">
                  CERAMIC
                </span>
              </div>
            )}
          </button>

          {/* Desktop Navigation Links with Kajaria-Style Dropdowns & Mega-Menu */}
          <nav className="hidden md:flex items-center space-x-6 lg:space-x-8" aria-label="Primary Navigation">
            <a
              href="/"
              onMouseEnter={() => handleOpenMenu(null)}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('home');
              }}
              className={`relative text-[12.5px] uppercase tracking-[0.08em] transition-colors py-5 cursor-pointer whitespace-nowrap focus:outline-none ${
                currentPage === 'home'
                  ? 'text-[#0B192C] font-semibold'
                  : 'text-[#525A65] font-medium hover:text-[#0B192C]'
              }`}
            >
              Home
              {currentPage === 'home' && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0B192C]" />}
            </a>

            {/* Collections Mega-Menu Trigger */}
            <div
              className="relative"
              onMouseEnter={() => handleOpenMenu('collections')}
            >
              <button
                type="button"
                aria-expanded={openMenu === 'collections'}
                onClick={() => handleNavClick('collections', 'all')}
                className={`relative inline-flex items-center space-x-1 text-[12.5px] uppercase tracking-[0.08em] transition-colors py-5 cursor-pointer whitespace-nowrap focus:outline-none ${
                  currentPage === 'collections' || openMenu === 'collections'
                    ? 'text-[#0B192C] font-semibold'
                    : 'text-[#525A65] font-medium hover:text-[#0B192C]'
                }`}
              >
                <span>Collections</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    openMenu === 'collections' ? 'rotate-180 text-[#0B192C]' : ''
                  }`}
                />
                {currentPage === 'collections' && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0B192C]" />
                )}
              </button>
            </div>

            {/* B2B & Dealers Dropdown Trigger */}
            <div
              className="relative"
              onMouseEnter={() => handleOpenMenu('b2b')}
            >
              <button
                type="button"
                aria-expanded={openMenu === 'b2b'}
                onClick={() => handleNavClick('b2b')}
                className={`relative inline-flex items-center space-x-1 text-[12.5px] uppercase tracking-[0.08em] transition-colors py-5 cursor-pointer whitespace-nowrap focus:outline-none ${
                  currentPage === 'b2b' || openMenu === 'b2b'
                    ? 'text-[#0B192C] font-semibold'
                    : 'text-[#525A65] font-medium hover:text-[#0B192C]'
                }`}
              >
                <span>B2B &amp; Dealers</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    openMenu === 'b2b' ? 'rotate-180 text-[#0B192C]' : ''
                  }`}
                />
                {currentPage === 'b2b' && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0B192C]" />
                )}
              </button>

              {openMenu === 'b2b' && (
                <div
                  onMouseEnter={clearCloseTimer}
                  className="absolute left-0 top-full w-64 bg-white border border-[#E6E4DF] shadow-xl py-3 z-50 animate-fadeIn"
                >
                  {b2bMenuItems.map((item) => (
                    <a
                      key={item.hash}
                      href={`/b2b${item.hash}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick('b2b', undefined, item.hash);
                      }}
                      className="block px-5 py-2.5 text-[13px] text-[#3E4652] hover:text-[#0B192C] hover:bg-[#F6F5F2] transition-colors"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Plant & Heritage Dropdown Trigger */}
            <div
              className="relative"
              onMouseEnter={() => handleOpenMenu('about')}
            >
              <button
                type="button"
                aria-expanded={openMenu === 'about'}
                onClick={() => handleNavClick('about')}
                className={`relative inline-flex items-center space-x-1 text-[12.5px] uppercase tracking-[0.08em] transition-colors py-5 cursor-pointer whitespace-nowrap focus:outline-none ${
                  currentPage === 'about' || openMenu === 'about'
                    ? 'text-[#0B192C] font-semibold'
                    : 'text-[#525A65] font-medium hover:text-[#0B192C]'
                }`}
              >
                <span>Plant &amp; Heritage</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    openMenu === 'about' ? 'rotate-180 text-[#0B192C]' : ''
                  }`}
                />
                {currentPage === 'about' && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0B192C]" />
                )}
              </button>

              {openMenu === 'about' && (
                <div
                  onMouseEnter={clearCloseTimer}
                  className="absolute left-0 top-full w-64 bg-white border border-[#E6E4DF] shadow-xl py-3 z-50 animate-fadeIn"
                >
                  {aboutMenuItems.map((item) => (
                    <a
                      key={item.label}
                      href={item.page === 'blog' ? '/blog' : '/about'}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(item.page);
                      }}
                      className="block px-5 py-2.5 text-[13px] text-[#3E4652] hover:text-[#0B192C] hover:bg-[#F6F5F2] transition-colors"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              )}
            </div>

            <a
              href="/blog"
              onMouseEnter={() => handleOpenMenu(null)}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('blog');
              }}
              className={`relative text-[12.5px] uppercase tracking-[0.08em] transition-colors py-5 cursor-pointer whitespace-nowrap focus:outline-none ${
                currentPage === 'blog'
                  ? 'text-[#0B192C] font-semibold'
                  : 'text-[#525A65] font-medium hover:text-[#0B192C]'
              }`}
            >
              Journal
              {currentPage === 'blog' && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0B192C]" />}
            </a>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center space-x-2.5">
            <a
              href={sanitizePhoneForTel(companyInfo.primary_phone)}
              onClick={() => trackEvent('call_click', 'Header Call Us')}
              className="text-xs font-medium text-[#12161B] hover:text-[#0B192C] bg-transparent border border-[#D4D0C7] hover:border-[#0B192C] rounded-[2px] inline-flex items-center space-x-1.5 px-3.5 py-2 transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#8B5E3C]" />
              <span>Call Desk</span>
            </a>

            <button
              onClick={() => onOpenQuote()}
              className="bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-semibold tracking-[0.04em] uppercase px-5 py-2.5 rounded-[2px] border border-[#0B192C] transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0B192C] focus:ring-offset-2"
            >
              Request Quote
            </button>
          </div>

          {/* Mobile Right Action */}
          <div className="flex md:hidden items-center">
            <button
              type="button"
              onClick={() => onOpenQuote()}
              className="bg-[#0B192C] hover:bg-[#162B47] text-white text-[10px] font-semibold tracking-[0.08em] uppercase px-2.5 py-1.5 rounded-[2px] border border-[#0B192C] transition-colors cursor-pointer whitespace-nowrap focus:outline-none"
            >
              Quote
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Full-Width Mega-Menu Panel for Collections (5 Structured Divisions) */}
      {openMenu === 'collections' && (
        <div
          onMouseEnter={clearCloseTimer}
          className="hidden md:block absolute left-0 right-0 top-full bg-white border-b border-[#E6E4DF] shadow-2xl z-50 animate-fadeIn"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-7">
            <div className="grid grid-cols-12 gap-7">

              {/* Left 9 Columns: 5 Divided Collection Groups */}
              <div className="col-span-9 pr-7 border-r border-[#F0EEE9] space-y-5">
                {/* Row 1: Groups 1, 2, 3 */}
                <div className="grid grid-cols-3 gap-x-6 pb-4 border-b border-[#F0EEE9]">
                  {groupedCollections.slice(0, 3).map((group) => (
                    <div key={group.id} className="space-y-2.5">
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B5E3C]">
                        {group.title}
                      </h3>
                      <ul className="space-y-1.5">
                        {group.items.map((cat) => (
                          <li key={cat.id}>
                            <a
                              href={`/collections/${cat.id}`}
                              onMouseEnter={() => setHoveredCategory(cat)}
                              onClick={(e) => {
                                e.preventDefault();
                                handleNavClick('collections', cat.id);
                              }}
                              className="text-[12.5px] leading-snug text-[#3E4652] hover:text-[#0B192C] hover:font-medium transition-colors block"
                            >
                              {cat.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Row 2: Groups 4, 5 + Directory Links */}
                <div className="grid grid-cols-3 gap-x-6">
                  {groupedCollections.slice(3).map((group) => (
                    <div key={group.id} className="space-y-2.5">
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B5E3C]">
                        {group.title}
                      </h3>
                      <ul className="space-y-1.5">
                        {group.items.map((cat) => (
                          <li key={cat.id}>
                            <a
                              href={`/collections/${cat.id}`}
                              onMouseEnter={() => setHoveredCategory(cat)}
                              onClick={(e) => {
                                e.preventDefault();
                                handleNavClick('collections', cat.id);
                              }}
                              className="text-[12.5px] leading-snug text-[#3E4652] hover:text-[#0B192C] hover:font-medium transition-colors block"
                            >
                              {cat.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}

                  {/* Quick Catalog Actions */}
                  <div className="space-y-2.5 flex flex-col justify-between">
                    <div className="space-y-2">
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B192C]">
                        Full Directory
                      </h3>
                      <p className="text-[12px] text-[#66707D] leading-relaxed">
                        Browse all {categoriesList.length} factory series or request the master wholesale catalog.
                      </p>
                    </div>
                    <div className="space-y-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleNavClick('collections', 'all')}
                        className="w-full py-2 px-3 bg-[#0B192C] hover:bg-[#162B47] text-white text-[11px] font-semibold uppercase tracking-[0.1em] rounded-[2px] inline-flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span>View All ({categoriesList.length})</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          onOpenQuote('Complete Ceramic Sanitaryware Catalog');
                        }}
                        className="w-full py-1.5 px-3 border border-[#D4D0C7] hover:border-[#0B192C] text-[#0B192C] text-[11px] font-semibold uppercase tracking-[0.08em] rounded-[2px] text-center transition-colors cursor-pointer"
                      >
                        Request Price List
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right 3 Columns: Featured Visual Preview */}
              <div className="col-span-3 pl-1 flex flex-col justify-center">
                {previewCategory && (
                  <div
                    onClick={() => handleNavClick('collections', previewCategory.id)}
                    className="group cursor-pointer space-y-3"
                  >
                    <div className="aspect-4/3 bg-[#EFECE6] border border-[#E6E4DF] rounded-[2px] overflow-hidden">
                      <img
                        src={normalizeImageUrl(previewCategory.coverImage)}
                        alt={previewCategory.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-[#0B192C] truncate">
                          {previewCategory.title}
                        </span>
                        <span className="inline-flex items-center space-x-1 text-xs font-semibold text-[#8B5E3C] shrink-0">
                          <span>Explore</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                      {previewCategory.subtitle && (
                        <p className="text-[11px] text-[#66707D] line-clamp-2">
                          {previewCategory.subtitle}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E6E4DF] bg-white px-4 pt-3 pb-6 space-y-1.5 shadow-xl animate-fadeIn max-h-[82vh] overflow-y-auto">
          <button
            onClick={() => handleNavClick('home')}
            className={`w-full text-left py-3 px-3.5 rounded-[2px] text-sm flex items-center justify-between transition-colors ${
              currentPage === 'home' ? 'bg-[#F6F5F2] text-[#0B192C] font-semibold' : 'text-[#525A65] font-medium'
            }`}
          >
            <span>Home</span>
            <ChevronRight className="w-4 h-4 text-[#A09D95]" />
          </button>

          {/* Mobile Collections Accordion */}
          <div>
            <button
              onClick={() => setMobileExpanded(mobileExpanded === 'collections' ? null : 'collections')}
              className={`w-full text-left py-3 px-3.5 rounded-[2px] text-sm flex items-center justify-between transition-colors ${
                currentPage === 'collections' ? 'bg-[#F6F5F2] text-[#0B192C] font-semibold' : 'text-[#525A65] font-medium'
              }`}
            >
              <span>Collections</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${mobileExpanded === 'collections' ? 'rotate-180' : ''}`} />
            </button>
            {mobileExpanded === 'collections' && (
              <div className="pl-3 pr-1.5 py-2 space-y-1.5 border-l border-[#E6E4DF] ml-3.5">
                {/* All Collections first at the top for instant access */}
                <button
                  onClick={() => handleNavClick('collections', 'all')}
                  className="w-full text-left py-2 px-3 bg-[#F6F5F2] hover:bg-[#EFECE6] text-xs font-semibold text-[#0B192C] rounded-[2px] flex items-center justify-between transition-colors"
                >
                  <span>All Collections ({categoriesList.length})</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#8B5E3C]" />
                </button>

                {/* Five Collection Divisions below */}
                <div className="space-y-1 pt-1">
                  {groupedCollections.map((group) => {
                    const isOpen = mobileCollectionGroup === group.id;
                    return (
                      <div key={group.id}>
                        <button
                          type="button"
                          onClick={() => setMobileCollectionGroup(isOpen ? null : group.id)}
                          className="w-full text-left py-2 px-2.5 rounded-[2px] flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8B5E3C] hover:bg-[#F9F8F6] transition-colors"
                        >
                          <span className="truncate pr-2">
                            {group.title}{' '}
                            <span className="text-[#66707D] font-normal">({group.items.length})</span>
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 shrink-0 text-[#66707D] transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="pl-3 py-1 space-y-0.5 border-l border-[#F0EEE9] ml-2">
                            {group.items.map((cat) => (
                              <button
                                key={cat.id}
                                onClick={() => handleNavClick('collections', cat.id)}
                                className="w-full text-left py-1.5 px-2 text-xs text-[#3E4652] hover:text-[#0B192C] block"
                              >
                                {cat.title}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Mobile B2B Accordion */}
          <div>
            <button
              onClick={() => setMobileExpanded(mobileExpanded === 'b2b' ? null : 'b2b')}
              className={`w-full text-left py-3 px-3.5 rounded-[2px] text-sm flex items-center justify-between transition-colors ${
                currentPage === 'b2b' ? 'bg-[#F6F5F2] text-[#0B192C] font-semibold' : 'text-[#525A65] font-medium'
              }`}
            >
              <span>B2B &amp; Dealers</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${mobileExpanded === 'b2b' ? 'rotate-180' : ''}`} />
            </button>
            {mobileExpanded === 'b2b' && (
              <div className="pl-4 pr-2 py-1.5 space-y-1 border-l border-[#E6E4DF] ml-3.5">
                {b2bMenuItems.map((item) => (
                  <button
                    key={item.hash}
                    onClick={() => handleNavClick('b2b', undefined, item.hash)}
                    className="w-full text-left py-2 px-2.5 text-xs text-[#3E4652] hover:text-[#0B192C] block"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => handleNavClick('about')}
            className={`w-full text-left py-3 px-3.5 rounded-[2px] text-sm flex items-center justify-between transition-colors ${
              currentPage === 'about' ? 'bg-[#F6F5F2] text-[#0B192C] font-semibold' : 'text-[#525A65] font-medium'
            }`}
          >
            <span>Plant &amp; Heritage</span>
            <ChevronRight className="w-4 h-4 text-[#A09D95]" />
          </button>

          <button
            onClick={() => handleNavClick('blog')}
            className={`w-full text-left py-3 px-3.5 rounded-[2px] text-sm flex items-center justify-between transition-colors ${
              currentPage === 'blog' ? 'bg-[#F6F5F2] text-[#0B192C] font-semibold' : 'text-[#525A65] font-medium'
            }`}
          >
            <span>Journal</span>
            <ChevronRight className="w-4 h-4 text-[#A09D95]" />
          </button>

          <div className="pt-3 mt-2 border-t border-[#E6E4DF] flex flex-col space-y-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenQuote();
              }}
              className="w-full bg-[#0B192C] text-white py-3 text-center text-xs font-semibold uppercase tracking-wider rounded-[2px] cursor-pointer"
            >
              Request Factory Quote
            </button>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`https://wa.me/${sanitizePhoneForWhatsApp(companyInfo.primary_phone)}?text=${encodeURIComponent('Hello Hightone Ceramic, I would like to inquire about wholesale dealership.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-[2px] flex items-center justify-center space-x-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
              <a
                href={sanitizePhoneForTel(companyInfo.primary_phone)}
                className="py-2.5 px-3 text-center text-xs font-semibold text-[#0B192C] border border-[#D4D0C7] rounded-[2px] flex items-center justify-center space-x-1.5"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call Us</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
