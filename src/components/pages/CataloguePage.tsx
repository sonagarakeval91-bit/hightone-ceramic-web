import React, { useMemo, useState } from 'react';
import { PageId } from '../../types';
import { useWebsiteData } from '../../context/DataContext';
import { buildMergedCategoriesList } from './CollectionsPage';
import { buildLiveCatalogue } from '../../utils/catalogueBuilder';
import { generateLiveCataloguePdf } from '../../utils/generateLiveCataloguePdf';
import { CataloguePageSheet } from '../CataloguePageSheet';
import { CatalogueFlipbookModal } from '../CatalogueFlipbookModal';
import { useToast } from '../../context/ToastContext';
import { trackEvent } from '../../services/analyticsService';
import { BookOpen, ChevronRight, Download, Eye, Layers, Loader2, ArrowRight } from 'lucide-react';

interface CataloguePageProps {
  onNavigate: (page: PageId, category?: string) => void;
  onOpenQuote: (productInterest?: string) => void;
}

export const CataloguePage: React.FC<CataloguePageProps> = ({ onNavigate, onOpenQuote }) => {
  const { products, companyInfo, siteMedia, collectionsMeta, colorsList, designCodesList } = useWebsiteData();
  const { toastSuccess, toastError } = useToast();
  const [readerOpen, setReaderOpen] = useState(false);
  const [readerStartPage, setReaderStartPage] = useState(1);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [downloadProgressText, setDownloadProgressText] = useState('');

  const categoriesList = useMemo(
    () => buildMergedCategoriesList(collectionsMeta, siteMedia, products),
    [collectionsMeta, siteMedia, products]
  );

  const liveCatalogue = useMemo(
    () =>
      buildLiveCatalogue({
        categoriesList,
        products,
        companyInfo,
        siteMedia,
        colorsList,
        designCodesList
      }),
    [categoriesList, products, companyInfo, siteMedia, colorsList, designCodesList]
  );

  const coverPage = liveCatalogue.pages[0];

  const openFlipbookAtPage = (page: number) => {
    setReaderStartPage(page);
    setReaderOpen(true);
    trackEvent('collection_view', 'Open Live Digital Flipbook', `Start Page: ${page}`);
  };

  const handleDownloadLivePdf = async () => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    setDownloadProgressText('Generating...');
    trackEvent('catalog_download', 'Live Sheet Catalogue PDF Download', `Pages: ${liveCatalogue.totalPages}`);
    try {
      await generateLiveCataloguePdf(
        liveCatalogue,
        'Hightone-Ceramic-Catalogue-2026.pdf',
        (_pct, stage) => setDownloadProgressText(stage)
      );
      toastSuccess(
        'Downloaded crisp vector Hightone Ceramic 2026 PDF Catalogue synced with your live catalog.',
        'PDF Ready'
      );
    } catch (err) {
      console.error('PDF export failed:', err);
      toastError('Could not generate PDF. Please try again.', 'PDF Error');
    } finally {
      setIsDownloadingPdf(false);
      setDownloadProgressText('');
    }
  };

  // Group chapters by the 5 divisions (exclude Overview from quick chapter columns; link Overview in top pill bar)
  const divisionChapters = useMemo(() => {
    const groups = new Map<string, typeof liveCatalogue.toc>();
    for (const entry of liveCatalogue.toc) {
      if (entry.group === 'Overview') continue;
      const list = groups.get(entry.group) || [];
      list.push(entry);
      groups.set(entry.group, list);
    }
    return Array.from(groups.entries()).map(([title, items]) => ({ title, items }));
  }, [liveCatalogue.toc]);

  return (
    <div className="bg-[#F6F5F2] pb-20">
      {/* 1. Architectural Masthead */}
      <section className="bg-white border-b border-[#E6E4DF] pt-8 pb-10 sm:pt-12 sm:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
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
            <span className="text-[#0B192C] font-medium">Digital Catalogue</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8B5E3C] block">
                LIVE DIGITAL CATALOGUE · 2026 MASTER EDITION
              </span>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-light text-[#0B192C] tracking-tight leading-tight">
                Hightone Sanitaryware Master Catalogue
              </h1>
              <p className="text-xs sm:text-sm text-[#525A65] leading-relaxed">
                Generated directly from our verified manufacturing catalog ({categoriesList.length} collections · {products.length} models · {liveCatalogue.totalPages} crisp pages). Flip interactively online or download as a clean vector PDF.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openFlipbookAtPage(1)}
                className="px-5 py-2.5 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] inline-flex items-center space-x-2 transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Read Flipbook</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadLivePdf}
                disabled={isDownloadingPdf}
                className="px-5 py-2.5 bg-white hover:bg-[#F6F5F2] disabled:opacity-70 text-[#0B192C] border border-[#0B192C] text-xs font-semibold uppercase tracking-wider rounded-[2px] inline-flex items-center space-x-2 transition-colors cursor-pointer"
              >
                {isDownloadingPdf ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>{isDownloadingPdf ? downloadProgressText || 'Generating PDF...' : 'Download PDF'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Kajaria-Inspired Cover Showcase + 5-Division Chapter Index */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

          {/* Left: Featured Cover Card matching Kajaria VIEW | DOWNLOAD Pattern */}
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <div className="w-full max-w-[370px] bg-white border border-[#E6E4DF] rounded-[2px] p-6 sm:p-7 shadow-sm">
              <div
                onClick={() => openFlipbookAtPage(1)}
                className="relative mx-auto w-[250px] sm:w-[270px] pt-3 cursor-pointer group"
              >
                <div
                  className="absolute top-1 left-2 right-1 bottom-4 bg-[#8B5E3C] -rotate-2 rounded-[1px] transition-transform duration-300 group-hover:-rotate-3"
                  aria-hidden="true"
                />
                <div className="relative aspect-[520/736] bg-[#14110F] border border-[#D4D0C7] shadow-xl overflow-hidden">
                  {coverPage && (
                    <div className="w-[520px] h-[736px] origin-top-left scale-[0.48077] sm:scale-[0.51923] pointer-events-none">
                      <CataloguePageSheet page={coverPage} />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-[#0B192C]/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                    <span className="px-4 py-2 bg-white text-[#0B192C] text-xs font-semibold uppercase tracking-wider rounded-[2px] shadow-md inline-flex items-center space-x-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Open Flipbook</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-center pt-6 space-y-1.5">
                <h2 className="font-display text-lg font-medium tracking-[0.06em] uppercase text-[#0B192C]">
                  HIGHTONE MASTER CATALOGUE
                </h2>
                <p className="text-xs text-[#66707D]">
                  Live 2026 Edition · {liveCatalogue.totalPages} Pages · Vector PDF
                </p>
              </div>

              {/* Clean Split VIEW | DOWNLOAD Footer Strip */}
              <div className="mt-5 pt-4 border-t border-[#E6E4DF] grid grid-cols-2 divide-x divide-[#E6E4DF]">
                <button
                  type="button"
                  onClick={() => openFlipbookAtPage(1)}
                  className="py-1.5 flex items-center justify-center space-x-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#0B192C] hover:text-[#8B5E3C] transition-colors cursor-pointer"
                >
                  <span>View</span>
                  <Eye className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleDownloadLivePdf}
                  disabled={isDownloadingPdf}
                  className="py-1.5 flex items-center justify-center space-x-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#0B192C] hover:text-[#8B5E3C] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {isDownloadingPdf ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Download</span>
                      <Download className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Interactive 5-Division Chapter Jump Index */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-[#E6E4DF] rounded-[2px] p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E6E4DF]">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8B5E3C] block">
                    LIVE COLLECTION DIRECTORY
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl font-light text-[#0B192C]">
                    Jump to Any Collection Inside the Flipbook
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => openFlipbookAtPage(2)}
                    className="text-[#66707D] hover:text-[#0B192C] cursor-pointer"
                  >
                    About (02)
                  </button>
                  <span className="text-[#D4D0C7]">·</span>
                  <button
                    type="button"
                    onClick={() => openFlipbookAtPage(3)}
                    className="text-[#66707D] hover:text-[#0B192C] cursor-pointer"
                  >
                    Index (03)
                  </button>
                  <span className="text-[#D4D0C7]">·</span>
                  <button
                    type="button"
                    onClick={() => openFlipbookAtPage(4)}
                    className="text-[#66707D] hover:text-[#0B192C] cursor-pointer"
                  >
                    Features (04)
                  </button>
                  <span className="text-[#D4D0C7]">·</span>
                  <button
                    type="button"
                    onClick={() => openFlipbookAtPage(5)}
                    className="text-[#66707D] hover:text-[#0B192C] cursor-pointer"
                  >
                    Flush Tech (05)
                  </button>
                  <span className="text-[#D4D0C7]">·</span>
                  <button
                    type="button"
                    onClick={() => openFlipbookAtPage(Math.max(1, liveCatalogue.totalPages - 2))}
                    className="text-[#66707D] hover:text-[#0B192C] cursor-pointer"
                  >
                    Colours
                  </button>
                  <span className="text-[#D4D0C7]">·</span>
                  <button
                    type="button"
                    onClick={() => openFlipbookAtPage(Math.max(1, liveCatalogue.totalPages - 1))}
                    className="text-[#0B192C] hover:text-[#8B5E3C] inline-flex items-center space-x-1 cursor-pointer"
                  >
                    <span>Tech Spec</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                {divisionChapters.map((group) => (
                  <div key={group.title} className="space-y-2">
                    <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#8B5E3C] pb-1.5 border-b border-[#F0EEE9]">
                      {group.title}
                    </h3>
                    <ul className="space-y-1">
                      {group.items.map((sec) => (
                        <li key={sec.id}>
                          <button
                            type="button"
                            onClick={() => openFlipbookAtPage(sec.page)}
                            className="w-full py-1 px-2 -mx-2 rounded-[2px] hover:bg-[#F6F5F2] flex items-baseline justify-between gap-2 text-xs text-[#3E4652] hover:text-[#0B192C] transition-colors cursor-pointer group"
                          >
                            <span className="text-left leading-snug group-hover:font-medium">{sec.label}</span>
                            <span className="font-mono text-[11px] text-[#8B5E3C] shrink-0">
                              P. {String(sec.page).padStart(2, '0')}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Footer Action */}
              <div className="pt-4 border-t border-[#E6E4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-[#66707D] inline-flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-[#8B5E3C]" />
                  <span>Need wholesale trade pricing alongside the digital catalogue?</span>
                </span>
                <button
                  type="button"
                  onClick={() => onOpenQuote('Dealer Price List & Master Catalogue')}
                  className="text-xs font-semibold uppercase tracking-wider text-[#0B192C] hover:text-[#8B5E3C] inline-flex items-center space-x-1.5 cursor-pointer"
                >
                  <span>Request Dealer Price List</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Full-Screen 3D Page-Flip Modal */}
      <CatalogueFlipbookModal
        isOpen={readerOpen}
        catalogue={liveCatalogue}
        initialPage={readerStartPage}
        onClose={() => setReaderOpen(false)}
        onOpenQuote={onOpenQuote}
      />
    </div>
  );
};
