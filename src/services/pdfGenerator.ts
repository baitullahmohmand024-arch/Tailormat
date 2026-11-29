import { jsPDF } from 'jspdf';
import { BUNDLED_IMAGES, getGarmentImage } from '../constants/assets';
import { t } from '../i18n/translations';
import { Customer, MeasurementRecord, MeasurementUnit, ShopProfile } from '../types/models';
import { formatDualUnit } from '../utils/units';

const ARABIC_URDU_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

function hasArabicScript(text: string): boolean {
  return ARABIC_URDU_REGEX.test(text);
}

async function ensureFontsReady(): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness check failure
    }
  }
}

async function loadImageAsDataUrl(url: string): Promise<string | null> {
  try {
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const blob = await resp.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

async function getImageNaturalSize(dataUrl: string): Promise<{ width: number; height: number } | null> {
  if (typeof Image === 'undefined') return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth || 1, height: img.naturalHeight || 1 });
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function detectImageFormat(dataUrl: string): 'PNG' | 'JPEG' {
  if (dataUrl.startsWith('data:image/png')) return 'PNG';
  return 'JPEG';
}

/**
 * Renders Urdu/RTL or mixed-script text cleanly with HarfBuzz shaping via high-DPI transparent Canvas2D
 * so jsPDF never outputs disconnected or garbled Arabic/Urdu glyphs.
 */
function renderRtlTextToPng(params: {
  text: string;
  fontSizePt: number;
  color: string;
  bold?: boolean;
  italic?: boolean;
  maxWidthMm: number;
  align?: 'left' | 'center' | 'right';
}): { dataUrl: string; widthMm: number; heightMm: number } | null {
  if (typeof document === 'undefined') return null;
  const { text, fontSizePt, color, bold = false, italic = false, maxWidthMm, align = 'right' } = params;
  if (!text) return null;

  // Convert PDF points & mm to supersampled pixels (1pt ~ 0.3528mm; scale ~ 14 px/mm for crisp print)
  const pxPerMm = 14;
  const fontSizePx = Math.max(12, fontSizePt * 0.352778 * pxPerMm);
  const maxWidthPx = Math.max(60, Math.round(maxWidthMm * pxPerMm));
  const lineHeightPx = Math.round(fontSizePx * 1.48);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const fontStyle = `${italic ? 'italic ' : ''}${bold ? '700 ' : '500 '}${fontSizePx}px "Noto Naskh Arabic", "Noto Nastaliq Urdu", "Playfair Display", sans-serif`;
  ctx.font = fontStyle;

  // Word-wrap lines cleanly inside maxWidthPx
  const rawParagraphs = text.split(/\r?\n/);
  const lines: string[] = [];
  for (const para of rawParagraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidthPx - 12) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  if (lines.length === 0) return null;

  const totalHeightPx = Math.max(lineHeightPx + 8, lines.length * lineHeightPx + 8);
  canvas.width = maxWidthPx;
  canvas.height = totalHeightPx;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = fontStyle;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.direction = hasArabicScript(text) ? 'rtl' : 'ltr';

  let textX = maxWidthPx - 4;
  if (align === 'left') {
    ctx.textAlign = 'left';
    textX = 4;
  } else if (align === 'center') {
    ctx.textAlign = 'center';
    textX = maxWidthPx / 2;
  } else {
    ctx.textAlign = 'right';
    textX = maxWidthPx - 4;
  }

  for (let i = 0; i < lines.length; i++) {
    const y = Math.round(lineHeightPx * (i + 0.52) + 3);
    ctx.fillText(lines[i], textX, y, maxWidthPx - 8);
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    widthMm: maxWidthPx / pxPerMm,
    heightMm: totalHeightPx / pxPerMm,
  };
}

/**
 * Draws text either as native selectable jsPDF vector text (English/Latin/numbers)
 * or crisp HarfBuzz-shaped RTL transparent image (Urdu/Arabic script).
 */
function drawSmartText(
  doc: jsPDF,
  params: {
    text: string;
    x: number;
    y: number;
    maxWidthMm: number;
    fontSizePt: number;
    color: [number, number, number];
    font?: 'helvetica' | 'times' | 'courier';
    style?: 'normal' | 'bold' | 'italic' | 'bolditalic';
    align?: 'left' | 'center' | 'right';
  }
): void {
  const {
    text,
    x,
    y,
    maxWidthMm,
    fontSizePt,
    color,
    font = 'helvetica',
    style = 'normal',
    align = 'left',
  } = params;

  if (!text) return;

  if (hasArabicScript(text)) {
    const cssColor = `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
    const rendered = renderRtlTextToPng({
      text,
      fontSizePt,
      color: cssColor,
      bold: style.includes('bold'),
      italic: style.includes('italic'),
      maxWidthMm,
      align,
    });
    if (rendered) {
      let drawX = x;
      if (align === 'center') drawX = x - rendered.widthMm / 2;
      else if (align === 'right') drawX = x - rendered.widthMm;
      const drawY = y - rendered.heightMm * 0.66;
      doc.addImage(rendered.dataUrl, 'PNG', drawX, drawY, rendered.widthMm, rendered.heightMm);
      return;
    }
  }

  doc.setFont(font, style);
  doc.setFontSize(fontSizePt);
  doc.setTextColor(color[0], color[1], color[2]);
  doc.text(text, x, y, { align, maxWidth: maxWidthMm });
}

function drawGoldScissors(doc: jsPDF, cx: number, cy: number): void {
  const goldBright: [number, number, number] = [244, 198, 94];
  const goldWarm: [number, number, number] = [214, 166, 75];
  doc.setDrawColor(...goldBright);
  doc.setLineWidth(0.55);
  doc.circle(cx - 4.4, cy - 1.6, 1.5, 'S');
  doc.circle(cx - 4.4, cy + 1.6, 1.5, 'S');
  doc.line(cx - 3.0, cy - 1.1, cx + 5.2, cy + 1.7);
  doc.line(cx - 3.0, cy + 1.1, cx + 5.2, cy - 1.7);
  doc.setFillColor(...goldWarm);
  doc.circle(cx + 0.5, cy, 0.45, 'F');
}

function drawRulerIcon(doc: jsPDF, x: number, y: number): void {
  doc.setFillColor(244, 198, 94);
  doc.setDrawColor(244, 198, 94);
  doc.setLineWidth(0.35);
  // Tilted gold ruler pill
  doc.roundedRect(x, y, 6.2, 2.5, 0.5, 0.5, 'F');
  doc.setDrawColor(6, 19, 41);
  doc.setLineWidth(0.28);
  for (let i = 1; i <= 4; i++) {
    const tickX = x + i * 1.25;
    doc.line(tickX, y, tickX, y + (i % 2 === 0 ? 1.2 : 0.8));
  }
}

function drawCalendarIcon(doc: jsPDF, x: number, y: number): void {
  doc.setDrawColor(244, 198, 94);
  doc.setFillColor(244, 198, 94);
  doc.setLineWidth(0.35);
  doc.roundedRect(x, y, 4.4, 4.2, 0.6, 0.6, 'S');
  doc.rect(x, y + 0.4, 4.4, 1.1, 'F');
  doc.line(x + 1.2, y - 0.5, x + 1.2, y + 0.6);
  doc.line(x + 3.2, y - 0.5, x + 3.2, y + 0.6);
}

function drawGarmentMiniIcon(doc: jsPDF, x: number, y: number): void {
  doc.setFillColor(244, 198, 94);
  doc.setDrawColor(244, 198, 94);
  doc.setLineWidth(0.3);
  doc.roundedRect(x + 0.9, y + 0.6, 2.6, 3.8, 0.4, 0.4, 'F');
  doc.line(x + 0.2, y + 1.4, x + 0.9, y + 0.7);
  doc.line(x + 3.5, y + 0.7, x + 4.2, y + 1.4);
  doc.line(x + 0.2, y + 1.4, x + 0.4, y + 3.1);
  doc.line(x + 4.2, y + 1.4, x + 4.0, y + 3.1);
}

function drawNoteDocIcon(doc: jsPDF, x: number, y: number): void {
  doc.setFillColor(244, 198, 94);
  doc.roundedRect(x, y, 4.2, 5.2, 0.6, 0.6, 'F');
  doc.setDrawColor(6, 19, 41);
  doc.setLineWidth(0.35);
  doc.line(x + 0.9, y + 1.6, x + 3.2, y + 1.6);
  doc.line(x + 0.9, y + 2.6, x + 3.2, y + 2.6);
  doc.line(x + 0.9, y + 3.6, x + 2.5, y + 3.6);
}

function drawCustomerAvatarFallback(doc: jsPDF, cx: number, cy: number, radius: number): void {
  doc.setFillColor(11, 20, 36);
  doc.setDrawColor(244, 198, 94);
  doc.setLineWidth(0.6);
  doc.circle(cx, cy, radius, 'FD');
  doc.setFillColor(244, 198, 94);
  doc.circle(cx, cy - radius * 0.22, radius * 0.28, 'F');
  doc.ellipse(cx, cy + radius * 0.44, radius * 0.48, radius * 0.27, 'F');
}

function drawVectorSewingMachineFallback(doc: jsPDF, cx: number, cy: number, scale: number): void {
  doc.setFillColor(244, 198, 94);
  doc.setDrawColor(244, 198, 94);
  doc.roundedRect(cx - 7.5 * scale, cy + 4.8 * scale, 15 * scale, 1.8 * scale, 0.6, 0.6, 'F');
  doc.setLineWidth(0.75 * scale);
  doc.line(cx - 8.5 * scale, cy + 7.5 * scale, cx + 6 * scale, cy + 8.3 * scale);
  doc.roundedRect(cx + 1.8 * scale, cy - 3.5 * scale, 4.4 * scale, 8.8 * scale, 1.0, 1.0, 'F');
  doc.roundedRect(cx - 6.2 * scale, cy - 3.8 * scale, 11.8 * scale, 2.7 * scale, 0.9, 0.9, 'F');
  doc.roundedRect(cx - 6.4 * scale, cy - 4.4 * scale, 2.5 * scale, 5.2 * scale, 0.6, 0.6, 'F');
  doc.setLineWidth(0.55 * scale);
  doc.line(cx - 5.1 * scale, cy + 0.8 * scale, cx - 5.1 * scale, cy + 4.4 * scale);
  doc.setLineWidth(0.8 * scale);
  doc.circle(cx + 7.4 * scale, cy - 1.4 * scale, 2.1 * scale, 'S');
}

function drawLuxuryPageBackgroundAndBorder(doc: jsPDF): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Deep Navy Studio Canvas (#061329)
  doc.setFillColor(6, 19, 41);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Subtle dark blue corner silk drape triangles/curves
  doc.setFillColor(12, 32, 66);
  doc.triangle(0, 0, 56, 0, 0, 62, 'F');
  doc.triangle(0, pageHeight, 84, pageHeight, 0, pageHeight - 44, 'F');
  doc.triangle(pageWidth, pageHeight, pageWidth - 88, pageHeight, pageWidth, pageHeight - 48, 'F');

  doc.setFillColor(16, 40, 82);
  doc.triangle(0, 0, 34, 0, 0, 42, 'F');
  doc.triangle(0, pageHeight, 56, pageHeight, 0, pageHeight - 28, 'F');
  doc.triangle(pageWidth, pageHeight, pageWidth - 58, pageHeight, pageWidth, pageHeight - 32, 'F');

  // Diagonal luxury gold corner ribbons (top-right and bottom corners)
  doc.setFillColor(214, 166, 75);
  doc.triangle(pageWidth - 36, 6, pageWidth - 26, 6, pageWidth - 6, 26, 'F');
  doc.triangle(pageWidth - 26, 6, pageWidth - 6, 26, pageWidth - 6, 36, 'F');
  doc.setFillColor(244, 198, 94);
  doc.triangle(pageWidth - 31, 6, pageWidth - 28, 6, pageWidth - 6, 28, 'F');
  doc.triangle(pageWidth - 28, 6, pageWidth - 6, 28, pageWidth - 6, 31, 'F');

  // Bottom-left and bottom-right sweeping gold ribbon lines
  doc.setDrawColor(214, 166, 75);
  doc.setLineWidth(1.5);
  doc.line(6, pageHeight - 36, 46, pageHeight - 6);
  doc.setDrawColor(244, 198, 94);
  doc.setLineWidth(0.5);
  doc.line(6, pageHeight - 32, 41, pageHeight - 6);
  doc.line(pageWidth - 6, pageHeight - 34, pageWidth - 44, pageHeight - 6);

  // Top-left gold accent ribbon edge
  doc.setDrawColor(214, 166, 75);
  doc.setLineWidth(0.7);
  doc.line(6, 34, 38, 6);

  // Double gold outer certificate frame
  doc.setDrawColor(214, 166, 75);
  doc.setLineWidth(0.6);
  doc.rect(6, 6, pageWidth - 12, pageHeight - 12);
  doc.setDrawColor(244, 198, 94);
  doc.setLineWidth(0.25);
  doc.rect(7.6, 7.6, pageWidth - 15.2, pageHeight - 15.2);
}

function drawLuxuryFooter(doc: jsPDF, shop: ShopProfile): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const lang = shop.language;
  const shopDisplayName = shop.shopName.trim() || 'TailorMate';

  // Flanking gold lines around "Thank you for choosing TailorMate"
  const thankYouText =
    lang === 'ur' ? 'TailorMate کے انتخاب کا شکریہ' : 'Thank you for choosing TailorMate';
  doc.setDrawColor(214, 166, 75);
  doc.setLineWidth(0.35);
  doc.line(24, pageHeight - 34, 62, pageHeight - 34);
  doc.line(pageWidth - 62, pageHeight - 34, pageWidth - 24, pageHeight - 34);

  drawSmartText(doc, {
    text: thankYouText,
    x: pageWidth / 2,
    y: pageHeight - 33,
    maxWidthMm: 86,
    fontSizePt: 11,
    color: [248, 247, 243],
    font: 'times',
    style: 'italic',
    align: 'center',
  });

  // Wavy lines + Golden Scissors
  doc.setDrawColor(214, 166, 75);
  doc.setLineWidth(0.35);
  doc.line(54, pageHeight - 25.5, 95, pageHeight - 25.5);
  doc.line(pageWidth - 95, pageHeight - 25.5, pageWidth - 54, pageHeight - 25.5);
  drawGoldScissors(doc, pageWidth / 2, pageHeight - 25.5);

  // Bottom bar: [Actual Shop Name] | Measure • Manage • Grow
  const taglineText = lang === 'ur' ? t('ur', 'tagline') : 'Measure • Manage • Grow';
  const footerBrand = `${shopDisplayName}  |  ${taglineText}`;
  drawSmartText(doc, {
    text: footerBrand,
    x: pageWidth / 2,
    y: pageHeight - 13.5,
    maxWidthMm: 168,
    fontSizePt: 9.5,
    color: [244, 198, 94],
    font: 'helvetica',
    style: 'normal',
    align: 'center',
  });
}

function drawTopBrandingHeader(
  doc: jsPDF,
  shop: ShopProfile,
  brandSymbolDataUrl: string | null
): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const lang = shop.language;
  const rtl = lang === 'ur';
  const gold: [number, number, number] = [244, 198, 94];
  const goldWarm: [number, number, number] = [214, 166, 75];
  const white: [number, number, number] = [248, 247, 243];
  const mutedWhite: [number, number, number] = [199, 203, 212];

  const brandCenterX = rtl ? 152 : 56;
  const shopCenterX = rtl ? 56 : 152;

  // Vertical center divider
  doc.setDrawColor(...goldWarm);
  doc.setLineWidth(0.35);
  doc.line(105, 13, 105, 45);

  // 1. TailorMate Logo Side
  if (brandSymbolDataUrl) {
    try {
      doc.addImage(brandSymbolDataUrl, 'PNG', brandCenterX - 11.5, 11.5, 23, 15.4);
    } catch {
      drawVectorSewingMachineFallback(doc, brandCenterX, 18, 1.0);
    }
  } else {
    drawVectorSewingMachineFallback(doc, brandCenterX, 18, 1.0);
  }

  // Two-tone wordmark: Tailor (white) + Mate (gold)
  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  const wTailor = doc.getTextWidth('Tailor');
  const wMate = doc.getTextWidth('Mate');
  const wordStartX = brandCenterX - (wTailor + wMate) / 2;
  doc.setTextColor(...white);
  doc.text('Tailor', wordStartX, 34.5);
  doc.setTextColor(...gold);
  doc.text('Mate', wordStartX + wTailor, 34.5);

  // Tagline below wordmark
  drawSmartText(doc, {
    text: rtl ? t('ur', 'tagline') : 'Measure • Manage • Grow',
    x: brandCenterX,
    y: 40.5,
    maxWidthMm: 78,
    fontSizePt: 8,
    color: gold,
    font: 'helvetica',
    style: 'normal',
    align: 'center',
  });

  // 2. Actual Saved Shop Branding Side
  const shopNameDisplay = shop.shopName.trim() || 'TailorMate Studio';
  const shopLogoSize = 11.5;
  let shopTextY = 23.5;

  if (shop.logoDataUrl) {
    try {
      const fmt = detectImageFormat(shop.logoDataUrl);
      doc.setDrawColor(...gold);
      doc.setLineWidth(0.45);
      doc.circle(shopCenterX, 16.5, shopLogoSize / 2 + 0.5, 'S');
      doc.addImage(
        shop.logoDataUrl,
        fmt,
        shopCenterX - shopLogoSize / 2,
        16.5 - shopLogoSize / 2,
        shopLogoSize,
        shopLogoSize
      );
      shopTextY = 29;
    } catch {
      shopTextY = 23.5;
    }
  }

  const nameFontSize = shopNameDisplay.length > 22 ? 14.5 : shopNameDisplay.length > 15 ? 17 : 20;
  drawSmartText(doc, {
    text: shopNameDisplay,
    x: shopCenterX,
    y: shopTextY,
    maxWidthMm: 86,
    fontSizePt: nameFontSize,
    color: gold,
    font: 'times',
    style: 'bolditalic',
    align: 'center',
  });

  const subtitleText =
    shop.pdfTagline.trim() ||
    (rtl ? t('ur', 'premiumTailoringService') : 'Premium Tailoring Services');
  drawSmartText(doc, {
    text: subtitleText,
    x: shopCenterX,
    y: shopTextY + 6.8,
    maxWidthMm: 86,
    fontSizePt: 9.5,
    color: white,
    font: 'times',
    style: 'italic',
    align: 'center',
  });

  const contactBits = [shop.phone, shop.address].filter(Boolean).join('  •  ');
  if (contactBits) {
    drawSmartText(doc, {
      text: contactBits,
      x: shopCenterX,
      y: shopTextY + 11.8,
      maxWidthMm: 86,
      fontSizePt: 7.2,
      color: mutedWhite,
      font: 'helvetica',
      style: 'normal',
      align: 'center',
    });
  }

  // Ornate gold filigree flourish below shop name
  const flourishY = shop.logoDataUrl ? 43.2 : 39.5;
  doc.setDrawColor(...goldWarm);
  doc.setLineWidth(0.3);
  doc.line(shopCenterX - 30, flourishY, shopCenterX - 4, flourishY);
  doc.line(shopCenterX + 4, flourishY, shopCenterX + 30, flourishY);
  doc.setFillColor(...gold);
  doc.triangle(shopCenterX, flourishY - 1.4, shopCenterX + 1.4, flourishY, shopCenterX, flourishY + 1.4, 'F');
  doc.triangle(shopCenterX, flourishY - 1.4, shopCenterX - 1.4, flourishY, shopCenterX, flourishY + 1.4, 'F');

  // Double decorative horizontal lines flanking Measurement Report title plaque
  const titleY = 50;
  const plaqueX = 56;
  const plaqueW = 98;
  const plaqueH = 11.2;

  doc.setDrawColor(...goldWarm);
  doc.setLineWidth(0.45);
  doc.line(13, titleY + 4.8, plaqueX - 3, titleY + 4.8);
  doc.line(plaqueX + plaqueW + 3, titleY + 4.8, pageWidth - 13, titleY + 4.8);
  doc.setLineWidth(0.25);
  doc.line(16, titleY + 6.5, plaqueX - 3, titleY + 6.5);
  doc.line(plaqueX + plaqueW + 3, titleY + 6.5, pageWidth - 16, titleY + 6.5);

  doc.setFillColor(8, 22, 48);
  doc.setDrawColor(...gold);
  doc.setLineWidth(0.55);
  doc.roundedRect(plaqueX, titleY, plaqueW, plaqueH, 2.5, 2.5, 'FD');

  // Small decorative corner diamond accents on plaque edges
  doc.setFillColor(...gold);
  doc.circle(plaqueX, titleY + plaqueH / 2, 0.9, 'F');
  doc.circle(plaqueX + plaqueW, titleY + plaqueH / 2, 0.9, 'F');

  drawSmartText(doc, {
    text: rtl ? t('ur', 'measurementReportTitle') : 'Measurement Report',
    x: pageWidth / 2,
    y: titleY + 7.5,
    maxWidthMm: plaqueW - 10,
    fontSizePt: 15,
    color: gold,
    font: 'times',
    style: 'bold',
    align: 'center',
  });
}

function drawMeasurementsTableHeader(
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  rtl: boolean,
  continued = false
): number {
  const gold: [number, number, number] = [244, 198, 94];
  const goldWarm: [number, number, number] = [214, 166, 75];
  const white: [number, number, number] = [248, 247, 243];

  const titleText = rtl
    ? continued
      ? `${t('ur', 'measurementsDetailsHeading')} (جاری)`
      : t('ur', 'measurementsDetailsHeading')
    : continued
      ? 'Measurements Details (Continued)'
      : 'Measurements Details';

  // Icon + Heading
  if (rtl) {
    drawRulerIcon(doc, x + width - 11, y + 3.8);
    drawSmartText(doc, {
      text: titleText,
      x: x + width - 14,
      y: y + 6.7,
      maxWidthMm: width - 20,
      fontSizePt: 11.5,
      color: white,
      font: 'times',
      style: 'bold',
      align: 'right',
    });
  } else {
    drawRulerIcon(doc, x + 5, y + 3.8);
    drawSmartText(doc, {
      text: titleText,
      x: x + 15,
      y: y + 6.7,
      maxWidthMm: width - 20,
      fontSizePt: 11.5,
      color: white,
      font: 'times',
      style: 'bold',
      align: 'left',
    });
  }

  // Separator line below heading
  doc.setDrawColor(...goldWarm);
  doc.setLineWidth(0.3);
  doc.line(x + 2, y + 9.5, x + width - 2, y + 9.5);

  // Two-column header bar: Measurement | Size
  const colSplitX = rtl ? x + width * 0.42 : x + width * 0.58;
  const subY = y + 9.5;
  const subH = 8.2;

  doc.setDrawColor(...goldWarm);
  doc.setLineWidth(0.35);
  doc.line(x + 2, subY + subH, x + width - 2, subY + subH);
  doc.line(colSplitX, subY + 0.5, colSplitX, subY + subH);

  const measureHeader = rtl ? t('ur', 'measurementCol') : 'Measurement';
  const sizeHeader = rtl ? t('ur', 'sizeCol') : 'Size';

  if (rtl) {
    drawSmartText(doc, {
      text: measureHeader,
      x: colSplitX + (x + width - colSplitX) / 2,
      y: subY + 5.6,
      maxWidthMm: x + width - colSplitX - 4,
      fontSizePt: 10,
      color: gold,
      font: 'times',
      style: 'bold',
      align: 'center',
    });
    drawSmartText(doc, {
      text: sizeHeader,
      x: x + (colSplitX - x) / 2,
      y: subY + 5.6,
      maxWidthMm: colSplitX - x - 4,
      fontSizePt: 10,
      color: gold,
      font: 'times',
      style: 'bold',
      align: 'center',
    });
  } else {
    drawSmartText(doc, {
      text: measureHeader,
      x: x + (colSplitX - x) / 2,
      y: subY + 5.6,
      maxWidthMm: colSplitX - x - 4,
      fontSizePt: 10,
      color: gold,
      font: 'times',
      style: 'bold',
      align: 'center',
    });
    drawSmartText(doc, {
      text: sizeHeader,
      x: colSplitX + (x + width - colSplitX) / 2,
      y: subY + 5.6,
      maxWidthMm: x + width - colSplitX - 4,
      fontSizePt: 10,
      color: gold,
      font: 'times',
      style: 'bold',
      align: 'center',
    });
  }

  return subY + subH;
}

export function buildPdfFileName(customer: Customer, record: MeasurementRecord): string {
  const safeCustomer = customer.fullName.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'Customer';
  const safeGarment = record.garmentNameEn.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'Garment';
  const datePart = record.createdAt.slice(0, 10);
  return `${safeCustomer}_${safeGarment}_v${record.version}_${datePart}.pdf`;
}

export async function generateMeasurementPdfBytes(params: {
  shop: ShopProfile;
  customer: Customer;
  record: MeasurementRecord;
  displayUnit: MeasurementUnit;
}): Promise<Uint8Array> {
  const { shop, customer, record, displayUnit } = params;
  await ensureFontsReady();

  const rtl = shop.language === 'ur';
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const gold: [number, number, number] = [244, 198, 94];
  const goldWarm: [number, number, number] = [214, 166, 75];
  const white: [number, number, number] = [248, 247, 243];
  const mutedWhite: [number, number, number] = [199, 203, 212];

  const [brandSymbolDataUrl, garmentImgDataUrl] = await Promise.all([
    loadImageAsDataUrl(BUNDLED_IMAGES.brandSymbol),
    (() => {
      const url = getGarmentImage(record.imageKey);
      return url ? loadImageAsDataUrl(url) : Promise.resolve(null);
    })(),
  ]);

  // ---------------- PAGE 1 ----------------
  drawLuxuryPageBackgroundAndBorder(doc);
  drawTopBrandingHeader(doc, shop, brandSymbolDataUrl);

  // Customer Information Strip (y = 64 .. 89)
  const custTopY = 66;
  const formattedDate = new Date(record.createdAt).toLocaleDateString(
    rtl ? 'en-GB' : 'en-US',
    { day: '2-digit', month: 'short', year: 'numeric' }
  );
  const garmentLabel = rtl ? record.garmentNameUr || record.garmentNameEn : record.garmentNameEn;
  const garmentDisplay = `${garmentLabel} (v${record.version})`;

  const avatarCx = rtl ? 185 : 23.5;
  const avatarCy = 76.5;
  const avatarR = 8.8;

  if (customer.avatarDataUrl) {
    try {
      const fmt = detectImageFormat(customer.avatarDataUrl);
      doc.setDrawColor(...gold);
      doc.setLineWidth(0.55);
      doc.circle(avatarCx, avatarCy, avatarR + 0.4, 'S');
      doc.addImage(
        customer.avatarDataUrl,
        fmt,
        avatarCx - avatarR,
        avatarCy - avatarR,
        avatarR * 2,
        avatarR * 2
      );
    } catch {
      drawCustomerAvatarFallback(doc, avatarCx, avatarCy, avatarR);
    }
  } else {
    drawCustomerAvatarFallback(doc, avatarCx, avatarCy, avatarR);
  }

  // Customer Info Rows
  const custRows: Array<{ label: string; value: string }> = [
    {
      label: rtl ? t('ur', 'customerName') : 'Customer Name',
      value: customer.fullName,
    },
    {
      label: rtl ? t('ur', 'phoneNumber') : 'Phone Number',
      value: customer.phone || '—',
    },
  ];
  if (customer.address && customer.address.trim().length > 0) {
    custRows.push({
      label: rtl ? t('ur', 'customerAddress') : 'Address',
      value: customer.address.trim(),
    });
  }

  let rowY = custRows.length === 2 ? custTopY + 5 : custTopY + 2.5;
  for (const row of custRows) {
    if (rtl) {
      drawSmartText(doc, {
        text: row.label,
        x: 171,
        y: rowY,
        maxWidthMm: 30,
        fontSizePt: 9,
        color: gold,
        style: 'bold',
        align: 'right',
      });
      drawSmartText(doc, {
        text: `: ${row.value}`,
        x: 140,
        y: rowY,
        maxWidthMm: 54,
        fontSizePt: 9,
        color: white,
        align: 'right',
      });
    } else {
      drawSmartText(doc, {
        text: row.label,
        x: 36,
        y: rowY,
        maxWidthMm: 29,
        fontSizePt: 9,
        color: gold,
        style: 'bold',
        align: 'left',
      });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...gold);
      doc.text(':', 66, rowY);
      drawSmartText(doc, {
        text: row.value,
        x: 69,
        y: rowY,
        maxWidthMm: 52,
        fontSizePt: 9,
        color: white,
        align: 'left',
      });
    }
    rowY += 6.2;
  }

  // Vertical divider inside customer strip
  const custSplitX = rtl ? 82 : 124;
  doc.setDrawColor(...goldWarm);
  doc.setLineWidth(0.3);
  doc.line(custSplitX, 66.5, custSplitX, 86);

  // Right side (or Left in RTL): Date & Garment Type
  if (rtl) {
    drawCalendarIcon(doc, 73, 68.5);
    drawSmartText(doc, {
      text: `${t('ur', 'dateLabel')} :`,
      x: 70,
      y: 72,
      maxWidthMm: 22,
      fontSizePt: 9,
      color: gold,
      style: 'bold',
      align: 'right',
    });
    drawSmartText(doc, {
      text: formattedDate,
      x: 47,
      y: 72,
      maxWidthMm: 32,
      fontSizePt: 9,
      color: white,
      align: 'right',
    });

    drawGarmentMiniIcon(doc, 73, 77.5);
    drawSmartText(doc, {
      text: `${t('ur', 'garmentTypeLabel')} :`,
      x: 70,
      y: 81,
      maxWidthMm: 24,
      fontSizePt: 9,
      color: gold,
      style: 'bold',
      align: 'right',
    });
    drawSmartText(doc, {
      text: garmentDisplay,
      x: 45,
      y: 81,
      maxWidthMm: 32,
      fontSizePt: 8.8,
      color: white,
      align: 'right',
    });
  } else {
    drawCalendarIcon(doc, 128, 68.5);
    drawSmartText(doc, {
      text: 'Date',
      x: 134.5,
      y: 72,
      maxWidthMm: 22,
      fontSizePt: 9,
      color: gold,
      style: 'bold',
      align: 'left',
    });
    doc.setTextColor(...gold);
    doc.text(':', 157, 72);
    drawSmartText(doc, {
      text: formattedDate,
      x: 160,
      y: 72,
      maxWidthMm: 35,
      fontSizePt: 9,
      color: white,
      align: 'left',
    });

    drawGarmentMiniIcon(doc, 128, 77.5);
    drawSmartText(doc, {
      text: 'Garment Type',
      x: 134.5,
      y: 81,
      maxWidthMm: 23,
      fontSizePt: 9,
      color: gold,
      style: 'bold',
      align: 'left',
    });
    doc.setTextColor(...gold);
    doc.text(':', 157, 81);
    drawSmartText(doc, {
      text: garmentDisplay,
      x: 160,
      y: 81,
      maxWidthMm: 36,
      fontSizePt: 8.8,
      color: white,
      align: 'left',
    });
  }

  // Horizontal diamond-centered gold divider
  doc.setDrawColor(...goldWarm);
  doc.setLineWidth(0.35);
  doc.line(13, 91, 102, 91);
  doc.line(108, 91, pageWidth - 13, 91);
  doc.setFillColor(...gold);
  doc.triangle(105, 89.3, 106.7, 91, 105, 92.7, 'F');
  doc.triangle(105, 89.3, 103.3, 91, 105, 92.7, 'F');

  // ---------------- TWO-COLUMN MAIN AREA (Garment Illustration + Measurements Table) ----------------
  const mainTopY = 96.5;
  const garmentCardX = rtl ? 128 : 13.5;
  const garmentCardW = 68.5;
  const garmentCardH = 112;

  const tableX = rtl ? 13.5 : 86;
  const tableW = 110.5;

  // Draw Left/Right Garment Illustration Card
  doc.setFillColor(11, 20, 36);
  doc.setDrawColor(...gold);
  doc.setLineWidth(0.55);
  doc.roundedRect(garmentCardX, mainTopY, garmentCardW, garmentCardH, 3, 3, 'FD');

  if (garmentImgDataUrl) {
    try {
      const nat = await getImageNaturalSize(garmentImgDataUrl);
      const innerPad = 1.6;
      const boxW = garmentCardW - innerPad * 2;
      const boxH = garmentCardH - innerPad * 2;
      let drawW = boxW;
      let drawH = boxH;
      if (nat && nat.width > 0 && nat.height > 0) {
        const boxAspect = boxW / boxH;
        const imgAspect = nat.width / nat.height;
        if (imgAspect > boxAspect) {
          drawH = boxH;
          drawW = boxH * imgAspect;
        } else {
          drawW = boxW;
          drawH = boxW / imgAspect;
        }
        // Center fit cleanly without overflowing frame
        const fitScale = Math.min(boxW / drawW, boxH / drawH);
        drawW *= fitScale;
        drawH *= fitScale;
      }
      const imgX = garmentCardX + (garmentCardW - drawW) / 2;
      const imgY = mainTopY + (garmentCardH - drawH) / 2;
      doc.addImage(garmentImgDataUrl, detectImageFormat(garmentImgDataUrl), imgX, imgY, drawW, drawH);
      // Inner subtle gold border around image
      doc.setDrawColor(...goldWarm);
      doc.setLineWidth(0.3);
      doc.roundedRect(garmentCardX + 1.2, mainTopY + 1.2, garmentCardW - 2.4, garmentCardH - 2.4, 2.2, 2.2, 'S');
    } catch {
      drawSmartText(doc, {
        text: garmentLabel,
        x: garmentCardX + garmentCardW / 2,
        y: mainTopY + garmentCardH / 2,
        maxWidthMm: garmentCardW - 10,
        fontSizePt: 13,
        color: gold,
        font: 'times',
        style: 'bold',
        align: 'center',
      });
    }
  } else {
    // Clean tailored bespoke placeholder for custom garment without photo
    const cx = garmentCardX + garmentCardW / 2;
    const cy = mainTopY + garmentCardH / 2 - 8;
    doc.setDrawColor(...goldWarm);
    doc.setLineWidth(0.45);
    doc.circle(cx, cy, 18, 'S');
    doc.setDrawColor(...gold);
    doc.line(cx - 10, cy - 12, cx - 3, cy - 15);
    doc.line(cx + 10, cy - 12, cx + 3, cy - 15);
    doc.roundedRect(cx - 9, cy - 12, 18, 25, 2, 2, 'S');
    drawSmartText(doc, {
      text: garmentLabel,
      x: cx,
      y: mainTopY + garmentCardH / 2 + 24,
      maxWidthMm: garmentCardW - 12,
      fontSizePt: 12.5,
      color: gold,
      font: 'times',
      style: 'bold',
      align: 'center',
    });
    drawSmartText(doc, {
      text: rtl ? 'حسبِ ضرورت پیمائش' : 'Bespoke Pattern',
      x: cx,
      y: mainTopY + garmentCardH / 2 + 31,
      maxWidthMm: garmentCardW - 12,
      fontSizePt: 8.5,
      color: mutedWhite,
      align: 'center',
    });
  }

  // Measurements Table (Page 1 capacity = max 9 rows to stay flush with garment card & leave room for Notes + Signature)
  const MAX_PAGE_1_ROWS = 9;
  const page1Items = record.items.slice(0, MAX_PAGE_1_ROWS);
  const remainingItems = record.items.slice(MAX_PAGE_1_ROWS);

  const page1RowH = page1Items.length <= 7 ? 10.6 : 9.2;
  const headerTotalH = 17.7;
  const page1TableH = Math.max(garmentCardH, headerTotalH + page1Items.length * page1RowH + 3);

  doc.setFillColor(11, 20, 36);
  doc.setDrawColor(...gold);
  doc.setLineWidth(0.55);
  doc.roundedRect(tableX, mainTopY, tableW, page1TableH, 3, 3, 'FD');

  let cursorY = drawMeasurementsTableHeader(doc, tableX, mainTopY, tableW, rtl, false);
  const colSplitX = rtl ? tableX + tableW * 0.42 : tableX + tableW * 0.58;

  for (let i = 0; i < page1Items.length; i++) {
    const item = page1Items[i];
    const dual = formatDualUnit(item.valueInInches, displayUnit);
    const labelText = rtl ? item.labelUr || item.labelEn : item.labelEn;
    const sizeText = dual.primary;

    if (i > 0) {
      doc.setDrawColor(214, 166, 75);
      doc.setLineWidth(0.2);
      doc.line(tableX + 3, cursorY, tableX + tableW - 3, cursorY);
    }
    doc.setDrawColor(214, 166, 75);
    doc.setLineWidth(0.25);
    doc.line(colSplitX, cursorY, colSplitX, cursorY + page1RowH);

    const textY = cursorY + page1RowH * 0.64;
    if (rtl) {
      drawSmartText(doc, {
        text: labelText,
        x: colSplitX + (tableX + tableW - colSplitX) / 2,
        y: textY,
        maxWidthMm: tableX + tableW - colSplitX - 5,
        fontSizePt: 9.8,
        color: white,
        font: 'times',
        style: 'normal',
        align: 'center',
      });
      doc.setFont('times', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(...white);
      doc.text(sizeText, tableX + (colSplitX - tableX) / 2, textY, { align: 'center' });
    } else {
      drawSmartText(doc, {
        text: labelText,
        x: tableX + (colSplitX - tableX) / 2,
        y: textY,
        maxWidthMm: colSplitX - tableX - 5,
        fontSizePt: 9.8,
        color: white,
        font: 'times',
        style: 'normal',
        align: 'center',
      });
      doc.setFont('times', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(...white);
      doc.text(sizeText, colSplitX + (tableX + tableW - colSplitX) / 2, textY, { align: 'center' });
    }

    cursorY += page1RowH;
  }

  // ---------------- CONTINUATION PAGES IF > 9 ROWS ----------------
  let lastPageBottomY = mainTopY + page1TableH;
  if (remainingItems.length > 0) {
    drawLuxuryFooter(doc, shop);
    let idx = 0;
    const contRowH = 9.5;
    while (idx < remainingItems.length) {
      doc.addPage();
      drawLuxuryPageBackgroundAndBorder(doc);

      // Compact continuation header
      const contHeaderText = rtl
        ? `${shop.shopName.trim() || 'TailorMate'} — ${t('ur', 'measurementReportTitle')} (${customer.fullName})`
        : `${shop.shopName.trim() || 'TailorMate Studio'}  •  Measurement Report — ${customer.fullName}`;
      drawSmartText(doc, {
        text: contHeaderText,
        x: pageWidth / 2,
        y: 19,
        maxWidthMm: pageWidth - 36,
        fontSizePt: 11.5,
        color: gold,
        font: 'times',
        style: 'bold',
        align: 'center',
      });
      doc.setDrawColor(...goldWarm);
      doc.setLineWidth(0.35);
      doc.line(14, 24, pageWidth - 14, 24);

      const contTableX = 14;
      const contTableW = pageWidth - 28;
      const contTableY = 30;
      const maxTableBottom = pageHeight - 86;
      const rowsPerPage = Math.floor((maxTableBottom - contTableY - 18) / contRowH);
      const chunk = remainingItems.slice(idx, idx + Math.max(1, rowsPerPage));
      idx += chunk.length;

      const contTableH = 18 + chunk.length * contRowH + 3;
      doc.setFillColor(11, 20, 36);
      doc.setDrawColor(...gold);
      doc.setLineWidth(0.55);
      doc.roundedRect(contTableX, contTableY, contTableW, contTableH, 3, 3, 'FD');

      let cy = drawMeasurementsTableHeader(doc, contTableX, contTableY, contTableW, rtl, true);
      const cSplitX = rtl ? contTableX + contTableW * 0.4 : contTableX + contTableW * 0.6;

      for (let r = 0; r < chunk.length; r++) {
        const item = chunk[r];
        const dual = formatDualUnit(item.valueInInches, displayUnit);
        const labelText = rtl ? item.labelUr || item.labelEn : item.labelEn;

        if (r > 0) {
          doc.setDrawColor(214, 166, 75);
          doc.setLineWidth(0.2);
          doc.line(contTableX + 3, cy, contTableX + contTableW - 3, cy);
        }
        doc.setDrawColor(214, 166, 75);
        doc.setLineWidth(0.25);
        doc.line(cSplitX, cy, cSplitX, cy + contRowH);

        const ty = cy + contRowH * 0.64;
        if (rtl) {
          drawSmartText(doc, {
            text: labelText,
            x: cSplitX + (contTableX + contTableW - cSplitX) / 2,
            y: ty,
            maxWidthMm: contTableX + contTableW - cSplitX - 8,
            fontSizePt: 10,
            color: white,
            font: 'times',
            align: 'center',
          });
          doc.setFont('times', 'normal');
          doc.setFontSize(10);
          doc.setTextColor(...white);
          doc.text(dual.primary, contTableX + (cSplitX - contTableX) / 2, ty, { align: 'center' });
        } else {
          drawSmartText(doc, {
            text: labelText,
            x: contTableX + (cSplitX - contTableX) / 2,
            y: ty,
            maxWidthMm: cSplitX - contTableX - 8,
            fontSizePt: 10,
            color: white,
            font: 'times',
            align: 'center',
          });
          doc.setFont('times', 'normal');
          doc.setFontSize(10);
          doc.setTextColor(...white);
          doc.text(dual.primary, cSplitX + (contTableX + contTableW - cSplitX) / 2, ty, {
            align: 'center',
          });
        }
        cy += contRowH;
      }

      lastPageBottomY = contTableY + contTableH;
      if (idx < remainingItems.length) {
        drawLuxuryFooter(doc, shop);
      }
    }
  }

  // ---------------- NOTES BOX & AUTHORIZED SIGNATURE ----------------
  const noteParts = [record.notes.trim(), customer.notes.trim()].filter(Boolean);
  const uniqueNotes = Array.from(new Set(noteParts));
  const combinedNotes = uniqueNotes.join('\n');

  let wrappedNoteLines: string[] = [];
  if (combinedNotes) {
    if (hasArabicScript(combinedNotes)) {
      wrappedNoteLines = combinedNotes.split(/\r?\n/).filter(Boolean);
    } else {
      doc.setFont('times', 'italic');
      doc.setFontSize(9.2);
      wrappedNoteLines = doc.splitTextToSize(combinedNotes, 94) as string[];
    }
  }

  const estimatedNotesHeight = combinedNotes
    ? Math.max(27, 13 + wrappedNoteLines.length * 4.7)
    : 0;

  let bottomSectionY = Math.max(lastPageBottomY + 7, 215);
  const neededBottomH = Math.max(28, estimatedNotesHeight);
  if (bottomSectionY + neededBottomH > pageHeight - 40) {
    drawLuxuryFooter(doc, shop);
    doc.addPage();
    drawLuxuryPageBackgroundAndBorder(doc);
    bottomSectionY = 26;
  }

  // Notes Box (Left side in EN, Right side in UR)
  if (combinedNotes) {
    const notesBoxX = rtl ? 90 : 13.5;
    const notesBoxW = 106.5;
    const notesBoxH = Math.min(pageHeight - 42 - bottomSectionY, Math.max(27, estimatedNotesHeight));

    doc.setFillColor(11, 20, 36);
    doc.setDrawColor(...gold);
    doc.setLineWidth(0.5);
    doc.roundedRect(notesBoxX, bottomSectionY, notesBoxW, notesBoxH, 2.5, 2.5, 'FD');

    if (rtl) {
      drawNoteDocIcon(doc, notesBoxX + notesBoxW - 9, bottomSectionY + 3.2);
      drawSmartText(doc, {
        text: t('ur', 'notesHeading'),
        x: notesBoxX + notesBoxW - 12,
        y: bottomSectionY + 6.9,
        maxWidthMm: 40,
        fontSizePt: 10.5,
        color: gold,
        font: 'times',
        style: 'bold',
        align: 'right',
      });
    } else {
      drawNoteDocIcon(doc, notesBoxX + 4.5, bottomSectionY + 3.2);
      drawSmartText(doc, {
        text: 'Notes',
        x: notesBoxX + 11,
        y: bottomSectionY + 6.9,
        maxWidthMm: 40,
        fontSizePt: 10.5,
        color: gold,
        font: 'times',
        style: 'bold',
        align: 'left',
      });
    }

    doc.setDrawColor(...goldWarm);
    doc.setLineWidth(0.25);
    doc.line(notesBoxX + 4, bottomSectionY + 9.6, notesBoxX + notesBoxW - 4, bottomSectionY + 9.6);

    if (hasArabicScript(combinedNotes)) {
      drawSmartText(doc, {
        text: combinedNotes,
        x: rtl ? notesBoxX + notesBoxW - 5 : notesBoxX + 5,
        y: bottomSectionY + 15.5,
        maxWidthMm: notesBoxW - 10,
        fontSizePt: 9,
        color: white,
        font: 'times',
        style: 'italic',
        align: rtl ? 'right' : 'left',
      });
    } else {
      doc.setFont('times', 'italic');
      doc.setFontSize(9.2);
      doc.setTextColor(...white);
      const maxFitLines = Math.max(2, Math.floor((notesBoxH - 12) / 4.4));
      doc.text(wrappedNoteLines.slice(0, maxFitLines), notesBoxX + 5, bottomSectionY + 15, {
        lineHeightFactor: 1.35,
      });
    }
  }

  // Authorized Signature Block (Lower-Right in EN, Lower-Left in UR)
  const sigX = rtl ? 16 : 129;
  const sigW = 65;
  const sigLineY = bottomSectionY + 20;

  if (shop.signatureDataUrl) {
    try {
      const nat = await getImageNaturalSize(shop.signatureDataUrl);
      const maxSigW = 48;
      const maxSigH = 14;
      let sW = maxSigW;
      let sH = maxSigH;
      if (nat && nat.width > 0 && nat.height > 0) {
        const scale = Math.min(maxSigW / nat.width, maxSigH / nat.height);
        sW = nat.width * scale;
        sH = nat.height * scale;
      }
      doc.addImage(
        shop.signatureDataUrl,
        detectImageFormat(shop.signatureDataUrl),
        sigX + (sigW - sW) / 2,
        sigLineY - sH - 2,
        sW,
        sH
      );
    } catch {
      // Leave clean blank space above line if signature image fails to decode
    }
  }

  doc.setDrawColor(...goldWarm);
  doc.setLineWidth(0.45);
  doc.line(sigX, sigLineY, sigX + sigW, sigLineY);

  drawSmartText(doc, {
    text: rtl ? t('ur', 'authorizedSignature') : 'Authorized Signature',
    x: sigX + sigW / 2,
    y: sigLineY + 5.5,
    maxWidthMm: sigW,
    fontSizePt: 9.5,
    color: gold,
    font: 'times',
    style: 'normal',
    align: 'center',
  });

  // Draw Footer on the final page
  drawLuxuryFooter(doc, shop);

  const arrayBuffer = doc.output('arraybuffer');
  return new Uint8Array(arrayBuffer);
}
