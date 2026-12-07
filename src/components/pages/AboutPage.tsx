import React from 'react';
import { PageId } from '../../types';
import { useWebsiteData } from '../../context/DataContext';
import {
  MapPin,
  Truck,
  PhoneCall,
  Factory,
  ExternalLink,
  Navigation,
  Droplet,
  Layers,
  Target,
  Compass,
  ArrowRight,
  ChevronRight
} from 'lucide-react';
import { sanitizePhoneForTel, formatDisplayPhone } from '../../utils/phone';
import { DEFAULT_COMPANY_INFO, getGoogleMapsDirectionsUrl, normalizeImageUrl } from '../../services/googleSheetsService';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
  onOpenQuote: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate, onOpenQuote }) => {
  const { siteMedia, companyInfo } = useWebsiteData();
  const addressText = companyInfo.factory_address || DEFAULT_COMPANY_INFO.factory_address;
  const directionsUrl = getGoogleMapsDirectionsUrl(companyInfo);

  return (
    <div className="bg-[#F6F5F2] pb-20">

      {/* 1. Architectural Company Profile & Masthead (Kajaria Editorial Split + Official Company Details) */}
      <section className="bg-white border-b border-[#E6E4DF] pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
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
            <span className="text-[#0B192C] font-medium">About Us</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8B5E3C] block">
                ABOUT HIGHTONE CERAMIC · THANGADH, GUJARAT
              </span>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-light text-[#0B192C] tracking-tight leading-[1.12]">
                Advancing Sanitaryware Through Quality &amp; Design
              </h1>

              <div className="space-y-3.5 text-sm text-[#525A65] leading-relaxed">
                <p>
                  Hightone Ceramic is a modernized enterprise integrated with R&amp;D, manufacturing, sales, and service. Backed by a structured sales strategy and dedicated team, we apply disciplined brand building as a pioneer in world-class bath ware.
                </p>
                <p>
                  Continuous improvement and striving for excellence form the core strategy of our quality commitment. We are devoted to exploring deeper into global bath ware — delivering high-quality products and dependable service to build a better everyday life.
                </p>
                <p>
                  Our use of innovative manufacturing technologies enables us to create superior-quality bath ware in contemporary designs at highly competitive prices.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] bg-[#14110F] rounded-[2px] overflow-hidden border border-[#E6E4DF]">
                <img
                  src={normalizeImageUrl(siteMedia.tunnel_kiln)}
                  alt="Hightone Ceramic Thangadh Manufacturing Unit"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07111E]/70 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-4 bg-[#07111E]/85 backdrop-blur-sm border border-white/15 px-3.5 py-2 rounded-[2px] text-white">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D4B499] block">
                    THANGADH CLUSTER · GUJARAT
                  </span>
                  <span className="text-xs font-medium">
                    Integrated R&amp;D, Manufacturing &amp; Dispatch Unit
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Plant Telemetry Strip */}
      <section className="bg-[#0B192C] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <span className="font-display text-2xl sm:text-3xl font-light text-white block">~1,200°C</span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#D4B499] mt-1 block">Continuous Tunnel Kiln</span>
          </div>
          <div>
            <span className="font-display text-2xl sm:text-3xl font-light text-white block">&lt; 0.45%</span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#D4B499] mt-1 block">Vitreous Absorption</span>
          </div>
          <div>
            <span className="font-display text-2xl sm:text-3xl font-light text-white block">100%*</span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#D4B499] mt-1 block">Hydrostatic &amp; Sonic QA</span>
          </div>
          <div>
            <span className="font-display text-2xl sm:text-3xl font-light text-white block">Direct FTL</span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#D4B499] mt-1 block">Highway Corridor Dispatch</span>
          </div>
        </div>
      </section>

      {/* 3. Our Mission & Our Vision */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16">
        <div className="mb-7 space-y-1.5">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8B5E3C] block">
            PURPOSE &amp; DIRECTION
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-light text-[#0B192C]">
            Our Mission &amp; Our Vision
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E6E4DF] p-6 sm:p-8 rounded-[2px] space-y-3.5">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[#F6F5F2] border border-[#E6E4DF] rounded-[2px] flex items-center justify-center text-[#0B192C]">
                <Target className="w-5 h-5 text-[#8B5E3C]" />
              </div>
              <h3 className="font-display text-xl font-medium text-[#0B192C]">
                Our Mission
              </h3>
            </div>
            <p className="text-sm text-[#525A65] leading-relaxed">
              Manufactures high-quality sanitaryware and improves quality and design consistently, while supporting channel partners to promote and sell products through focused brand-building and promotional strategies.
            </p>
          </div>

          <div className="bg-white border border-[#E6E4DF] p-6 sm:p-8 rounded-[2px] space-y-3.5">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[#F6F5F2] border border-[#E6E4DF] rounded-[2px] flex items-center justify-center text-[#0B192C]">
                <Compass className="w-5 h-5 text-[#0B192C]" />
              </div>
              <h3 className="font-display text-xl font-medium text-[#0B192C]">
                Our Vision
              </h3>
            </div>
            <p className="text-sm text-[#525A65] leading-relaxed">
              To attain a global leadership position in the manufacture and delivery of high-quality sanitaryware. Our vision guides us to work diligently on design, product longevity, and quality so customers who choose our products are always delighted by their performance.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Manufacturing Capabilities Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16">
        <div className="mb-8 space-y-1.5">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8B5E3C] block">
            CORE PROCESSES
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-light text-[#0B192C]">
            Production &amp; Logistics Discipline
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white border border-[#E6E4DF] p-6 rounded-[2px] space-y-3">
            <div className="w-10 h-10 bg-[#F6F5F2] border border-[#E6E4DF] rounded-[2px] flex items-center justify-center text-[#0B192C]">
              <Factory className="w-5 h-5 text-[#8B5E3C]" />
            </div>
            <h3 className="font-display font-semibold text-base text-[#0B192C]">
              Continuous Tunnel Firing
            </h3>
            <p className="text-xs text-[#525A65] leading-relaxed">
              Uniform thermal curves at approx. 1,200°C ensure every basin and water closet achieves zero glaze crazing and dense non-porous vitrification.
            </p>
          </div>

          <div className="bg-white border border-[#E6E4DF] p-6 rounded-[2px] space-y-3">
            <div className="w-10 h-10 bg-[#F6F5F2] border border-[#E6E4DF] rounded-[2px] flex items-center justify-center text-[#0B192C]">
              <Layers className="w-5 h-5 text-[#0B192C]" />
            </div>
            <h3 className="font-display font-semibold text-base text-[#0B192C]">
              Precision Slip Casting
            </h3>
            <p className="text-xs text-[#525A65] leading-relaxed">
              Controlled clay-slip specific gravity and clean mold geometry deliver razor-sharp basin rims and smooth concealed trapways.
            </p>
          </div>

          <div className="bg-white border border-[#E6E4DF] p-6 rounded-[2px] space-y-3">
            <div className="w-10 h-10 bg-[#F6F5F2] border border-[#E6E4DF] rounded-[2px] flex items-center justify-center text-[#0B192C]">
              <Droplet className="w-5 h-5 text-[#0B192C]" />
            </div>
            <h3 className="font-display font-semibold text-base text-[#0B192C]">
              Flow &amp; Acoustic Inspection
            </h3>
            <p className="text-xs text-[#525A65] leading-relaxed">
              Individual flush simulation, vacuum integrity validation, and sonic acoustic checks verify structural consistency before 5-ply packing.
            </p>
          </div>

          <div className="bg-white border border-[#E6E4DF] p-6 rounded-[2px] space-y-3">
            <div className="w-10 h-10 bg-[#F6F5F2] border border-[#E6E4DF] rounded-[2px] flex items-center justify-center text-[#0B192C]">
              <Truck className="w-5 h-5 text-[#8B5E3C]" />
            </div>
            <h3 className="font-display font-semibold text-base text-[#0B192C]">
              Road &amp; Export Despatch
            </h3>
            <p className="text-xs text-[#525A65] leading-relaxed">
              Positioned along the Surendranagar–Rajkot corridor, we coordinate mixed FTL truckloads and container freights directly from our loading bay.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Plant Visit & Contact Info */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16">
        <div className="bg-white border border-[#E6E4DF] rounded-[2px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">

          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8B5E3C] font-semibold block">
                SHOWROOM &amp; GODOWN INVITATION
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-light text-[#0B192C]">
                Visit Our Thangadh Production Unit
              </h2>
              <p className="text-xs sm:text-sm text-[#525A65] leading-relaxed">
                We warmly welcome sanitaryware stockists, procurement managers, and commercial developers to tour our kilns, review finished inventory, and discuss customized dealer margin slabs.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#F0EEE9] text-xs">
                <div className="flex items-start space-x-3">
                  <MapPin className="w-4 h-4 text-[#8B5E3C] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#0B192C] block uppercase tracking-wider text-[10px] mb-0.5">Factory Address</strong>
                    <span className="text-[#3E4652] block">{addressText}</span>
                    <div className="flex items-center space-x-3 pt-1.5 text-[11px]">
                      <a
                        href={directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-[#0B192C] font-semibold hover:text-[#8B5E3C]"
                      >
                        <span>Open in Google Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <span className="text-[#C8C4BC]">·</span>
                      <a
                        href={directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-[#0B192C] font-semibold hover:text-[#8B5E3C]"
                      >
                        <Navigation className="w-3 h-3" />
                        <span>Directions</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <PhoneCall className="w-4 h-4 text-[#8B5E3C] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#0B192C] block uppercase tracking-wider text-[10px] mb-0.5">Direct Sales Desk</strong>
                    <a href={sanitizePhoneForTel(companyInfo.primary_phone)} className="text-[#0B192C] font-mono font-semibold hover:underline block">
                      {formatDisplayPhone(companyInfo.primary_phone)}
                    </a>
                    <span className="text-[11px] text-[#66707D] block mt-1">hightoneceramic@gmail.com</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6E4DF] flex flex-wrap gap-3">
              <button
                onClick={onOpenQuote}
                className="px-5 py-3 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] transition-colors cursor-pointer inline-flex items-center space-x-2"
              >
                <span>Request Dealership Proposal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onNavigate('b2b')}
                className="px-5 py-3 border border-[#D4D0C7] hover:border-[#0B192C] text-[#0B192C] text-xs font-semibold uppercase tracking-wider rounded-[2px] transition-colors cursor-pointer"
              >
                Dealers Portal
              </button>
            </div>
          </div>

          {/* Right Highlight Panel */}
          <div className="lg:col-span-5 bg-[#0B192C] text-white p-6 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4B499] block">
                DEALER &amp; EXPORT SUPPORT
              </span>
              <h3 className="font-display text-2xl font-light text-white leading-snug">
                Built for Stockists, Architects &amp; Developers
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                From mixed full-truckload dispatches across India to palletized container exports, our Thangadh unit backs every shipment with batch inspection and dealer merchandising support.
              </p>
            </div>

            <ul className="space-y-2.5 text-xs text-slate-200 border-t border-white/15 pt-5">
              <li>• Dedicated channel partner support &amp; margin slabs</li>
              <li>• Mixed SKU loading across 28 sanitaryware collections</li>
              <li>• Consistent glaze matching &amp; 5-ply export packaging</li>
            </ul>
          </div>

        </div>
      </section>

    </div>
  );
};
