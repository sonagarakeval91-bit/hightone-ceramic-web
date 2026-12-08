import { jsPDF } from 'jspdf';
import {
  BuiltCatalogueData,
  CATALOGUE_COLOUR_GROUPS,
  CATALOGUE_FLUSH_TECHNOLOGIES,
  CATALOGUE_KEY_FEATURES,
  CATALOGUE_TECHNICAL_SPECS,
  CatalogueBookPage,
  CatalogueFlushTechItem,
  formatProductDimensionText
} from './catalogueBuilder';
import { DEFAULT_COMPANY_INFO, normalizeImageUrl } from '../services/googleSheetsService';
import { formatDisplayPhone } from './phone';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function drawFlushPdfSchematic(
  doc: jsPDF,
  id: CatalogueFlushTechItem['id'],
  x: number,
  y: number,
  w: number,
  h: number
) {
  doc.setFillColor(246, 245, 242);
  doc.setDrawColor(226, 223, 215);
  doc.rect(x, y, w, h, 'FD');

  const cx = x + w / 2;
  const cy = y + h / 2;

  // Porcelain Bowl Silhouette
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.ellipse(cx, cy + 2, w * 0.34, h * 0.37, 'FD');

  doc.setFillColor(224, 242, 254);
  doc.setDrawColor(56, 189, 248);
  doc.ellipse(cx, cy + 5, w * 0.17, h * 0.18, 'FD');

  doc.setDrawColor(2, 132, 199);
  doc.setLineWidth(1.6);

  if (id === 'tornado') {
    doc.ellipse(cx, cy + 2, w * 0.25, h * 0.26, 'S');
    doc.setFillColor(2, 132, 199);
    doc.circle(cx - w * 0.24, cy - 2, 2.5, 'F');
    doc.circle(cx + w * 0.24, cy + 6, 2.5, 'F');
  } else if (id === 'siphonic') {
    doc.line(cx - 10, cy - 10, cx - 2, cy + 8);
    doc.line(cx - 2, cy + 8, cx + 16, cy - 2);
    doc.line(cx + 16, cy - 2, cx + 28, cy + 16);
    doc.setFillColor(2, 132, 199);
    doc.circle(cx + 28, cy + 16, 2.5, 'F');
  } else if (id === 'siphonic-tornado') {
    doc.ellipse(cx, cy + 2, w * 0.26, h * 0.27, 'S');
    doc.ellipse(cx, cy + 4, w * 0.11, h * 0.12, 'S');
    doc.setFillColor(2, 132, 199);
    doc.circle(cx, cy + 4, 2.5, 'F');
  } else {
    // Washdown: converging rim rays
    for (let a = -150; a <= -30; a += 30) {
      const rad = (a * Math.PI) / 180;
      const sx = cx + Math.cos(rad) * (w * 0.28);
      const sy = cy + 2 + Math.sin(rad) * (h * 0.29);
      const ex = cx + Math.cos(rad) * (w * 0.14);
      const ey = cy + 4 + Math.sin(rad) * (h * 0.14);
      doc.line(sx, sy, ex, ey);
    }
  }
  doc.setLineWidth(0.75);
}

interface LoadedImageInfo {
  dataUrl: string;
  width: number;
  height: number;
}

async function fetchAsImageDataUrl(url: string): Promise<LoadedImageInfo | null> {
  if (!url) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    const timer = window.setTimeout(() => resolve(null), 6500);

    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const maxW = 900;
        const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        const isPngLogo = url.endsWith('.png');
        if (!isPngLogo) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = isPngLogo
          ? canvas.toDataURL('image/png')
          : canvas.toDataURL('image/jpeg', 0.84);
        resolve({ dataUrl, width: w, height: h });
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };

    img.src = url;
  });
}

async function preloadImageMap(
  urls: string[],
  onProgress?: (loaded: number, total: number) => void
): Promise<Map<string, LoadedImageInfo>> {
  const unique = Array.from(new Set(urls.filter(Boolean)));
  const map = new Map<string, LoadedImageInfo>();
  let done = 0;
  const concurrency = 6;

  for (let i = 0; i < unique.length; i += concurrency) {
    const batch = unique.slice(i, i + concurrency);
    const results = await Promise.all(
      batch.map(async (u) => ({ url: u, info: await fetchAsImageDataUrl(u) }))
    );
    for (const r of results) {
      if (r.info) {
        map.set(r.url, r.info);
      }
      done++;
      onProgress?.(done, unique.length);
    }
  }
  return map;
}

function drawAspectFitImage(
  doc: jsPDF,
  imgInfo: LoadedImageInfo,
  x: number,
  y: number,
  boxW: number,
  boxH: number,
  format: 'JPEG' | 'PNG' = 'JPEG'
) {
  const ratio = Math.min(boxW / imgInfo.width, boxH / imgInfo.height);
  const drawW = imgInfo.width * ratio;
  const drawH = imgInfo.height * ratio;
  const drawX = x + (boxW - drawW) / 2;
  const drawY = y + (boxH - drawH) / 2;
  doc.addImage(imgInfo.dataUrl, format, drawX, drawY, drawW, drawH, undefined, 'FAST');
}

function drawCoverImageCrop(
  doc: jsPDF,
  imgInfo: LoadedImageInfo,
  x: number,
  y: number,
  boxW: number,
  boxH: number
) {
  const ratio = Math.min(boxW / imgInfo.width, boxH / imgInfo.height);
  const drawW = imgInfo.width * ratio;
  const drawH = imgInfo.height * ratio;
  const drawX = x + (boxW - drawW) / 2;
  const drawY = y + (boxH - drawH) / 2;
  doc.addImage(imgInfo.dataUrl, 'JPEG', drawX, drawY, drawW, drawH, undefined, 'FAST');
}

export async function generateLiveCataloguePdf(
  catalogue: BuiltCatalogueData,
  filename = 'Hightone-Ceramic-Catalogue-2026.pdf',
  onProgress?: (percent: number, stage: string) => void
): Promise<void> {
  onProgress?.(5, 'Preparing catalogue images...');

  const imageUrls: string[] = [
    '/assets/logo-color.png',
    '/assets/logo-white.png',
    '/assets/hero-studio-cover.jpg'
  ];

  for (const p of catalogue.pages) {
    if (p.type === 'about') {
      imageUrls.push(normalizeImageUrl(p.plantImage));
    } else if (p.type === 'collection-showcase-grid') {
      p.collections.forEach((c) => imageUrls.push(normalizeImageUrl(c.category.coverImage)));
    } else if (p.type === 'catalogue-grid') {
      p.sections.forEach((sec) => {
        imageUrls.push(normalizeImageUrl(sec.category.coverImage));
        sec.items.forEach((item) => imageUrls.push(normalizeImageUrl(item.imageUrl)));
      });
    }
  }

  const imageCache = await preloadImageMap(imageUrls, (done, total) => {
    const pct = total > 0 ? 10 + Math.round((done / total) * 65) : 75;
    onProgress?.(pct, `Optimizing catalogue artwork (${done}/${total})...`);
  });

  onProgress?.(80, 'Rendering crisp A4 PDF pages...');

  const A4_W = 595.28;
  const A4_H = 841.89;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4', compress: true });

  const logoColor = imageCache.get('/assets/logo-color.png');
  const logoWhite = imageCache.get('/assets/logo-white.png');
  const heroCover = imageCache.get('/assets/hero-studio-cover.jpg');

  catalogue.pages.forEach((page: CatalogueBookPage, idx: number) => {
    if (idx > 0) doc.addPage('a4', 'portrait');

    /* 1. CLEAN ARCHITECTURAL SPLIT COVER */
    if (page.type === 'cover') {
      doc.setFillColor(20, 17, 15);
      doc.rect(0, 0, A4_W, A4_H, 'F');

      // Top clean white editorial masthead
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, A4_W, 200, 'F');

      if (logoColor) {
        drawAspectFitImage(doc, logoColor, 42, 34, 150, 42, 'PNG');
      } else {
        doc.setTextColor(11, 25, 44);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(20);
        doc.text('HIGHTONE CERAMIC', 42, 62);
      }

      doc.setDrawColor(212, 208, 199);
      doc.rect(A4_W - 180, 40, 138, 24, 'S');
      doc.setTextColor(139, 94, 60);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text(page.edition, A4_W - 111, 56, { align: 'center' });

      doc.setTextColor(139, 94, 60);
      doc.setFontSize(9);
      doc.text('ARCHITECTURAL SANITARYWARE', 42, 120);

      doc.setTextColor(11, 25, 44);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(30);
      doc.text('Product Catalogue', 42, 154);

      doc.setFontSize(9.5);
      doc.setTextColor(102, 112, 125);
      doc.text(`${page.totalCollections} COLLECTIONS`, A4_W - 42, 138, { align: 'right' });
      doc.text(`${page.totalModels} VERIFIED MODELS`, A4_W - 42, 154, { align: 'right' });

      if (heroCover) {
        drawCoverImageCrop(doc, heroCover, 0, 220, A4_W, 560);
      }

      doc.setFillColor(11, 25, 44);
      doc.rect(0, A4_H - 42, A4_W, 42, 'F');
      doc.setTextColor(212, 180, 153);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('THANGADH · GUJARAT · INDIA', 42, A4_H - 17);
      doc.setTextColor(226, 232, 240);
      doc.text('PART OF YOUR LIFE', A4_W - 42, A4_H - 17, { align: 'right' });
      return;
    }

    /* 2. ABOUT US (TELEMETRY BAR REMOVED, EXPANDED NARRATIVE) */
    if (page.type === 'about') {
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, A4_W, A4_H, 'F');

      if (logoColor) drawAspectFitImage(doc, logoColor, 42, 34, 130, 34, 'PNG');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(139, 94, 60);
      doc.text('COMPANY PROFILE', A4_W - 42, 54, { align: 'right' });

      const plantImg = imageCache.get(normalizeImageUrl(page.plantImage));
      if (plantImg) {
        drawAspectFitImage(doc, plantImg, 42, 82, A4_W - 84, 195, 'JPEG');
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(11, 25, 44);
      doc.text('About Hightone Ceramic', 42, 312);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(62, 70, 82);
      const p1 = doc.splitTextToSize(
        'Hightone Ceramic is a modernized enterprise integrated with R&D, manufacturing, sales, and service. Supported by a complete trade strategy and an experienced sales team, we are committed to elevating brand trust as a pioneering force in world-class bath ware.',
        A4_W - 84
      );
      doc.text(p1, 42, 336);

      const p2 = doc.splitTextToSize(
        'Continuous improvement and striving for excellence define our quality philosophy. By uniting innovative computerized kiln technologies with purified ceramic raw materials, we deliver contemporary designs with enduring surface brilliance at highly competitive wholesale pricing.',
        A4_W - 84
      );
      doc.text(p2, 42, 392);

      const p3 = doc.splitTextToSize(
        'Crafted in Thangadh, Gujarat, every piece undergoes disciplined glazing and multi-stage inspection to serve residential projects, hospitality developments, and wholesale dealer partners across India.',
        A4_W - 84
      );
      doc.text(p3, 42, 448);

      doc.setFillColor(246, 245, 242);
      doc.setDrawColor(230, 228, 223);
      doc.rect(42, 515, 248, 175, 'FD');
      doc.rect(305, 515, 248, 175, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(139, 94, 60);
      doc.text('OUR MISSION', 58, 544);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(62, 70, 82);
      doc.text(
        doc.splitTextToSize(
          'Manufacture high-quality sanitaryware while refining design and glaze consistently, empowering channel partners through responsive brand and supply support.',
          216
        ),
        58,
        568
      );

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(11, 25, 44);
      doc.text('OUR VISION', 321, 544);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(62, 70, 82);
      doc.text(
        doc.splitTextToSize(
          'Attain global leadership in crafting high-grade sanitaryware through dedicated R&D, dependable longevity, and complete customer satisfaction.',
          216
        ),
        321,
        568
      );

      drawPdfFooter(doc, A4_W, A4_H, page.pageNumber);
      return;
    }

    /* 3. CLEAN FULL-HEIGHT INDEX (MARKED ELEMENTS REMOVED) */
    if (page.type === 'index') {
      doc.setFillColor(246, 245, 242);
      doc.rect(0, 0, A4_W, A4_H, 'F');

      if (logoColor) drawAspectFitImage(doc, logoColor, A4_W - 150, 34, 108, 30, 'PNG');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.setTextColor(11, 25, 44);
      doc.text('Catalogue Index', 42, 56);

      doc.setDrawColor(212, 208, 199);
      doc.line(42, 72, A4_W - 42, 72);

      let col = 0;
      let yLeft = 98;
      let yRight = 98;

      page.groupedToc.forEach((grp) => {
        const x = col === 0 ? 42 : 310;
        let y = col === 0 ? yLeft : yRight;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(139, 94, 60);
        doc.text(grp.groupTitle.toUpperCase(), x, y);
        y += 6;
        doc.setDrawColor(226, 223, 215);
        doc.line(x, y, x + 242, y);
        y += 16;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        grp.items.forEach((it) => {
          const lines = doc.splitTextToSize(it.title, 204);
          doc.setTextColor(30, 41, 59);
          doc.text(lines, x, y);
          doc.setTextColor(11, 25, 44);
          doc.text(String(it.page).padStart(2, '0'), x + 242, y, { align: 'right' });
          y += Math.max(16, lines.length * 12 + 4);
        });

        y += 18;
        if (col === 0) {
          yLeft = y;
          col = 1;
        } else {
          yRight = y;
          col = 0;
        }
      });

      drawPdfFooter(doc, A4_W, A4_H, page.pageNumber);
      return;
    }

    /* 4. KEY FEATURES & UNIQUE QUALITIES (AFTER INDEX) */
    if (page.type === 'key-features') {
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, A4_W, A4_H, 'F');

      if (logoColor) drawAspectFitImage(doc, logoColor, A4_W - 142, 34, 100, 28, 'PNG');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(139, 94, 60);
      doc.text('ENGINEERING & CRAFTSMANSHIP', 42, 42);
      doc.setFontSize(19);
      doc.setTextColor(11, 25, 44);
      doc.text('Key Features & Unique Qualities', 42, 64);

      doc.setDrawColor(230, 228, 223);
      doc.line(42, 76, A4_W - 42, 76);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(82, 90, 101);
      doc.text(
        doc.splitTextToSize(
          'Discover refined sanitaryware engineered with advanced technology—uniting water-saving hydraulics, anti-bacterial glazing, and lasting architectural comfort.',
          A4_W - 84
        ),
        42,
        96
      );

      const cardW = 248;
      const cardH = 112;
      const gapX = 15;
      const gapY = 12;

      CATALOGUE_KEY_FEATURES.forEach((feat, fIdx) => {
        const c = fIdx % 2;
        const r = Math.floor(fIdx / 2);
        const cx = 42 + c * (cardW + gapX);
        const cy = 136 + r * (cardH + gapY);

        doc.setFillColor(246, 245, 242);
        doc.setDrawColor(230, 228, 223);
        doc.rect(cx, cy, cardW, cardH, 'FD');

        doc.setFillColor(11, 25, 44);
        doc.rect(cx + 12, cy + 16, 22, 22, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.text(String(fIdx + 1).padStart(2, '0'), cx + 23, cy + 30, { align: 'center' });

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(11, 25, 44);
        doc.text(feat.title, cx + 44, cy + 28);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(82, 90, 101);
        doc.text(doc.splitTextToSize(feat.description, cardW - 56), cx + 44, cy + 48);
      });

      drawPdfFooter(doc, A4_W, A4_H, page.pageNumber);
      return;
    }

    /* 5. FLUSH TECHNOLOGY (CRISP VECTOR HYDRAULIC DIAGRAMS) */
    if (page.type === 'flush-technology') {
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, A4_W, A4_H, 'F');

      if (logoColor) drawAspectFitImage(doc, logoColor, A4_W - 142, 34, 100, 28, 'PNG');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(139, 94, 60);
      doc.text('HYDRAULIC PERFORMANCE', 42, 42);
      doc.setFontSize(19);
      doc.setTextColor(11, 25, 44);
      doc.text('Flush Technology', 42, 64);

      doc.setDrawColor(230, 228, 223);
      doc.line(42, 76, A4_W - 42, 76);

      const boxH = 152;
      const gapY = 14;
      CATALOGUE_FLUSH_TECHNOLOGIES.forEach((tech, idx) => {
        const y = 96 + idx * (boxH + gapY);
        const reversed = idx % 2 === 1;

        doc.setFillColor(250, 249, 246);
        doc.setDrawColor(230, 228, 223);
        doc.rect(42, y, A4_W - 84, boxH, 'FD');

        const diagW = 165;
        const diagH = 122;
        const diagX = reversed ? A4_W - 56 - diagW : 56;
        const textX = reversed ? 58 : 56 + diagW + 18;
        const textW = A4_W - 84 - diagW - 48;

        drawFlushPdfSchematic(doc, tech.id, diagX, y + 15, diagW, diagH);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(11, 25, 44);
        doc.text(tech.title, textX, y + 34);

        doc.setFontSize(8);
        doc.setTextColor(139, 94, 60);
        doc.text(tech.tag.toUpperCase(), textX, y + 48);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.2);
        doc.setTextColor(82, 90, 101);
        doc.text(doc.splitTextToSize(tech.description, textW), textX, y + 68);
      });

      drawPdfFooter(doc, A4_W, A4_H, page.pageNumber);
      return;
    }

    /* 4. DENSE MULTI-SECTION PACKED PRODUCT GRID */
    if (page.type === 'catalogue-grid') {
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, A4_W, A4_H, 'F');

      if (logoColor) drawAspectFitImage(doc, logoColor, A4_W - 134, 24, 92, 24, 'PNG');

      let cursorY = 38;
      const printableBottom = A4_H - 58;
      const cardW = 248;
      const gapX = 15;
      const startX = 42;

      const totalRowsOnPage = page.sections.reduce(
        (acc, s) => acc + Math.max(1, Math.ceil(s.items.length / 2)),
        0
      );
      const headerTotalH = page.sections.length * 34;
      const availableForRows = Math.max(300, printableBottom - cursorY - headerTotalH);
      const rowH = Math.min(228, Math.floor((availableForRows - (totalRowsOnPage - 1) * 10) / totalRowsOnPage));

      page.sections.forEach((sec) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(11, 25, 44);
        const partLabel = sec.partTotal > 1 ? ` (${sec.partIndex}/${sec.partTotal})` : '';
        doc.text(`${sec.category.title}${partLabel}`, startX, cursorY);

        doc.setFontSize(7.5);
        doc.setTextColor(139, 94, 60);
        doc.text(sec.divisionTitle.toUpperCase(), startX, cursorY + 12);

        doc.setDrawColor(230, 228, 223);
        doc.line(startX, cursorY + 18, A4_W - 42, cursorY + 18);
        cursorY += 26;

        const coverUrl = normalizeImageUrl(sec.category.coverImage);
        const imgBoxH = Math.max(85, rowH - 52);

        sec.items.forEach((product, pIdx) => {
          const c = pIdx % 2;
          const r = Math.floor(pIdx / 2);
          const cx = startX + c * (cardW + gapX);
          const cy = cursorY + r * (rowH + 8);

          doc.setDrawColor(230, 228, 223);
          doc.setFillColor(255, 255, 255);
          doc.rect(cx, cy, cardW, rowH, 'FD');

          const prodUrl = normalizeImageUrl(product.imageUrl);
          const imgInfo = imageCache.get(prodUrl) || imageCache.get(coverUrl);
          if (imgInfo) {
            drawAspectFitImage(doc, imgInfo, cx + 6, cy + 6, cardW - 12, imgBoxH - 6, 'JPEG');
          } else {
            doc.setFillColor(246, 245, 242);
            doc.rect(cx + 6, cy + 6, cardW - 12, imgBoxH - 6, 'F');
          }

          doc.setDrawColor(240, 238, 233);
          doc.line(cx, cy + imgBoxH + 2, cx + cardW, cy + imgBoxH + 2);

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9.5);
          doc.setTextColor(11, 25, 44);
          const nameLines = doc.splitTextToSize(product.name, cardW - 20);
          doc.text(nameLines[0] || product.name, cx + 10, cy + imgBoxH + 16);

          const dim = formatProductDimensionText(product);
          if (dim) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8.2);
            doc.setTextColor(82, 90, 101);
            doc.text(dim, cx + 10, cy + imgBoxH + 30);
          }

          const trapValid =
            product.trapType &&
            !['-', 'n/a', 'na', 'none'].includes(product.trapType.trim().toLowerCase());
          if (trapValid) {
            doc.setFontSize(7.5);
            doc.setTextColor(139, 94, 60);
            doc.text(doc.splitTextToSize(product.trapType, cardW - 20), cx + 10, cy + imgBoxH + 42);
          }
        });

        const rowsInSec = Math.max(1, Math.ceil(sec.items.length / 2));
        cursorY += rowsInSec * (rowH + 8) + 8;
      });

      drawPdfFooter(doc, A4_W, A4_H, page.pageNumber);
      return;
    }

    /* 5. PACKED 2x2 COLLECTION SHOWCASE GRID */
    if (page.type === 'collection-showcase-grid') {
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, A4_W, A4_H, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(139, 94, 60);
      doc.text('ADDITIONAL COLLECTIONS OVERVIEW', 42, 46);
      if (logoColor) drawAspectFitImage(doc, logoColor, A4_W - 142, 32, 100, 26, 'PNG');

      const cardW = 248;
      const cardH = 325;
      const gap = 15;

      page.collections.forEach(({ category, divisionTitle }, idx) => {
        const c = idx % 2;
        const r = Math.floor(idx / 2);
        const cx = 42 + c * (cardW + gap);
        const cy = 78 + r * (cardH + gap);

        doc.setDrawColor(230, 228, 223);
        doc.setFillColor(255, 255, 255);
        doc.rect(cx, cy, cardW, cardH, 'FD');

        const coverImg = imageCache.get(normalizeImageUrl(category.coverImage));
        if (coverImg) {
          drawAspectFitImage(doc, coverImg, cx + 6, cy + 6, cardW - 12, 200, 'JPEG');
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(139, 94, 60);
        doc.text(divisionTitle.toUpperCase(), cx + 12, cy + 226);

        doc.setFontSize(11);
        doc.setTextColor(11, 25, 44);
        const titleLines = doc.splitTextToSize(category.title, cardW - 24);
        doc.text(titleLines, cx + 12, cy + 242);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(82, 90, 101);
        const desc = doc.splitTextToSize(category.description || '', cardW - 24);
        doc.text(desc, cx + 12, cy + 242 + titleLines.length * 14 + 6);
      });

      drawPdfFooter(doc, A4_W, A4_H, page.pageNumber);
      return;
    }

    /* 8. COLOUR RANGE */
    if (page.type === 'colour-range') {
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, A4_W, A4_H, 'F');
      if (logoColor) drawAspectFitImage(doc, logoColor, A4_W - 142, 34, 100, 28, 'PNG');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(139, 94, 60);
      doc.text('GLAZE & SHADE COLLECTION', 42, 42);
      doc.setFontSize(19);
      doc.setTextColor(11, 25, 44);
      doc.text('Colour Range', 42, 64);

      doc.setDrawColor(230, 228, 223);
      doc.line(42, 76, A4_W - 42, 76);

      let gy = 104;
      CATALOGUE_COLOUR_GROUPS.forEach((group) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(139, 94, 60);
        doc.text(group.groupTitle.toUpperCase(), 42, gy);
        gy += 14;

        group.swatches.forEach((swatch, sIdx) => {
          const cx = 42 + sIdx * 72 + 24;
          const cy = gy + 16;
          const [r, g, b] = hexToRgb(swatch.hex);
          doc.setFillColor(r, g, b);
          doc.setDrawColor(swatch.bordered ? 148 : 210, swatch.bordered ? 163 : 210, swatch.bordered ? 184 : 210);
          doc.ellipse(cx, cy, 22, 13, 'FD');

          if (swatch.rustic) {
            doc.setFillColor(255, 255, 255);
            doc.circle(cx - 7, cy - 3, 1.1, 'F');
            doc.circle(cx + 5, cy + 2, 1.1, 'F');
            doc.circle(cx + 1, cy - 4, 0.9, 'F');
          }

          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(62, 70, 82);
          doc.text(swatch.name, cx, gy + 42, { align: 'center' });
        });

        gy += 72;
      });

      doc.setFillColor(246, 245, 242);
      doc.setDrawColor(230, 228, 223);
      doc.rect(42, A4_H - 110, A4_W - 84, 46, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(82, 90, 101);
      doc.text(
        doc.splitTextToSize(
          'Note: Above displayed colours may slightly differ from actual ceramic glazes due to screen or printing variance. For true selection, please refer to an actual Hightone sample or physical Shade Board.',
          A4_W - 108
        ),
        54,
        A4_H - 92
      );

      drawPdfFooter(doc, A4_W, A4_H, page.pageNumber);
      return;
    }

    /* 9. TECHNICAL SPECIFICATION (IS 2556) */
    if (page.type === 'technical-spec') {
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, A4_W, A4_H, 'F');
      if (logoColor) drawAspectFitImage(doc, logoColor, A4_W - 142, 34, 100, 28, 'PNG');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(139, 94, 60);
      doc.text('QUALITY BENCHMARKS', 42, 42);
      doc.setFontSize(19);
      doc.setTextColor(11, 25, 44);
      doc.text('Technical Specification', 42, 64);

      doc.setDrawColor(230, 228, 223);
      doc.line(42, 76, A4_W - 42, 76);

      doc.setFillColor(246, 245, 242);
      doc.setDrawColor(230, 228, 223);
      doc.rect(42, 92, A4_W - 84, 28, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(11, 25, 44);
      doc.text(
        'Technical specification of vitreous sanitary ware as per IS 2556 (Part I): 1994 / 2004',
        A4_W / 2,
        110,
        { align: 'center' }
      );

      const colW = [(A4_W - 96) * 0.28, (A4_W - 96) * 0.38, (A4_W - 96) * 0.34];
      const colX = [42, 42 + colW[0] + 6, 42 + colW[0] + colW[1] + 12];
      const headers = ['NAME OF TEST', 'AS PER IS 2556 (PART I) 1994', 'TEST VALUES'];

      headers.forEach((hText, hIdx) => {
        doc.setFillColor(11, 25, 44);
        doc.rect(colX[hIdx], 134, colW[hIdx], 28, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        doc.setTextColor(255, 255, 255);
        doc.text(hText, colX[hIdx] + colW[hIdx] / 2, 152, { align: 'center' });
      });

      const rowH = 74;
      CATALOGUE_TECHNICAL_SPECS.forEach((row, rIdx) => {
        const ry = 172 + rIdx * (rowH + 8);
        const isSand = rIdx % 2 === 1;
        const fill: [number, number, number] = isSand ? [250, 246, 235] : [246, 245, 242];
        const border: [number, number, number] = isSand ? [234, 226, 205] : [230, 228, 223];

        [row.testName, row.standardReq, row.hightoneValue].forEach((cellText, cIdx) => {
          doc.setFillColor(...fill);
          doc.setDrawColor(...border);
          doc.rect(colX[cIdx], ry, colW[cIdx], rowH, 'FD');

          doc.setFont('helvetica', cIdx === 0 ? 'bold' : 'normal');
          doc.setFontSize(8.8);
          doc.setTextColor(cIdx === 1 ? 82 : 11, cIdx === 1 ? 90 : 25, cIdx === 1 ? 101 : 44);
          doc.text(doc.splitTextToSize(cellText, colW[cIdx] - 18), colX[cIdx] + 9, ry + 26);
        });
      });

      drawPdfFooter(doc, A4_W, A4_H, page.pageNumber);
      return;
    }

    /* 7. BACK COVER */
    doc.setFillColor(11, 25, 44);
    doc.rect(0, 0, A4_W, A4_H, 'F');
    if (logoWhite) {
      drawAspectFitImage(doc, logoWhite, 42, 260, 220, 68, 'PNG');
    } else {
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('HIGHTONE CERAMIC', 42, 290);
    }

    const address = page.companyInfo.factory_address || DEFAULT_COMPANY_INFO.factory_address;
    const primaryPhone = formatDisplayPhone(page.companyInfo.primary_phone || DEFAULT_COMPANY_INFO.primary_phone);
    doc.setTextColor(212, 180, 153);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('MANUFACTURING UNIT & SALES DESK', 42, 380);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.text(doc.splitTextToSize(address, A4_W - 84), 42, 405);
    doc.text(`Sales Desk: ${primaryPhone}`, 42, 455);
    doc.text('Email: hightoneceramic@gmail.com', 42, 478);
    doc.text('Web: www.hightoneceramic.com', 42, 501);
  });

  onProgress?.(95, 'Finalizing PDF download...');
  doc.save(filename);
  onProgress?.(100, 'Done');
}

function drawPdfFooter(doc: jsPDF, w: number, h: number, pageNum: number) {
  doc.setDrawColor(230, 228, 223);
  doc.line(42, h - 46, w - 42, h - 46);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(102, 112, 125);
  doc.text('HIGHTONE CERAMIC · THANGADH, GUJARAT', 42, h - 28);
  doc.text(String(pageNum).padStart(2, '0'), w - 42, h - 28, { align: 'right' });
}
