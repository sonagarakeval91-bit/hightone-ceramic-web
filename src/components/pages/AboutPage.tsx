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
  const mapsUrl = directionsUrl;

  return (
    <div className="bg-[#F6F5F2] pb-20">

      {/* 1. Architectural Masthead */}
      <section className="bg-white border-b border-[#E6E4DF] pt-10 pb-12 sm:pt-14 sm:pb-16">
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
            <span className="text-[#0B192C] font-medium">Plant &amp; Heritage</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8B5E3C] block">
              PLANT LEGACY &amp; MANUFACTURING INFRASTRUCTURE
            </span>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-light text-[#0B192C] tracking-tight leading-[1.12]">
              Crafted in the Ceramic Capital of Saurashtra
            </h1>
            <p className="text-sm sm:text-base text-[#525A65] leading-relaxed">
              Hightone Ceramic operates directly out of Thangadh, Gujarat. Combining regional clay purity, continuous tunnel kiln firing, and disciplined acoustic inspection, we supply benchmark vitreous sanitaryware across India and overseas markets.
            </p>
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

      {/* 3. Manufacturing Capabilities Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-18">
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

      {/* 4. Plant Visit & Contact Info */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16">
        <div className="bg-white border border-[#E6E4DF] rounded-[2px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">

          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between space-y-6">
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

              <div className="space-y-4 pt-3 border-t border-[#F0EEE9] text-xs">
                <div className="flex items-start space-x-3">
                  <MapPin className="w-4 h-4 text-[#8B5E3C] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#0B192C] block uppercase tracking-wider text-[10px] mb-0.5">Factory Address</strong>
                    <span className="text-[#3E4652] block">{addressText}</span>
                    <div className="flex items-center space-x-3 pt-1.5 text-[11px]">
                      <a
                        href={mapsUrl}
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
                        <span>Get Directions</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <PhoneCall className="w-4 h-4 text-[#8B5E3C] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#0B192C] block uppercase tracking-wider text-[10px] mb-0.5">Direct Sales Desk</strong>
                    <a href={sanitizePhoneForTel(companyInfo.primary_phone)} className="text-[#0B192C] font-mono font-semibold hover:underline">
                      {formatDisplayPhone(companyInfo.primary_phone)}
                    </a>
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
                B2B Dealership Portal
              </button>
            </div>
          </div>

          {/* Plant Facility Image: Tunnel Kiln */}
          <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-[420px] bg-[#0B192C] overflow-hidden">
            <img
              src={normalizeImageUrl(siteMedia.tunnel_kiln)}
              alt="Hightone Thangadh Continuous Ceramic Tunnel Kiln"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07111E]/75 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-4 left-4 bg-[#07111E]/85 backdrop-blur-sm border border-white/15 px-3.5 py-2 rounded-[2px] text-white">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D4B499] block">
                ACTIVE PRODUCTION UNIT
              </span>
              <span className="text-xs font-medium">
                Continuous Tunnel Kiln · ~1,200°C Firing
              </span>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
};
