import React from 'react';
import {
  Award,
  CheckCircle2,
  Cpu,
  Droplets,
  Flame,
  FlaskConical,
  Leaf,
  ShieldCheck,
  Sparkles,
  VolumeX
} from 'lucide-react';
import {
  CATALOGUE_COLOUR_GROUPS,
  CATALOGUE_FLUSH_TECHNOLOGIES,
  CATALOGUE_KEY_FEATURES,
  CATALOGUE_TECHNICAL_SPECS,
  CatalogueBookPage,
  CatalogueFlushTechItem,
  formatProductDimensionText
} from '../utils/catalogueBuilder';
import { normalizeImageUrl, DEFAULT_COMPANY_INFO } from '../services/googleSheetsService';
import { formatDisplayPhone } from '../utils/phone';

interface CataloguePageSheetProps {
  page: CatalogueBookPage;
}

const FEATURE_ICON_MAP: Record<string, React.ReactNode> = {
  brilliance: <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-[#0B192C]" />,
  firing: <Flame className="w-3 h-3 sm:w-4 sm:h-4 text-[#8B5E3C]" />,
  kiln: <Cpu className="w-3 h-3 sm:w-4 sm:h-4 text-[#0B192C]" />,
  'water-saving': <Droplets className="w-3 h-3 sm:w-4 sm:h-4 text-[#0284C7]" />,
  'raw-materials': <FlaskConical className="w-3 h-3 sm:w-4 sm:h-4 text-[#8B5E3C]" />,
  antibacterial: <ShieldCheck className="w-3 h-3 sm:w-4 sm:h-4 text-[#0B192C]" />,
  'gas-fired': <Leaf className="w-3 h-3 sm:w-4 sm:h-4 text-[#15803D]" />,
  'soft-close': <VolumeX className="w-3 h-3 sm:w-4 sm:h-4 text-[#0B192C]" />,
  standards: <Award className="w-3 h-3 sm:w-4 sm:h-4 text-[#8B5E3C]" />,
  'flow-tested': <CheckCircle2 className="w-3 h-3 sm:w-4 sm:h-4 text-[#0B192C]" />
};

const FlushSchematicSvg: React.FC<{ id: CatalogueFlushTechItem['id'] }> = ({ id }) => {
  if (id === 'tornado') {
    return (
      <svg viewBox="0 0 120 88" className="w-full h-full" aria-hidden="true">
        <rect width="120" height="88" rx="3" fill="#F6F5F2" />
        {/* Porcelain Rim Outer */}
        <path
          d="M22 14 C22 10, 98 10, 98 14 L94 48 C92 70, 76 79, 60 79 C44 79, 28 70, 26 48 Z"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="2"
        />
        {/* Inner Bowl Basin */}
        <path
          d="M31 20 C31 17, 89 17, 89 20 L86 46 C84 63, 72 70, 60 70 C48 70, 36 63, 34 46 Z"
          fill="#F8FAFC"
          stroke="#0B192C"
          strokeWidth="1.2"
          strokeOpacity="0.25"
        />
        {/* Water Pool */}
        <ellipse cx="60" cy="48" rx="18" ry="13" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1" />
        <ellipse cx="60" cy="51" rx="8" ry="5" fill="#BAE6FD" />
        {/* Dual Cyclonic Vortex Jets */}
        <path
          d="M36 31 C40 22, 68 21, 80 33 C85 39, 83 51, 72 56"
          fill="none"
          stroke="#0284C7"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <polygon points="71,56 77,52 75,59" fill="#0284C7" />
        <path
          d="M84 44 C82 57, 63 63, 47 57 C39 53, 37 42, 46 35"
          fill="none"
          stroke="#0EA5E9"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <polygon points="48,34 41,34 45,40" fill="#0EA5E9" />
      </svg>
    );
  }

  if (id === 'siphonic') {
    return (
      <svg viewBox="0 0 120 88" className="w-full h-full" aria-hidden="true">
        <rect width="120" height="88" rx="3" fill="#F6F5F2" />
        {/* Bowl Silhouette Cutaway */}
        <path
          d="M18 16 L70 16 L66 44 C64 56, 54 62, 44 62 C33 62, 23 55, 21 43 Z"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="2"
        />
        <path
          d="M24 38 C28 53, 56 55, 62 39 L63 32 L23 32 Z"
          fill="#E0F2FE"
        />
        {/* Q-Shaped Trapway Conduit */}
        <path
          d="M45 55 C54 67, 68 68, 74 52 C79 38, 92 38, 96 55 L103 73"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M45 55 C54 67, 68 68, 74 52 C79 38, 92 38, 96 55 L103 73"
          fill="none"
          stroke="#BAE6FD"
          strokeWidth="7.5"
          strokeLinecap="round"
        />
        {/* Suction Flow Arrows */}
        <path
          d="M41 25 C41 37, 43 49, 49 56 C57 65, 67 62, 73 49 C78 39, 88 41, 93 52"
          fill="none"
          stroke="#0284C7"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <polygon points="94,55 96,47 88,50" fill="#0284C7" />
        <path d="M56 24 L51 39" stroke="#0EA5E9" strokeWidth="1.8" strokeLinecap="round" />
        <polygon points="50,42 55,37 49,35" fill="#0EA5E9" />
      </svg>
    );
  }

  if (id === 'siphonic-tornado') {
    return (
      <svg viewBox="0 0 120 88" className="w-full h-full" aria-hidden="true">
        <rect width="120" height="88" rx="3" fill="#F6F5F2" />
        {/* Bowl Contour */}
        <path
          d="M22 14 C22 10, 98 10, 98 14 L94 48 C92 70, 76 79, 60 79 C44 79, 28 70, 26 48 Z"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="2"
        />
        <ellipse cx="60" cy="46" rx="26" ry="20" fill="#F0F9FF" stroke="#BAE6FD" strokeWidth="1.2" />
        <ellipse cx="60" cy="48" rx="15" ry="11" fill="#BAE6FD" />
        <circle cx="60" cy="49" r="5.5" fill="#0284C7" fillOpacity="0.25" />
        {/* 4D/5D Hybrid Vortex Outer + Inner Spirals */}
        <path
          d="M36 29 C45 19, 77 19, 84 34 C89 45, 81 60, 65 62"
          fill="none"
          stroke="#0284C7"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <polygon points="62,62 69,58 68,65" fill="#0284C7" />
        <path
          d="M84 56 C74 67, 45 66, 37 51 C33 41, 41 30, 54 28"
          fill="none"
          stroke="#0284C7"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <polygon points="57,28 50,25 51,32" fill="#0284C7" />
        {/* Central Deep Suction Spiral */}
        <path
          d="M50 47 C50 40, 68 40, 69 48 C69 55, 56 57, 56 50"
          fill="none"
          stroke="#0369A1"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <polygon points="56,47 52,52 59,52" fill="#0369A1" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 88" className="w-full h-full" aria-hidden="true">
      <rect width="120" height="88" rx="3" fill="#F6F5F2" />
      {/* Porcelain Rim */}
      <path
        d="M22 14 C22 10, 98 10, 98 14 L94 48 C92 70, 76 79, 60 79 C44 79, 28 70, 26 48 Z"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="2"
      />
      <path
        d="M31 20 C31 17, 89 17, 89 20 L86 46 C84 63, 72 70, 60 70 C48 70, 36 63, 34 46 Z"
        fill="#F8FAFC"
        stroke="#0B192C"
        strokeWidth="1.2"
        strokeOpacity="0.25"
      />
      <ellipse cx="60" cy="51" rx="17" ry="12" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1" />
      {/* Full Perimeter Rim Gravity Jets */}
      {[
        'M60 20 L60 35',
        'M44 22 L49 37',
        'M76 22 L71 37',
        'M34 33 L44 43',
        'M86 33 L76 43',
        'M36 52 L45 52',
        'M84 52 L75 52'
      ].map((d, idx) => (
        <path
          key={idx}
          d={d}
          fill="none"
          stroke="#0284C7"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ))}
      <polygon points="60,39 56.5,33 63.5,33" fill="#0284C7" />
      <polygon points="50,40 45,36 51,33" fill="#0284C7" />
      <polygon points="70,40 69,33 75,36" fill="#0284C7" />
      <polygon points="46,45 40,44 44,39" fill="#0284C7" />
      <polygon points="74,45 76,39 80,44" fill="#0284C7" />
    </svg>
  );
};

export const CataloguePageSheet: React.FC<CataloguePageSheetProps> = ({ page }) => {
  /* 1. CLEAN ARCHITECTURAL COVER (Unobstructed Ceramic Studio Image + Crisp Header Masthead) */
  if (page.type === 'cover') {
    return (
      <div className="w-full h-full bg-[#14110F] text-white overflow-hidden flex flex-col justify-between">
        {/* Clean White/Limestone Editorial Top Masthead (Zero Text Over Ceramics) */}
        <div className="bg-white text-[#0B192C] px-6 sm:px-8 pt-6 pb-5 border-b border-[#E6E4DF] shrink-0 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <img
              src="/assets/logo-color.png"
              alt="Hightone Ceramic"
              className="h-7 sm:h-8 w-auto object-contain"
            />
            <span className="text-[8.5px] sm:text-[9.5px] font-mono font-semibold uppercase tracking-[0.18em] text-[#8B5E3C] border border-[#D4D0C7] px-2.5 py-1 rounded-[2px]">
              {page.edition}
            </span>
          </div>

          <div className="flex items-end justify-between gap-4 pt-1">
            <div className="space-y-1">
              <span className="text-[8.5px] font-semibold uppercase tracking-[0.22em] text-[#8B5E3C] block">
                ARCHITECTURAL SANITARYWARE
              </span>
              <h1 className="font-display text-2xl sm:text-[1.75rem] font-light tracking-tight leading-none text-[#0B192C]">
                Product Catalogue
              </h1>
            </div>
            <div className="text-right shrink-0 text-[8.5px] sm:text-[9.5px] font-mono text-[#66707D] uppercase tracking-wider leading-snug">
              <div>{page.totalCollections} Collections</div>
              <div>{page.totalModels} Verified Models</div>
            </div>
          </div>
        </div>

        {/* Studio Ceramic Showcase Image — Seamless Edge-to-Edge */}
        <div className="relative flex-1 bg-[#181614] overflow-hidden min-h-0">
          <img
            src={page.heroImage}
            alt="Hightone Ceramic Sanitaryware Showcase"
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Crisp Architectural Footer Strip */}
        <div className="bg-[#0B192C] text-white px-6 sm:px-8 py-3 flex items-center justify-between text-[8.5px] sm:text-[9.5px] font-mono uppercase tracking-[0.18em] shrink-0">
          <span className="text-[#D4B499]">THANGADH · GUJARAT · INDIA</span>
          <span className="text-slate-300">PART OF YOUR LIFE</span>
        </div>
      </div>
    );
  }

  /* 2. COMPANY PROFILE & NARRATIVE (TELEMETRY BAR REMOVED, EXPANDED ABOUT TEXT) */
  if (page.type === 'about') {
    return (
      <div className="w-full h-full bg-white text-[#12161B] p-3.5 sm:p-6 flex flex-col justify-between overflow-hidden">
        <div className="space-y-2 sm:space-y-2.5 min-h-0 flex-1 flex flex-col justify-start">
          <div className="flex items-center justify-between pb-1.5 sm:pb-2 border-b border-[#E6E4DF] shrink-0">
            <img src="/assets/logo-color.png" alt="Hightone Ceramic" className="h-4 sm:h-5 w-auto object-contain" />
            <span className="text-[7.5px] sm:text-[8.5px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#8B5E3C]">
              COMPANY PROFILE
            </span>
          </div>

          <div className="aspect-[16/4.9] sm:aspect-[16/5.6] w-full bg-[#14110F] rounded-[2px] overflow-hidden border border-[#E6E4DF] shrink-0">
            <img
              src={normalizeImageUrl(page.plantImage)}
              alt="Hightone Ceramic Manufacturing Facility"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-1 sm:space-y-1.5">
            <h2 className="font-display text-sm sm:text-lg font-medium text-[#0B192C] leading-tight">
              About Hightone Ceramic
            </h2>
            <p className="text-[7.8px] sm:text-[9.5px] text-[#3E4652] leading-snug sm:leading-relaxed">
              Hightone Ceramic is a modernized enterprise integrated with R&amp;D, manufacturing, sales, and service. Supported by a complete trade strategy and an experienced sales team, we are committed to elevating brand trust as a pioneering force in world-class bath ware.
            </p>
            <p className="text-[7.8px] sm:text-[9.5px] text-[#525A65] leading-snug sm:leading-relaxed">
              Continuous improvement and striving for excellence define our quality philosophy. By uniting innovative computerized kiln technologies with purified ceramic raw materials, we deliver contemporary designs with enduring surface brilliance at highly competitive wholesale pricing.
            </p>
            <p className="text-[7.8px] sm:text-[9.5px] text-[#525A65] leading-snug sm:leading-relaxed">
              Crafted in Thangadh, Gujarat, every piece undergoes disciplined glazing and multi-stage inspection to serve residential projects, hospitality developments, and wholesale dealer partners across India.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-2.5 pt-0.5 sm:pt-1 mt-auto">
            <div className="bg-[#F6F5F2] border border-[#E6E4DF] p-2 sm:p-2.5 rounded-[2px] space-y-0.5 sm:space-y-1">
              <span className="text-[7.5px] sm:text-[8.5px] font-semibold uppercase tracking-[0.14em] text-[#8B5E3C] block">
                Our Mission
              </span>
              <p className="text-[7.2px] sm:text-[9px] text-[#3E4652] leading-tight sm:leading-snug">
                Manufacture high-quality sanitaryware while refining design and glaze consistently, empowering channel partners through responsive brand and supply support.
              </p>
            </div>
            <div className="bg-[#F6F5F2] border border-[#E6E4DF] p-2 sm:p-2.5 rounded-[2px] space-y-0.5 sm:space-y-1">
              <span className="text-[7.5px] sm:text-[8.5px] font-semibold uppercase tracking-[0.14em] text-[#0B192C] block">
                Our Vision
              </span>
              <p className="text-[7.2px] sm:text-[9px] text-[#3E4652] leading-tight sm:leading-snug">
                Attain global leadership in crafting high-grade sanitaryware through dedicated R&amp;D, dependable longevity, and complete customer satisfaction.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[7.5px] sm:text-[8px] font-mono uppercase tracking-widest text-[#66707D] pt-1.5 mt-1.5 border-t border-[#E6E4DF] shrink-0">
          <span>HIGHTONE CERAMIC · THANGADH</span>
          <span>02</span>
        </div>
      </div>
    );
  }

  /* 3. CLEAN FULL-HEIGHT CATALOGUE INDEX (MARKED ELEMENTS REMOVED) */
  if (page.type === 'index') {
    return (
      <div className="w-full h-full bg-[#F6F5F2] text-[#12161B] p-3.5 sm:p-6 flex flex-col justify-between overflow-hidden">
        {/* Clean Index Header */}
        <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-[#D4D0C7] shrink-0">
          <h2 className="font-display text-base sm:text-xl font-medium text-[#0B192C] leading-tight">
            Catalogue Index
          </h2>
          <img src="/assets/logo-color.png" alt="Hightone" className="h-4 sm:h-5 w-auto object-contain" />
        </div>

        {/* Two-Column Full Directory with Dotted Leaders */}
        <div className="flex-1 py-2 sm:py-3.5 grid grid-cols-2 gap-x-3 sm:gap-x-5 gap-y-1.5 sm:gap-y-2.5 content-start overflow-hidden min-h-0">
          {page.groupedToc.map((group) => (
            <div key={group.groupTitle} className="space-y-0.5 sm:space-y-1">
              <div className="text-[6.8px] sm:text-[8.5px] font-semibold uppercase tracking-[0.11em] sm:tracking-[0.13em] text-[#8B5E3C] border-b border-[#E2DFD7] pb-0.5 leading-tight">
                {group.groupTitle}
              </div>
              <ul className="space-y-0 sm:space-y-0.5">
                {group.items.map((item) => (
                  <li key={item.categoryId}>
                    <button
                      type="button"
                      data-jump-page={item.page}
                      className="w-full flex items-baseline justify-between text-left text-[6.8px] sm:text-[8.5px] text-[#3E4652] hover:text-[#0B192C] hover:font-semibold py-[1px] cursor-pointer gap-1.5 leading-tight"
                    >
                      <span>{item.title}</span>
                      <span className="font-mono text-[#0B192C] font-medium shrink-0">
                        {String(item.page).padStart(2, '0')}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-[7.5px] sm:text-[8px] font-mono uppercase tracking-widest text-[#66707D] pt-1.5 border-t border-[#D4D0C7] shrink-0">
          <span>HIGHTONE CERAMIC · THANGADH</span>
          <span>03</span>
        </div>
      </div>
    );
  }

  /* 4. KEY FEATURES & UNIQUE QUALITIES (IMMEDIATELY AFTER INDEX) */
  if (page.type === 'key-features') {
    return (
      <div className="w-full h-full bg-white text-[#12161B] p-3.5 sm:p-6 flex flex-col justify-between overflow-hidden">
        <div className="space-y-2 sm:space-y-3 min-h-0 flex-1 flex flex-col">
          <div className="flex items-center justify-between pb-1.5 sm:pb-2.5 border-b border-[#E6E4DF] shrink-0">
            <div>
              <span className="text-[7px] sm:text-[8px] font-semibold uppercase tracking-[0.18em] text-[#8B5E3C] block">
                ENGINEERING &amp; CRAFTSMANSHIP
              </span>
              <h2 className="font-display text-sm sm:text-xl font-medium text-[#0B192C] leading-tight">
                Key Features &amp; Unique Qualities
              </h2>
            </div>
            <img src="/assets/logo-color.png" alt="Hightone" className="h-4 sm:h-5 w-auto object-contain shrink-0" />
          </div>

          <p className="text-[7.5px] sm:text-[9.5px] text-[#525A65] leading-snug sm:leading-relaxed shrink-0">
            Discover refined sanitaryware engineered with advanced technology—uniting water-saving hydraulics, anti-bacterial glazing, and lasting architectural comfort.
          </p>

          <div className="flex-1 grid grid-cols-2 grid-rows-5 gap-1.5 sm:gap-2.5 min-h-0">
            {CATALOGUE_KEY_FEATURES.map((feat) => (
              <div
                key={feat.id}
                className="bg-[#F6F5F2] border border-[#E6E4DF] rounded-[2px] p-1.5 sm:p-2.5 flex items-start gap-2 sm:gap-2.5 min-h-0"
              >
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-[2px] bg-white border border-[#E2DFD7] flex items-center justify-center shrink-0">
                  {FEATURE_ICON_MAP[feat.id]}
                </div>
                <div className="min-w-0 space-y-0.5">
                  <h3 className="font-display text-[7.5px] sm:text-[9.5px] font-semibold text-[#0B192C] leading-tight">
                    {feat.title}
                  </h3>
                  <p className="text-[6.5px] sm:text-[8px] text-[#525A65] leading-snug">
                    {feat.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-[7.5px] sm:text-[8px] font-mono uppercase tracking-widest text-[#66707D] pt-1.5 mt-1.5 border-t border-[#E6E4DF] shrink-0">
          <span>HIGHTONE CERAMIC · THANGADH</span>
          <span>{String(page.pageNumber).padStart(2, '0')}</span>
        </div>
      </div>
    );
  }

  /* 5. FLUSH TECHNOLOGY (CRISP VECTOR HYDRAULIC DIAGRAMS) */
  if (page.type === 'flush-technology') {
    return (
      <div className="w-full h-full bg-white text-[#12161B] p-3.5 sm:p-6 flex flex-col justify-between overflow-hidden">
        <div className="space-y-2 sm:space-y-3 min-h-0 flex-1 flex flex-col">
          <div className="flex items-center justify-between pb-1.5 sm:pb-2.5 border-b border-[#E6E4DF] shrink-0">
            <div>
              <span className="text-[7px] sm:text-[8px] font-semibold uppercase tracking-[0.18em] text-[#8B5E3C] block">
                HYDRAULIC PERFORMANCE
              </span>
              <h2 className="font-display text-sm sm:text-xl font-medium text-[#0B192C] leading-tight">
                Flush Technology
              </h2>
            </div>
            <img src="/assets/logo-color.png" alt="Hightone" className="h-4 sm:h-5 w-auto object-contain shrink-0" />
          </div>

          <div className="flex-1 grid grid-rows-4 gap-1.5 sm:gap-2.5 min-h-0">
            {CATALOGUE_FLUSH_TECHNOLOGIES.map((tech, idx) => {
              const isReversed = idx % 2 === 1;
              return (
                <div
                  key={tech.id}
                  className={`border border-[#E6E4DF] rounded-[2px] bg-[#FAF9F6] p-2 sm:p-3 flex items-center gap-2.5 sm:gap-4 min-h-0 ${
                    isReversed ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div className="w-[82px] sm:w-[120px] h-full max-h-[82px] sm:max-h-[96px] aspect-[120/88] rounded-[2px] border border-[#E2DFD7] bg-[#F6F5F2] overflow-hidden shrink-0">
                    <FlushSchematicSvg id={tech.id} />
                  </div>

                  <div className="flex-1 min-w-0 space-y-0.5 sm:space-y-1">
                    <div className="flex items-baseline justify-between gap-2 flex-wrap">
                      <h3 className="font-display text-[9px] sm:text-xs font-bold tracking-wide text-[#0B192C]">
                        {tech.title}
                      </h3>
                      <span className="text-[6.5px] sm:text-[7.5px] font-mono uppercase tracking-wider text-[#8B5E3C] bg-white border border-[#E6E4DF] px-1.5 py-0.5 rounded-[1px]">
                        {tech.tag}
                      </span>
                    </div>
                    <p className="text-[6.8px] sm:text-[8.5px] text-[#525A65] leading-tight sm:leading-snug">
                      {tech.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between text-[7.5px] sm:text-[8px] font-mono uppercase tracking-widest text-[#66707D] pt-1.5 mt-1.5 border-t border-[#E6E4DF] shrink-0">
          <span>HIGHTONE CERAMIC · THANGADH</span>
          <span>{String(page.pageNumber).padStart(2, '0')}</span>
        </div>
      </div>
    );
  }

  /* 4. DENSE MULTI-SECTION PACKED PRODUCT PAGE (ZERO HALF-EMPTY PAGES) */
  if (page.type === 'catalogue-grid') {
    const isSingleSectionFullPage = page.sections.length === 1 && page.sections[0].items.length > 4;

    return (
      <div className="w-full h-full bg-white text-[#12161B] p-3 sm:p-5 flex flex-col justify-between overflow-hidden">
        {/* Multi-Section Body */}
        <div className="flex-1 flex flex-col justify-between gap-2.5 min-h-0 overflow-hidden">
          {page.sections.map((section, sIdx) => {
            const coverImg = normalizeImageUrl(section.category.coverImage);
            const rowCount = Math.ceil(section.items.length / 2);

            return (
              <div
                key={`${section.category.id}-${section.partIndex}-${sIdx}`}
                className={`flex flex-col min-h-0 ${
                  page.sections.length === 1
                    ? 'flex-1'
                    : rowCount === 2
                    ? 'flex-[2]'
                    : 'flex-1'
                }`}
              >
                {/* Crisp Full-Title Section Heading */}
                <div className="flex items-center justify-between gap-2 pb-1 mb-1.5 border-b border-[#E6E4DF] shrink-0">
                  <div className="min-w-0 flex-1">
                    <span className="block text-[6.5px] sm:text-[7.2px] font-semibold uppercase tracking-[0.14em] text-[#8B5E3C] leading-none mb-0.5">
                      {section.divisionTitle}
                    </span>
                    <h2 className="font-display text-[10.5px] sm:text-[12.5px] font-semibold text-[#0B192C] leading-tight">
                      {section.category.title}
                      {section.partTotal > 1 && (
                        <span className="ml-1 text-[8.5px] sm:text-[9px] font-normal text-[#66707D]">
                          ({section.partIndex}/{section.partTotal})
                        </span>
                      )}
                    </h2>
                  </div>
                  {sIdx === 0 && (
                    <img
                      src="/assets/logo-color.png"
                      alt="Hightone"
                      className="h-3.5 sm:h-4 w-auto object-contain shrink-0"
                    />
                  )}
                </div>

                {/* Packed 2-Column Product Row(s) expanding cleanly to fill available height */}
                <div
                  className={`flex-1 grid grid-cols-2 gap-2 min-h-0 ${
                    isSingleSectionFullPage
                      ? 'grid-rows-3'
                      : rowCount === 2
                      ? 'grid-rows-2'
                      : 'grid-rows-1'
                  }`}
                >
                  {section.items.map((product) => {
                    const dimText = formatProductDimensionText(product);
                    const trapValid =
                      product.trapType &&
                      !['-', 'n/a', 'na', 'none'].includes(product.trapType.trim().toLowerCase());

                    return (
                      <div
                        key={product.id}
                        className="border border-[#E6E4DF] rounded-[2px] bg-white overflow-hidden flex flex-col justify-between min-h-0"
                      >
                        <div className="flex-1 bg-white overflow-hidden border-b border-[#F0EEE9] min-h-0 flex items-center justify-center p-1.5 sm:p-2">
                          <img
                            src={normalizeImageUrl(product.imageUrl) || coverImg}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="px-2 py-1 bg-white shrink-0 space-y-0.5">
                          <div className="font-display text-[8.5px] sm:text-[9.5px] font-semibold text-[#0B192C] leading-tight">
                            {product.name}
                          </div>
                          {(dimText || trapValid) && (
                            <div className="flex flex-wrap items-baseline justify-between gap-x-1.5 gap-y-0.5 leading-tight">
                              {dimText && (
                                <span className="text-[7px] sm:text-[8px] font-mono text-[#525A65] tabular-nums">
                                  {dimText}
                                </span>
                              )}
                              {trapValid && (
                                <span className="text-[6.5px] sm:text-[7.2px] font-medium text-[#8B5E3C]">
                                  {product.trapType}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Consistent Footer */}
        <div className="flex items-center justify-between text-[8px] font-mono uppercase tracking-widest text-[#66707D] pt-1.5 mt-1.5 border-t border-[#E6E4DF] shrink-0">
          <span>HIGHTONE CERAMIC · THANGADH</span>
          <span>{String(page.pageNumber).padStart(2, '0')}</span>
        </div>
      </div>
    );
  }

  /* 5. PACKED 2x2 COLLECTION SHOWCASE GRID (FOR COLLECTIONS WITHOUT INDIVIDUAL SKUs) */
  if (page.type === 'collection-showcase-grid') {
    return (
      <div className="w-full h-full bg-white text-[#12161B] p-4 sm:p-6 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between pb-2 border-b border-[#E6E4DF] shrink-0">
          <div>
            <span className="text-[8px] font-semibold uppercase tracking-[0.18em] text-[#8B5E3C] block">
              SANITARYWARE SERIES
            </span>
            <h2 className="font-display text-sm sm:text-base font-semibold text-[#0B192C]">
              Additional Collections Overview
            </h2>
          </div>
          <img src="/assets/logo-color.png" alt="Hightone" className="h-4 sm:h-5 w-auto object-contain" />
        </div>

        <div className="flex-1 py-3 grid grid-cols-2 grid-rows-2 gap-3 min-h-0">
          {page.collections.map(({ category, divisionTitle }) => (
            <div
              key={category.id}
              className="border border-[#E6E4DF] rounded-[2px] overflow-hidden flex flex-col justify-between bg-[#FAF9F6] min-h-0"
            >
              <div className="flex-1 bg-[#EFECE6] overflow-hidden min-h-0">
                <img
                  src={normalizeImageUrl(category.coverImage)}
                  alt={category.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-2.5 bg-white border-t border-[#F0EEE9] shrink-0 space-y-0.5">
                <span className="text-[7.5px] font-semibold uppercase tracking-[0.12em] text-[#8B5E3C] block leading-tight">
                  {divisionTitle}
                </span>
                <h3 className="font-display text-[10.5px] sm:text-xs font-semibold text-[#0B192C] leading-tight">
                  {category.title}
                </h3>
                <p className="text-[7.5px] sm:text-[8.2px] text-[#525A65] leading-snug">
                  {category.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-[8px] font-mono uppercase tracking-widest text-[#66707D] pt-1.5 border-t border-[#E6E4DF] shrink-0">
          <span>HIGHTONE CERAMIC · THANGADH</span>
          <span>{String(page.pageNumber).padStart(2, '0')}</span>
        </div>
      </div>
    );
  }

  /* 8. COLOUR RANGE SHADE CHART (AT THE END BEFORE TECHNICAL SPEC) */
  if (page.type === 'colour-range') {
    return (
      <div className="w-full h-full bg-white text-[#12161B] p-3.5 sm:p-6 flex flex-col justify-between overflow-hidden">
        <div className="space-y-2 sm:space-y-3 min-h-0 flex-1 flex flex-col">
          <div className="flex items-center justify-between pb-1.5 sm:pb-2.5 border-b border-[#E6E4DF] shrink-0">
            <div>
              <span className="text-[7px] sm:text-[8px] font-semibold uppercase tracking-[0.18em] text-[#8B5E3C] block">
                GLAZE &amp; SHADE COLLECTION
              </span>
              <h2 className="font-display text-sm sm:text-xl font-medium text-[#0B192C] leading-tight">
                Colour Range
              </h2>
            </div>
            <img src="/assets/logo-color.png" alt="Hightone" className="h-4 sm:h-5 w-auto object-contain shrink-0" />
          </div>

          <div className="flex-1 flex flex-col justify-between gap-1 sm:gap-1.5 min-h-0 py-0.5">
            {CATALOGUE_COLOUR_GROUPS.map((group) => (
              <div key={group.groupTitle} className="space-y-0.5 sm:space-y-1 shrink-0">
                <div className="text-[6.8px] sm:text-[8px] font-semibold uppercase tracking-[0.14em] text-[#8B5E3C]">
                  {group.groupTitle}
                </div>
                <div className="grid grid-cols-7 gap-x-1 sm:gap-x-1.5 gap-y-0.5 items-start">
                  {group.swatches.map((swatch) => (
                    <div
                      key={`${group.groupTitle}-${swatch.name}`}
                      className="flex flex-col items-center gap-0.5"
                    >
                      <span
                        className={`w-7 h-4 sm:w-9 sm:h-5 rounded-full block shrink-0 ${
                          swatch.bordered ? 'border border-[#94A3B8]' : 'border border-black/10'
                        }`}
                        style={
                          swatch.rustic
                            ? {
                                backgroundColor: swatch.hex,
                                backgroundImage:
                                  'radial-gradient(rgba(255,255,255,0.28) 1px, transparent 0), radial-gradient(rgba(0,0,0,0.25) 1px, transparent 0)',
                                backgroundSize: '5px 5px',
                                backgroundPosition: '0 0, 2.5px 2.5px'
                              }
                            : { backgroundColor: swatch.hex }
                        }
                      />
                      <span className="text-[5.8px] sm:text-[7px] font-medium text-[#3E4652] text-center leading-tight whitespace-nowrap">
                        {swatch.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#F6F5F2] border border-[#E6E4DF] rounded-[2px] px-2.5 py-1.5 sm:px-3 sm:py-2 shrink-0">
            <p className="text-[6.5px] sm:text-[8px] text-[#525A65] text-center leading-tight sm:leading-snug">
              <strong className="text-[#0B192C]">Note:</strong> Displayed colours are for digital reference and may differ slightly from fired ceramic glazes due to screen or printing variance. For true shade selection, please refer to the physical sample or Hightone Shade Board.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-[7.5px] sm:text-[8px] font-mono uppercase tracking-widest text-[#66707D] pt-1.5 mt-1.5 border-t border-[#E6E4DF] shrink-0">
          <span>HIGHTONE CERAMIC · THANGADH</span>
          <span>{String(page.pageNumber).padStart(2, '0')}</span>
        </div>
      </div>
    );
  }

  /* 9. TECHNICAL SPECIFICATION PAGE (IS 2556 — AT THE END BEFORE BACK COVER) */
  if (page.type === 'technical-spec') {
    return (
      <div className="w-full h-full bg-white text-[#12161B] p-3.5 sm:p-6 flex flex-col justify-between overflow-hidden">
        <div className="space-y-2 sm:space-y-3 min-h-0 flex-1 flex flex-col">
          <div className="flex items-center justify-between pb-1.5 sm:pb-2.5 border-b border-[#E6E4DF] shrink-0">
            <div>
              <span className="text-[7px] sm:text-[8px] font-semibold uppercase tracking-[0.18em] text-[#8B5E3C] block">
                QUALITY BENCHMARKS
              </span>
              <h2 className="font-display text-sm sm:text-xl font-medium text-[#0B192C] leading-tight">
                Technical Specification
              </h2>
            </div>
            <img src="/assets/logo-color.png" alt="Hightone" className="h-4 sm:h-5 w-auto object-contain shrink-0" />
          </div>

          <p className="text-[7.2px] sm:text-[9px] font-medium text-[#0B192C] text-center bg-[#F6F5F2] border border-[#E6E4DF] py-1 sm:py-1.5 px-2 rounded-[2px] shrink-0">
            Technical specification of vitreous sanitary ware as per IS 2556 (Part I): 1994 / 2004
          </p>

          <div className="flex-1 flex flex-col justify-between gap-1 sm:gap-1.5 min-h-0">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-1 sm:gap-1.5 shrink-0">
              <div className="col-span-4 bg-[#0B192C] text-white text-[6.8px] sm:text-[8px] font-semibold uppercase tracking-wider px-2 py-1.5 rounded-[2px] text-center flex items-center justify-center">
                Name of Test
              </div>
              <div className="col-span-4 bg-[#0B192C] text-white text-[6.8px] sm:text-[8px] font-semibold uppercase tracking-wider px-2 py-1.5 rounded-[2px] text-center flex items-center justify-center">
                As Per IS 2556 (Part I) 1994
              </div>
              <div className="col-span-4 bg-[#0B192C] text-white text-[6.8px] sm:text-[8px] font-semibold uppercase tracking-wider px-2 py-1.5 rounded-[2px] text-center flex items-center justify-center">
                Test Values
              </div>
            </div>

            {/* 7 Specification Test Rows */}
            <div className="flex-1 grid grid-rows-7 gap-1 sm:gap-1.5 min-h-0">
              {CATALOGUE_TECHNICAL_SPECS.map((row, rIdx) => {
                const isSand = rIdx % 2 === 1;
                const rowBg = isSand ? 'bg-[#FAF6EB] border-[#EAE2CD]' : 'bg-[#F6F5F2] border-[#E6E4DF]';
                return (
                  <div key={row.testName} className="grid grid-cols-12 gap-1 sm:gap-1.5 min-h-0">
                    <div
                      className={`col-span-4 border rounded-[2px] px-1.5 sm:px-2 py-1 flex items-center text-[6.8px] sm:text-[8.5px] font-semibold text-[#0B192C] leading-tight ${rowBg}`}
                    >
                      {row.testName}
                    </div>
                    <div
                      className={`col-span-4 border rounded-[2px] px-1.5 sm:px-2 py-1 flex items-center text-[6.5px] sm:text-[8px] text-[#525A65] leading-tight ${rowBg}`}
                    >
                      {row.standardReq}
                    </div>
                    <div
                      className={`col-span-4 border rounded-[2px] px-1.5 sm:px-2 py-1 flex items-center text-[6.5px] sm:text-[8px] font-medium text-[#0B192C] leading-tight ${rowBg}`}
                    >
                      {row.hightoneValue}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[7.5px] sm:text-[8px] font-mono uppercase tracking-widest text-[#66707D] pt-1.5 mt-1.5 border-t border-[#E6E4DF] shrink-0">
          <span>HIGHTONE CERAMIC · THANGADH</span>
          <span>{String(page.pageNumber).padStart(2, '0')}</span>
        </div>
      </div>
    );
  }

  /* 7. BACK COVER */
  const address = page.companyInfo.factory_address || DEFAULT_COMPANY_INFO.factory_address;
  const primaryPhone = formatDisplayPhone(page.companyInfo.primary_phone || DEFAULT_COMPANY_INFO.primary_phone);
  const secondaryPhone = page.companyInfo.secondary_phone
    ? formatDisplayPhone(page.companyInfo.secondary_phone)
    : '';

  return (
    <div className="w-full h-full bg-[#0B192C] text-white p-6 sm:p-8 flex flex-col justify-between overflow-hidden">
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#D4B499]">
          MAKE IN INDIA · THANGADH
        </span>
        <span className="text-[9px] font-mono text-slate-400">
          PAGE {String(page.pageNumber).padStart(2, '0')}
        </span>
      </div>

      <div className="space-y-6 my-auto">
        <img
          src="/assets/logo-white.png"
          alt="Hightone Ceramic"
          className="h-12 sm:h-14 w-auto object-contain object-left"
        />

        <div className="space-y-3 border-t border-white/15 pt-5 text-xs">
          <div>
            <span className="text-[9px] uppercase tracking-[0.18em] text-[#D4B499] block mb-0.5">
              Manufacturing Unit &amp; Showroom
            </span>
            <p className="text-slate-200 leading-relaxed">{address}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <span className="text-[9px] uppercase tracking-[0.18em] text-[#D4B499] block mb-0.5">
                Sales Desk
              </span>
              <p className="text-white font-mono">{primaryPhone}</p>
              {secondaryPhone && <p className="text-slate-300 font-mono">{secondaryPhone}</p>}
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-[0.18em] text-[#D4B499] block mb-0.5">
                Email &amp; Web
              </span>
              <p className="text-white">hightoneceramic@gmail.com</p>
              <p className="text-slate-300">www.hightoneceramic.com</p>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-white/15 flex items-center justify-between text-[9px] font-mono text-slate-400">
        <span>© {new Date().getFullYear()} HIGHTONE CERAMIC</span>
        <span>PART OF YOUR LIFE</span>
      </div>
    </div>
  );
};
