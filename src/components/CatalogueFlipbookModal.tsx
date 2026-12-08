import React, { useEffect, useMemo, useRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PageFlip } from 'page-flip';
import { BuiltCatalogueData } from '../utils/catalogueBuilder';
import { generateLiveCataloguePdf } from '../utils/generateLiveCataloguePdf';
import { CataloguePageSheet } from './CataloguePageSheet';
import { useToast } from '../context/ToastContext';
import { trackEvent } from '../services/analyticsService';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  LayoutGrid,
  List,
  Loader2,
  Maximize2,
  Minimize2,
  Share2,
  SkipBack,
  SkipForward,
  X,
  ZoomIn,
  ZoomOut
} from 'lucide-react';

interface CatalogueFlipbookModalProps {
  isOpen: boolean;
  catalogue: BuiltCatalogueData;
  initialPage?: number;
  onClose: () => void;
  onOpenQuote?: (interest?: string) => void;
}

export const CatalogueFlipbookModal: React.FC<CatalogueFlipbookModalProps> = ({
  isOpen,
  catalogue,
  initialPage = 1,
  onClose,
  onOpenQuote
}) => {
  const { toastSuccess, toastError } = useToast();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageHostRef = useRef<HTMLDivElement | null>(null);
  const flipInstanceRef = useRef<PageFlip | null>(null);

  const totalPages = catalogue.totalPages;
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [pageInput, setPageInput] = useState<string>(String(initialPage));
  const [isTocOpen, setIsTocOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [viewMode, setViewMode] = useState<'flip' | 'grid'>('flip');
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('landscape');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [pdfStatusText, setPdfStatusText] = useState<string>('');

  // Lock body scroll while viewer is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Mount st-pageflip 3D HTML Book Engine with vector-sharp React sheets
  useEffect(() => {
    if (!isOpen || !stageHostRef.current || catalogue.pages.length === 0) return;

    const host = stageHostRef.current;
    host.innerHTML = '';

    const bookMount = document.createElement('div');
    bookMount.className = 'w-full h-full flex items-center justify-center';
    host.appendChild(bookMount);

    const pageNodes: HTMLElement[] = catalogue.pages.map((pageData) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'w-full h-full bg-white overflow-hidden shadow-inner';
      if (pageData.type === 'cover' || pageData.type === 'back-cover') {
        wrapper.dataset.density = 'hard';
      }
      wrapper.innerHTML = renderToStaticMarkup(<CataloguePageSheet page={pageData} />);
      return wrapper;
    });

    const startIdx = Math.max(0, Math.min(totalPages - 1, initialPage - 1));

    const pageFlip = new PageFlip(bookMount, {
      width: 520,
      height: 736,
      size: 'stretch',
      minWidth: 260,
      maxWidth: 660,
      minHeight: 368,
      maxHeight: 934,
      maxShadowOpacity: 0.45,
      drawShadow: true,
      flippingTime: 720,
      usePortrait: true,
      startZIndex: 10,
      autoSize: true,
      showCover: true,
      mobileScrollSupport: false,
      showPageCorners: true,
      swipeDistance: 30,
      startPage: startIdx
    });

    pageFlip.on('flip', (e) => {
      const zeroIdx = typeof e.data === 'number' ? e.data : pageFlip.getCurrentPageIndex();
      const humanPage = Math.max(1, Math.min(totalPages, zeroIdx + 1));
      setCurrentPage(humanPage);
      setPageInput(String(humanPage));
    });

    pageFlip.on('changeOrientation', (e) => {
      if (e.data === 'portrait' || e.data === 'landscape') {
        setOrientation(e.data);
      }
    });

    pageFlip.loadFromHTML(pageNodes);
    flipInstanceRef.current = pageFlip;
    setCurrentPage(startIdx + 1);
    setPageInput(String(startIdx + 1));

    // Support clicking collection index entries inside Page 3 Index
    const handleDelegatedJump = (ev: MouseEvent) => {
      const target = (ev.target as HTMLElement | null)?.closest('[data-jump-page]') as HTMLElement | null;
      if (!target) return;
      ev.preventDefault();
      ev.stopPropagation();
      const targetPageNum = parseInt(target.getAttribute('data-jump-page') || '', 10);
      if (!isNaN(targetPageNum) && targetPageNum >= 1 && targetPageNum <= totalPages) {
        pageFlip.flip(targetPageNum - 1, 'top');
      }
    };
    host.addEventListener('click', handleDelegatedJump);

    const handleResize = () => {
      try {
        pageFlip.update();
      } catch {}
    };
    window.addEventListener('resize', handleResize);

    return () => {
      host.removeEventListener('click', handleDelegatedJump);
      window.removeEventListener('resize', handleResize);
      flipInstanceRef.current = null;
      try {
        pageFlip.destroy();
      } catch {}
      host.innerHTML = '';
    };
  }, [isOpen, initialPage, catalogue, totalPages]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const goToPage = (targetPage: number, animated = true) => {
    const clamped = Math.max(1, Math.min(totalPages, Math.round(targetPage)));
    setCurrentPage(clamped);
    setPageInput(String(clamped));
    setViewMode('flip');

    const inst = flipInstanceRef.current;
    if (!inst) return;
    if (animated) {
      inst.flip(clamped - 1, 'top');
    } else {
      inst.turnToPage(clamped - 1);
    }
  };

  const handleFlipPrev = () => {
    setViewMode('flip');
    flipInstanceRef.current?.flipPrev('top');
  };

  const handleFlipNext = () => {
    setViewMode('flip');
    flipInstanceRef.current?.flipNext('top');
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowRight') {
        flipInstanceRef.current?.flipNext('top');
      } else if (e.key === 'ArrowLeft') {
        flipInstanceRef.current?.flipPrev('top');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handlePageInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(pageInput, 10);
    if (!isNaN(parsed)) {
      goToPage(parsed, true);
    } else {
      setPageInput(String(currentPage));
    }
  };

  const handleToggleFullscreen = () => {
    if (!rootRef.current) return;
    if (!document.fullscreenElement) {
      rootRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/catalogue`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Hightone Ceramic — Digital Catalogue',
          text: 'View Hightone Ceramic Digital Sanitaryware Catalogue',
          url: shareUrl
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        toastSuccess('Catalogue link copied to clipboard.', 'Link Copied');
      }
    } catch {}
  };

  const handleDownloadPdf = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    setPdfStatusText('Preparing...');
    trackEvent('catalog_download', 'Digital Flipbook Live PDF Download', `Pages: ${totalPages}`);
    try {
      await generateLiveCataloguePdf(
        catalogue,
        'Hightone-Ceramic-Catalogue-2026.pdf',
        (_pct, stage) => setPdfStatusText(stage)
      );
      toastSuccess('Downloaded crisp vector Hightone Ceramic 2026 PDF Catalogue.', 'PDF Ready');
    } catch (err) {
      console.error('PDF generation error:', err);
      toastError('Could not generate PDF. Please try again.', 'PDF Export Error');
    } finally {
      setIsGeneratingPdf(false);
      setPdfStatusText('');
    }
  };

  const activeTocId = useMemo(() => {
    let activeId = catalogue.toc[0]?.id;
    for (const item of catalogue.toc) {
      if (item.page <= currentPage) {
        activeId = item.id;
      }
    }
    return activeId;
  }, [catalogue.toc, currentPage]);

  const groupedToc = useMemo(() => {
    const map = new Map<string, typeof catalogue.toc>();
    for (const item of catalogue.toc) {
      const list = map.get(item.group) || [];
      list.push(item);
      map.set(item.group, list);
    }
    return Array.from(map.entries()).map(([name, items]) => ({ name, items }));
  }, [catalogue.toc]);

  if (!isOpen) return null;

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Hightone Ceramic Digital Flipbook Catalogue"
      className="fixed inset-0 z-50 bg-[#0B192C] text-white flex flex-col select-none animate-fadeIn"
    >
      {/* Top Bar */}
      <header className="h-14 bg-[#0B192C] border-b border-white/15 px-3 sm:px-5 flex items-center justify-between gap-3 shrink-0 z-20">
        <div className="flex items-center space-x-3 min-w-0">
          <button
            type="button"
            onClick={() => setIsTocOpen((prev) => !prev)}
            className={`p-2 rounded-[2px] border transition-colors cursor-pointer ${
              isTocOpen
                ? 'bg-white/15 border-white/30 text-white'
                : 'border-white/15 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
            title="Toggle Table of Contents"
            aria-label="Toggle Table of Contents"
          >
            <List className="w-4 h-4" />
          </button>

          <div className="min-w-0 hidden sm:block">
            <span className="text-sm font-medium text-white truncate block">
              Hightone Ceramic — Live Product Catalogue
            </span>
          </div>
        </div>

        {/* Center Page Counter Input */}
        <form onSubmit={handlePageInputSubmit} className="flex items-center space-x-2 text-xs">
          <span className="text-slate-300 hidden xs:inline">pages:</span>
          <input
            type="text"
            inputMode="numeric"
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            onBlur={handlePageInputSubmit}
            aria-label="Current catalogue page"
            className="w-11 py-1 px-1.5 text-center bg-white text-[#0B192C] font-mono font-semibold rounded-[2px] focus:outline-none"
          />
          <span className="text-slate-300 font-mono">/ {totalPages}</span>
        </form>

        {/* Right Actions */}
        <div className="flex items-center space-x-2">
          {onOpenQuote && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenQuote('Hightone Sanitaryware Master Catalogue');
              }}
              className="hidden md:inline-flex items-center px-3.5 py-1.5 bg-[#1B4980] hover:bg-[#24599A] text-white text-[11px] font-semibold uppercase tracking-wider rounded-[2px] transition-colors cursor-pointer"
            >
              Get Quote
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isGeneratingPdf}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-white hover:bg-[#F6F5F2] disabled:opacity-75 text-[#0B192C] text-[11px] font-semibold uppercase tracking-wider rounded-[2px] transition-colors cursor-pointer"
          >
            {isGeneratingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {isGeneratingPdf ? pdfStatusText || 'Exporting...' : 'Download PDF'}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close digital catalogue"
            className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-[2px] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content Area: Sidebar TOC + 3D Flipbook Stage */}
      <div className="flex-1 flex min-h-0 relative overflow-hidden bg-[#ECEAE4]">

        {/* Left Table of Contents Sidebar */}
        {isTocOpen && (
          <aside className="w-64 sm:w-72 bg-[#0E2038] text-slate-200 border-r border-white/10 flex flex-col shrink-0 z-30 absolute inset-y-0 left-0 lg:static shadow-2xl lg:shadow-none">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D4B499]">
                Table of Contents
              </span>
              <button
                type="button"
                onClick={() => setIsTocOpen(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close Table of Contents"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-2">
              {groupedToc.map((group) => (
                <div key={group.name} className="mb-3">
                  <div className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D4B499]/90 bg-black/15">
                    {group.name}
                  </div>
                  <ul>
                    {group.items.map((item) => {
                      const isActive = activeTocId === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => {
                              goToPage(item.page, true);
                              if (window.innerWidth < 1024) {
                                setIsTocOpen(false);
                              }
                            }}
                            className={`w-full px-4 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer border-b border-white/5 ${
                              isActive
                                ? 'bg-[#194A84] text-white font-semibold'
                                : 'text-slate-300 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <span className="truncate">{item.label}</span>
                            <span className="font-mono text-[11px] text-slate-400 shrink-0">
                              {item.page}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* Center Interactive Stage */}
        <div className="flex-1 relative flex items-center justify-center overflow-hidden">

          {/* 3D Flipbook Stage */}
          <div
            className={`w-full h-full flex items-center justify-center transition-opacity duration-200 ${
              viewMode === 'flip' ? 'opacity-100' : 'opacity-0 pointer-events-none absolute inset-0'
            } ${zoomScale > 1 ? 'overflow-auto' : 'overflow-hidden'}`}
          >
            <div
              className="relative w-full h-full max-w-[1160px] flex items-center justify-center p-3 sm:p-7 lg:p-9 transition-transform duration-300"
              style={{
                transform: `scale(${zoomScale})`,
                transformOrigin: zoomScale > 1 ? 'center top' : 'center center'
              }}
            >
              <div
                ref={stageHostRef}
                className="w-full h-full max-h-[calc(100vh-140px)] flex items-center justify-center drop-shadow-[0_18px_38px_rgba(11,25,44,0.22)]"
              />
            </div>

            {currentPage > 1 && zoomScale === 1 && (
              <button
                type="button"
                onClick={handleFlipPrev}
                aria-label="Previous catalogue page"
                className="hidden sm:flex absolute left-3 md:left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#0B192C] shadow-lg items-center justify-center transition-transform hover:scale-105 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {currentPage < totalPages && zoomScale === 1 && (
              <button
                type="button"
                onClick={handleFlipNext}
                aria-label="Next catalogue page"
                className="hidden sm:flex absolute right-3 md:right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#0B192C] shadow-lg items-center justify-center transition-transform hover:scale-105 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            {/* Corner Brand Badge */}
            <div className="hidden md:flex items-center space-x-2 absolute bottom-4 right-5 pointer-events-none opacity-85">
              <img
                src="/assets/logo-color.png"
                alt="Hightone Ceramic"
                className="h-6 w-auto object-contain"
              />
            </div>
          </div>

          {/* All Pages Grid View Mode (Rendered Crisp Live Vectors) */}
          {viewMode === 'grid' && (
            <div className="w-full h-full overflow-y-auto p-4 sm:p-8 bg-[#ECEAE4]">
              <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#D4D0C7]">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0B192C]">
                    All Catalogue Pages ({totalPages})
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewMode('flip')}
                    className="text-xs font-semibold text-[#8B5E3C] hover:text-[#0B192C] cursor-pointer"
                  >
                    Back to 3D Flipbook →
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {catalogue.pages.map((pageData) => {
                    const pNum = pageData.pageNumber;
                    const isCurrent = pNum === currentPage;
                    const label =
                      pageData.type === 'cover'
                        ? 'Cover'
                        : pageData.type === 'about'
                        ? 'About Us'
                        : pageData.type === 'index'
                        ? 'Index'
                        : pageData.type === 'key-features'
                        ? 'Key Features'
                        : pageData.type === 'flush-technology'
                        ? 'Flush Technology'
                        : pageData.type === 'catalogue-grid'
                        ? pageData.sections.map((s) => s.category.title).join(' · ')
                        : pageData.type === 'collection-showcase-grid'
                        ? pageData.collections.map((c) => c.category.title).join(' · ')
                        : pageData.type === 'colour-range'
                        ? 'Colour Range'
                        : pageData.type === 'technical-spec'
                        ? 'Technical Spec'
                        : 'Back Cover';

                    return (
                      <button
                        key={pNum}
                        type="button"
                        onClick={() => goToPage(pNum, true)}
                        className={`group text-left bg-white rounded-[2px] overflow-hidden border transition-all cursor-pointer ${
                          isCurrent
                            ? 'border-[#0B192C] ring-2 ring-[#0B192C]/30 shadow-md'
                            : 'border-[#E6E4DF] hover:border-[#0B192C] hover:shadow-md'
                        }`}
                      >
                        <div className="relative aspect-[520/736] bg-white overflow-hidden pointer-events-none">
                          <div
                            className="origin-top-left w-[520px] h-[736px]"
                            style={{ transform: 'scale(0.38)' }}
                          >
                            <CataloguePageSheet page={pageData} />
                          </div>
                        </div>
                        <div className="px-2.5 py-1.5 border-t border-[#F0EEE9] flex items-center justify-between gap-2 text-[10.5px] text-[#0B192C]">
                          <span className="truncate font-medium">{label}</span>
                          <span className="font-mono text-[#8B5E3C] shrink-0">P.{pNum}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Reader Toolbar */}
      <footer className="h-12 bg-[#0B192C] border-t border-white/15 px-1.5 sm:px-6 flex items-center justify-center gap-0.5 sm:gap-3 shrink-0 z-20 text-slate-200 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setIsTocOpen((prev) => !prev)}
          title="Table of Contents"
          className={`p-1.5 sm:p-2 rounded-[2px] hover:bg-white/10 transition-colors cursor-pointer shrink-0 ${isTocOpen ? 'text-[#D4B499]' : ''}`}
        >
          <List className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        <button
          type="button"
          onClick={() => setViewMode((prev) => (prev === 'flip' ? 'grid' : 'flip'))}
          title="All Pages Grid View"
          className={`p-1.5 sm:p-2 rounded-[2px] hover:bg-white/10 transition-colors cursor-pointer shrink-0 ${viewMode === 'grid' ? 'text-[#D4B499]' : ''}`}
        >
          <LayoutGrid className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        <span className="h-4 sm:h-5 w-[1px] bg-white/15 mx-0.5 sm:mx-1 shrink-0" />

        <button
          type="button"
          onClick={() => goToPage(1, true)}
          disabled={currentPage <= 1}
          title="First Page"
          className="p-1.5 sm:p-2 rounded-[2px] hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer shrink-0"
        >
          <SkipBack className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        <button
          type="button"
          onClick={handleFlipPrev}
          disabled={currentPage <= 1}
          title="Previous Page"
          className="p-1.5 sm:p-2 rounded-[2px] hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        <span className="text-[11px] font-mono text-slate-300 px-1.5 hidden sm:inline shrink-0">
          {orientation === 'landscape' && currentPage > 1 && currentPage < totalPages
            ? `${currentPage}–${Math.min(totalPages, currentPage + 1)} / ${totalPages}`
            : `${currentPage} / ${totalPages}`}
        </span>

        <button
          type="button"
          onClick={handleFlipNext}
          disabled={currentPage >= totalPages}
          title="Next Page"
          className="p-1.5 sm:p-2 rounded-[2px] hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer shrink-0"
        >
          <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        <button
          type="button"
          onClick={() => goToPage(totalPages, true)}
          disabled={currentPage >= totalPages}
          title="Last Page"
          className="p-1.5 sm:p-2 rounded-[2px] hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer shrink-0"
        >
          <SkipForward className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        <span className="h-4 sm:h-5 w-[1px] bg-white/15 mx-0.5 sm:mx-1 shrink-0" />

        <button
          type="button"
          onClick={handleShare}
          title="Share Digital Catalogue"
          className="p-1.5 sm:p-2 rounded-[2px] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        >
          <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={isGeneratingPdf}
          title="Download Live PDF Catalogue"
          className="p-1.5 sm:p-2 rounded-[2px] hover:bg-white/10 disabled:opacity-40 transition-colors cursor-pointer shrink-0"
        >
          {isGeneratingPdf ? <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" /> : <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
        </button>

        <button
          type="button"
          onClick={() => {
            setViewMode('flip');
            setZoomScale((z) => (z >= 1.8 ? 1 : Number((z + 0.4).toFixed(1))));
          }}
          title={zoomScale > 1 ? `Zoom (${Math.round(zoomScale * 100)}%)` : 'Zoom In'}
          className={`p-1.5 sm:p-2 rounded-[2px] hover:bg-white/10 transition-colors cursor-pointer shrink-0 ${zoomScale > 1 ? 'text-[#D4B499]' : ''}`}
        >
          {zoomScale >= 1.8 ? <ZoomOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <ZoomIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
        </button>

        <button
          type="button"
          onClick={handleToggleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          className="p-1.5 sm:p-2 rounded-[2px] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
        </button>
      </footer>
    </div>
  );
};
