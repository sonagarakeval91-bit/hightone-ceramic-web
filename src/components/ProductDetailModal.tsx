import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ProductItem, CategoryMeta } from '../types';
import { useWebsiteData } from '../context/DataContext';
import { trackEvent, trackDwellTime, formatDwellTime } from '../services/analyticsService';
import { normalizeImageUrl } from '../utils/imageUrl';
import { sanitizePhoneForWhatsApp, sanitizePhoneForTel } from '../utils/phone';
import {
  X,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  PhoneCall
} from 'lucide-react';

interface ProductDetailModalProps {
  product: ProductItem | null;
  allProducts?: ProductItem[];
  categoryMeta?: CategoryMeta | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct?: (product: ProductItem) => void;
  onOpenQuote: (productInterest?: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  allProducts = [],
  categoryMeta,
  isOpen,
  onClose,
  onSelectProduct,
  onOpenQuote
}) => {
  const { companyInfo } = useWebsiteData();

  const [zoomScale, setZoomScale] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [imageError, setImageError] = useState<boolean>(false);

  const imageContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
    setIsDragging(false);
    setImageError(false);
  }, [product?.id]);

  useEffect(() => {
    if (!isOpen || !product) return;
    const startTime = Date.now();
    const prodName = product.name;

    return () => {
      const elapsedSeconds = (Date.now() - startTime) / 1000;
      if (elapsedSeconds >= 2) {
        trackDwellTime(
          'product_dwell',
          prodName,
          elapsedSeconds,
          `Inspected ${prodName} for ${formatDwellTime(elapsedSeconds)}`
        );
      }
    };
  }, [isOpen, product?.id]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const currentIndex =
    product && allProducts.length > 0
      ? allProducts.findIndex((p) => p.id === product.id)
      : -1;

  const handleNextProduct = useCallback(() => {
    if (currentIndex >= 0 && currentIndex < allProducts.length - 1 && onSelectProduct) {
      onSelectProduct(allProducts[currentIndex + 1]);
    } else if (allProducts.length > 1 && onSelectProduct) {
      onSelectProduct(allProducts[0]);
    }
  }, [currentIndex, allProducts, onSelectProduct]);

  const handlePrevProduct = useCallback(() => {
    if (currentIndex > 0 && onSelectProduct) {
      onSelectProduct(allProducts[currentIndex - 1]);
    } else if (allProducts.length > 1 && onSelectProduct) {
      onSelectProduct(allProducts[allProducts.length - 1]);
    }
  }, [currentIndex, allProducts, onSelectProduct]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        handleNextProduct();
      } else if (e.key === 'ArrowLeft') {
        handlePrevProduct();
      } else if (e.key === '+' || e.key === '=') {
        handleZoomIn();
      } else if (e.key === '-' || e.key === '_') {
        handleZoomOut();
      } else if (e.key === '0') {
        handleResetZoom();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleNextProduct, handlePrevProduct, onClose]);

  const handleZoomIn = () => {
    setZoomScale((prev) => Math.round(Math.min(prev + 0.5, 4) * 10) / 10);
  };

  const handleZoomOut = () => {
    setZoomScale((prev) => {
      const next = Math.max(prev - 0.5, 1);
      if (next <= 1) setPanOffset({ x: 0, y: 0 });
      return Math.round(next * 10) / 10;
    });
  };

  const handleResetZoom = () => {
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const handleToggleZoom = (e: React.MouseEvent) => {
    if (zoomScale > 1) {
      handleResetZoom();
    } else {
      if (imageContainerRef.current) {
        const rect = imageContainerRef.current.getBoundingClientRect();
        const offsetX = (e.clientX - rect.left - rect.width / 2) * -0.5;
        const offsetY = (e.clientY - rect.top - rect.height / 2) * -0.5;
        setPanOffset({ x: offsetX, y: offsetY });
      }
      setZoomScale(2.2);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      setZoomScale((prev) => Math.min(prev + 0.25, 4));
    } else {
      setZoomScale((prev) => {
        const next = Math.max(prev - 0.25, 1);
        if (next <= 1) setPanOffset({ x: 0, y: 0 });
        return next;
      });
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomScale <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || zoomScale <= 1) return;
    const maxBound = (zoomScale - 1) * 350;
    const newX = Math.max(Math.min(e.clientX - dragStart.x, maxBound), -maxBound);
    const newY = Math.max(Math.min(e.clientY - dragStart.y, maxBound), -maxBound);
    setPanOffset({ x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (zoomScale <= 1 || e.touches.length !== 1) return;
    setIsDragging(true);
    const touch = e.touches[0];
    setDragStart({ x: touch.clientX - panOffset.x, y: touch.clientY - panOffset.y });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || zoomScale <= 1 || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const maxBound = (zoomScale - 1) * 300;
    const newX = Math.max(Math.min(touch.clientX - dragStart.x, maxBound), -maxBound);
    const newY = Math.max(Math.min(touch.clientY - dragStart.y, maxBound), -maxBound);
    setPanOffset({ x: newX, y: newY });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  if (!isOpen || !product) return null;

  const rawImage = product.imageUrl || categoryMeta?.coverImage || '';
  const displayImage = normalizeImageUrl(rawImage);
  const primaryPhone = companyInfo.primary_phone;

  const displayTitle =
    product.series && !product.name.toLowerCase().includes(product.series.toLowerCase())
      ? `${product.series} – ${product.name}`
      : product.name;

  const formattedDimension =
    product.dimensions?.formatted ||
    (product.dimensions && product.dimensions.length > 0 && product.dimensions.width > 0
      ? `${product.dimensions.length} × ${product.dimensions.width}${
          product.dimensions.height > 0 ? ` × ${product.dimensions.height}` : ''
        } ${product.dimensions.unit || 'mm'}`
      : '660 × 380 × 650 mm');

  const specRows: { label: string; value: string }[] = [
    { label: 'Dimension', value: formattedDimension },
    ...(product.trapType && !['-', 'n/a', 'na', 'none'].includes(product.trapType.trim().toLowerCase())
      ? [{ label: 'Trap Rough-In', value: product.trapType }]
      : []),
    ...(product.flushType && product.flushType.trim() ? [{ label: 'Flush System', value: product.flushType }] : []),
    ...(product.waterAbsorption && product.waterAbsorption.trim()
      ? [{ label: 'Body Density', value: product.waterAbsorption }]
      : [])
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-[#07111E]/85 backdrop-blur-md animate-fadeIn select-none"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl max-h-[92vh] bg-white rounded-[2px] shadow-2xl border border-[#E6E4DF] overflow-hidden flex flex-col lg:flex-row"
      >
        <div className="absolute top-3 right-3 z-30 flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-[2px] bg-white/90 hover:bg-white text-[#0B192C] border border-[#E6E4DF] transition-colors cursor-pointer shadow-sm"
            title="Close large view (Esc)"
            aria-label="Close"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Left: Interactive White Gallery Canvas */}
        <div className="relative flex-1 bg-white flex flex-col justify-between overflow-hidden min-h-[300px] sm:min-h-[400px] lg:min-h-[560px]">
          {allProducts.length > 1 && currentIndex >= 0 && (
            <div className="absolute top-3.5 left-3.5 z-20">
              <span className="px-3 py-1 rounded-[2px] bg-[#F6F5F2]/90 text-[#0B192C] text-[11px] font-mono font-medium border border-[#E6E4DF]">
                {currentIndex + 1} / {allProducts.length}
              </span>
            </div>
          )}

          <div
            ref={imageContainerRef}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onDoubleClick={handleToggleZoom}
            className={`relative flex-1 w-full h-full flex items-center justify-center overflow-hidden cursor-${
              zoomScale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in'
            }`}
            style={{ touchAction: 'none' }}
          >
            <div
              className="relative transition-transform duration-100 ease-out flex items-center justify-center max-w-full max-h-full p-3 sm:p-8"
              style={{
                transform: `scale(${zoomScale}) translate(${panOffset.x / zoomScale}px, ${panOffset.y / zoomScale}px)`,
                transformOrigin: 'center center'
              }}
            >
              <img
                src={
                  imageError
                    ? categoryMeta?.coverImage ||
                      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80'
                    : displayImage
                }
                alt={product.name}
                referrerPolicy="no-referrer"
                loading="eager"
                draggable={false}
                onError={() => setImageError(true)}
                className="max-w-full max-h-[48vh] sm:max-h-[58vh] lg:max-h-[72vh] w-auto h-auto object-contain select-none pointer-events-none"
              />
            </div>

            {allProducts.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevProduct();
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-[2px] bg-white/90 hover:bg-white text-[#0B192C] border border-[#E6E4DF] transition-colors cursor-pointer shadow-sm"
                title="Previous model in collection (Left Arrow)"
                aria-label="Previous model"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}

            {allProducts.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNextProduct();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-[2px] bg-white/90 hover:bg-white text-[#0B192C] border border-[#E6E4DF] transition-colors cursor-pointer shadow-sm"
                title="Next model in collection (Right Arrow)"
                aria-label="Next model"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}

            <div className="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleZoom}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#F6F5F2]/95 hover:bg-white text-[#0B192C] border border-[#E6E4DF] text-[11px] font-medium shadow-sm transition-colors cursor-pointer"
                title={zoomScale > 1 ? 'Click to reset view (1x)' : 'Click to zoom in (2.2x)'}
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>{zoomScale > 1 ? `${Math.round(zoomScale * 100)}% · Reset` : 'Zoom'}</span>
              </button>

              {zoomScale > 1 && (
                <div className="inline-flex items-center bg-[#F6F5F2]/95 rounded-[2px] border border-[#E6E4DF] p-0.5 shadow-sm">
                  <button
                    type="button"
                    onClick={handleZoomOut}
                    className="p-1 text-[#0B192C] hover:bg-white transition-colors cursor-pointer"
                    title="Zoom Out"
                    aria-label="Zoom Out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleZoomIn}
                    disabled={zoomScale >= 4}
                    className="p-1 text-[#0B192C] hover:bg-white disabled:opacity-40 transition-colors cursor-pointer"
                    title="Zoom In"
                    aria-label="Zoom In"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Architectural Specification Sheet */}
        <div className="w-full lg:w-[440px] xl:w-[480px] bg-[#F6F5F2] flex flex-col justify-between p-5 sm:p-8 border-t lg:border-t-0 lg:border-l border-[#E6E4DF]">
          <div className="space-y-5 pt-1 sm:pt-3">
            <div className="space-y-2">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8B5E3C] block">
                {categoryMeta?.title || product.category || 'Sanitaryware'}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-light text-[#0B192C] tracking-tight leading-tight">
                {displayTitle}
              </h1>
            </div>

            {/* Clean Architectural Specification Table */}
            <div className="bg-white border border-[#E6E4DF] rounded-[2px] divide-y divide-[#F0EEE9]">
              {specRows.map((row) => (
                <div key={row.label} className="px-4 py-3 flex items-center justify-between gap-4 text-xs sm:text-sm">
                  <span className="text-[#66707D] font-medium shrink-0">{row.label}</span>
                  <span className="font-mono text-[#0B192C] font-medium text-right tabular-nums">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 sm:pt-8 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={`https://wa.me/${sanitizePhoneForWhatsApp(primaryPhone)}?text=${encodeURIComponent(
                  `Hello Hightone Ceramic, I need ex-factory price and dispatch schedule for ${displayTitle}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', `LargeView: ${product.name}`, `Series: ${product.series}`)}
                className="py-3 px-4 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] flex items-center justify-center space-x-2 transition-colors text-center cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>Inquire WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenQuote(`${product.name} (${product.series})`);
                }}
                className="py-3 px-4 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] flex items-center justify-center space-x-2 transition-colors cursor-pointer"
              >
                <span>Request B2B Quote</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-xs text-[#525A65] pt-3 border-t border-[#E6E4DF]">
              <span>Direct Sales Desk</span>
              <a
                href={sanitizePhoneForTel(primaryPhone)}
                onClick={() => trackEvent('call_click', 'ProductDetailModal', displayTitle)}
                className="px-3.5 py-1.5 bg-white border border-[#D4D0C7] hover:border-[#0B192C] text-[#0B192C] font-semibold rounded-[2px] text-xs transition-colors inline-flex items-center space-x-1.5 cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#8B5E3C]" />
                <span>Call Us</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
