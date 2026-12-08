import React from 'react';
import { PageId } from '../types';
import { useWebsiteData } from '../context/DataContext';
import { cleanGoogleMapsEmbedUrl, DEFAULT_COMPANY_INFO } from '../services/googleSheetsService';
import { ShieldCheck, MapPin, ArrowUpRight } from 'lucide-react';
import { sanitizePhoneForTel, sanitizePhoneForWhatsApp, formatDisplayPhone } from '../utils/phone';
import { ROLE_DEFINITIONS } from '../utils/adminRoles';

interface FooterProps {
  onNavigate: (page: PageId, category?: string) => void;
  onOpenQuote: () => void;
  onOpenSheetModal?: () => void;
  onOpenLegal: (tab: 'privacy' | 'terms') => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenQuote, onOpenSheetModal, onOpenLegal }) => {
  const { companyInfo, activeAdminRole } = useWebsiteData();

  return (
    <footer className="bg-[#0B192C] text-slate-300 border-t border-[#1A2D47] pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Top Statement Strip */}
        <div className="pb-10 mb-12 border-b border-white/10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D4B499] block">
              HIGHTONE CERAMIC · THANGADH, GUJARAT
            </span>
            <p className="font-display text-xl sm:text-2xl font-light text-white leading-snug">
              Architectural vitreous sanitaryware engineered for builders, stockists, and export partners.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenQuote}
              className="px-5 py-2.5 bg-white hover:bg-[#F6F5F2] text-[#0B192C] text-xs font-semibold uppercase tracking-wider rounded-[2px] transition-colors cursor-pointer"
            >
              Request Quote
            </button>
            <a
              href="/catalogue"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('catalogue');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-5 py-2.5 border border-white/25 hover:border-white text-white text-xs font-medium uppercase tracking-wider rounded-[2px] transition-colors inline-flex items-center space-x-1.5"
            >
              <span>Digital Catalogue</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14">

          {/* Column 1: Brand & Origin (4 cols on lg) */}
          <div className="lg:col-span-4 space-y-5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-block focus:outline-none"
              aria-label="Hightone Ceramic Home"
            >
              <img
                src="/assets/logo-white.png"
                alt="Hightone Ceramic"
                className="w-[220px] sm:w-[250px] h-auto object-contain object-left"
              />
            </a>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Manufactured with high-purity Gujarat clay and nano-ceramic glaze in Thangadh. Supplying verified sanitaryware shipments to dealers, developers, and export clients.
            </p>

            <div className="inline-flex items-center space-x-2 px-3 py-1.5 border border-white/15 rounded-[2px] bg-white/5 text-[11px] font-medium text-white uppercase tracking-[0.14em]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D4B499]" />
              <span>Make in India · Thangadh Cluster</span>
            </div>
          </div>

          {/* Column 2: Navigation (2 cols on lg) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4B499]">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <button
                  onClick={() => { onNavigate('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Home &amp; Factory
                </button>
              </li>
              <li>
                <a
                  href="/collections"
                  onClick={(e) => { e.preventDefault(); onNavigate('collections'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Collections
                </a>
              </li>
              <li>
                <a
                  href="/catalogue"
                  onClick={(e) => { e.preventDefault(); onNavigate('catalogue'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Digital Catalogue
                </a>
              </li>
              <li>
                <a
                  href="/b2b"
                  onClick={(e) => { e.preventDefault(); onNavigate('b2b'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Dealers
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => { e.preventDefault(); onNavigate('about'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="/blog"
                  onClick={(e) => { e.preventDefault(); onNavigate('blog'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Resources
                </a>
              </li>
              <li>
                <button
                  onClick={onOpenQuote}
                  className="hover:text-white text-[#D4B499] font-medium transition-colors cursor-pointer"
                >
                  Request Quote
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Desk (3 cols on lg) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4B499]">
              Direct Contact Desk
            </h4>

            <div className="space-y-3.5 text-xs leading-relaxed">
              <div>
                <span className="text-slate-400 uppercase tracking-wider text-[10px] block mb-0.5">
                  Plant Address
                </span>
                <span className="text-slate-200">
                  {companyInfo.factory_address || DEFAULT_COMPANY_INFO.factory_address}
                </span>
              </div>

              <div>
                <span className="text-slate-400 uppercase tracking-wider text-[10px] block mb-0.5">
                  Email
                </span>
                <a
                  href="mailto:hightoneceramic@gmail.com"
                  className="text-slate-200 hover:text-white hover:underline"
                >
                  hightoneceramic@gmail.com
                </a>
              </div>

              <div>
                <span className="text-slate-400 uppercase tracking-wider text-[10px] block mb-1">
                  Sales &amp; Dispatch
                </span>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2.5">
                    <a
                      href={sanitizePhoneForTel(companyInfo.primary_phone)}
                      className="text-white font-mono font-medium hover:underline"
                    >
                      {formatDisplayPhone(companyInfo.primary_phone)}
                    </a>
                    <a
                      href={`https://wa.me/${sanitizePhoneForWhatsApp(companyInfo.primary_phone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 text-[10px] px-2 py-0.5 rounded-[2px] font-medium hover:bg-emerald-500/25 transition-colors"
                    >
                      WhatsApp
                    </a>
                  </div>

                  {companyInfo.secondary_phone && (
                    <div className="flex items-center space-x-2.5">
                      <a
                        href={sanitizePhoneForTel(companyInfo.secondary_phone)}
                        className="text-white font-mono font-medium hover:underline"
                      >
                        {formatDisplayPhone(companyInfo.secondary_phone)}
                      </a>
                      <a
                        href={`https://wa.me/${sanitizePhoneForWhatsApp(companyInfo.secondary_phone)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 text-[10px] px-2 py-0.5 rounded-[2px] font-medium hover:bg-emerald-500/25 transition-colors"
                      >
                        WhatsApp
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Column 4: Factory Location & Embedded Google Map (3 cols on lg) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4B499] flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>Factory Location</span>
            </h4>

            <div className="rounded-[2px] overflow-hidden border border-white/15 bg-[#07111E]">
              <iframe
                title="Hightone Ceramic Thangadh Factory Location"
                src={cleanGoogleMapsEmbedUrl(companyInfo.google_maps_embed_url) || DEFAULT_COMPANY_INFO.google_maps_embed_url}
                className="w-full h-36 border-0 grayscale-[20%] contrast-105"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="px-3 py-2 bg-[#0E2038] border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
                <span className="truncate font-medium">Hightone Plant · Thangadh</span>
                <span className="text-[10px] text-emerald-400 uppercase tracking-wider font-medium">Operational</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Sub-bar */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
          <p>© {new Date().getFullYear()} HIGHTONE CERAMIC. Thangadh Industrial Cluster.</p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-white cursor-pointer transition-colors"
            >
              Privacy Policy
            </button>
            <span className="text-white/20">·</span>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="hover:text-white cursor-pointer transition-colors"
            >
              Terms &amp; Conditions
            </button>
            <span className="text-white/20">·</span>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('open-cookie-preferences'));
                }
              }}
              className="hover:text-white cursor-pointer transition-colors"
            >
              Cookie Preferences
            </button>
            {onOpenSheetModal && (
              <>
                <span className="text-white/20">·</span>
                <button
                  type="button"
                  onClick={onOpenSheetModal}
                  className="hover:text-white text-slate-300 font-medium cursor-pointer transition-colors"
                >
                  {activeAdminRole ? `Staff Portal · ${ROLE_DEFINITIONS[activeAdminRole].shortLabel}` : 'Staff Portal'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
