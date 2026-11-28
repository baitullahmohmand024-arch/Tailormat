import { jsPDF } from 'jspdf';
import { getGarmentImage } from '../constants/assets';
import { Customer, MeasurementRecord, MeasurementUnit, ShopProfile } from '../types/models';
import { formatDualUnit } from '../utils/units';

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
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Colors matching TailorMate Deep Navy & Warm Gold branding
  const navy: [number, number, number] = [11, 20, 36];
  const midnight: [number, number, number] = [16, 28, 48];
  const gold: [number, number, number] = [214, 166, 75];
  const ivory: [number, number, number] = [248, 247, 243];
  const muted: [number, number, number] = [100, 110, 128];

  // Clean White Background
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Outer Luxury Border Frame
  doc.setDrawColor(...navy);
  doc.setLineWidth(0.7);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
  doc.setDrawColor(...gold);
  doc.setLineWidth(0.4);
  doc.rect(12.2, 12.2, pageWidth - 24.4, pageHeight - 24.4);

  // Top Header Navy Banner
  doc.setFillColor(...navy);
  doc.rect(12.2, 12.2, pageWidth - 24.4, 34, 'F');

  // Optional Shop Logo inside Header
  let textStartX = pageWidth / 2;
  let alignCenter = true;
  if (shop.logoDataUrl) {
    try {
      doc.addImage(shop.logoDataUrl, 'PNG', 18, 17, 24, 24);
      textStartX = 48;
      alignCenter = false;
    } catch {
      // Ignore malformed logo gracefully
    }
  }

  doc.setTextColor(...gold);
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.text((shop.shopName || 'TAILORMATE STUDIO').toUpperCase(), textStartX, 26, {
    align: alignCenter ? 'center' : 'left',
  });

  doc.setTextColor(248, 247, 243);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(shop.pdfTagline || 'Premium Tailoring Service', textStartX, 32.5, {
    align: alignCenter ? 'center' : 'left',
  });

  const contactBits = [shop.ownerName, shop.phone, shop.address].filter(Boolean).join('  |  ');
  if (contactBits) {
    doc.setTextColor(210, 215, 224);
    doc.setFontSize(8.5);
    doc.text(contactBits, textStartX, 39, {
      align: alignCenter ? 'center' : 'left',
    });
  }

  // Gold Accent Rule below header
  doc.setDrawColor(...gold);
  doc.setLineWidth(1.1);
  doc.line(12.2, 46.2, pageWidth - 12.2, 46.2);

  // Customer & Garment Summary Strip + Garment Image
  const garmentImgUrl = getGarmentImage(record.imageKey);
  const garmentImgData = garmentImgUrl ? await loadImageAsDataUrl(garmentImgUrl) : null;

  let contentTopY = 54;
  const infoBoxX = garmentImgData ? 62 : 18;
  const infoBoxW = garmentImgData ? pageWidth - 80 : pageWidth - 36;

  if (garmentImgData) {
    doc.setFillColor(...ivory);
    doc.setDrawColor(225, 222, 214);
    doc.setLineWidth(0.3);
    doc.roundedRect(18, contentTopY, 38, 50, 2, 2, 'FD');
    try {
      doc.addImage(garmentImgData, 'JPEG', 19.5, contentTopY + 1.5, 35, 47);
    } catch {
      // Fallback safely if image decoding fails
    }
  }

  doc.setFillColor(...ivory);
  doc.setDrawColor(225, 222, 214);
  doc.setLineWidth(0.3);
  doc.roundedRect(infoBoxX, contentTopY, infoBoxW, 50, 2, 2, 'FD');

  doc.setTextColor(...navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Customer & Order Details', infoBoxX + 6, contentTopY + 9);

  doc.setDrawColor(...gold);
  doc.setLineWidth(0.5);
  doc.line(infoBoxX + 6, contentTopY + 12, infoBoxX + 56, contentTopY + 12);

  const formattedDate = new Date(record.createdAt).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const detailRows: Array<[string, string]> = [
    ['Customer Name', customer.fullName],
    ['Phone Number', customer.phone || '—'],
    ['Garment Type', `${record.garmentNameEn} (v${record.version})`],
    ['Date Recorded', formattedDate],
    ['Primary Unit', displayUnit === 'in' ? 'Inches (in)' : 'Centimeters (cm)'],
  ];

  let detailY = contentTopY + 19;
  doc.setFontSize(9.5);
  for (const [label, val] of detailRows) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...muted);
    doc.text(`${label}:`, infoBoxX + 6, detailY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...navy);
    doc.text(val, infoBoxX + 40, detailY);
    detailY += 6.2;
  }

  // Measurements Table
  let tableY = contentTopY + 58;
  doc.setTextColor(...navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Garment Measurements', 18, tableY);

  tableY += 4;
  const tableWidth = pageWidth - 36;
  const col1X = 18;
  const col2X = 104;
  const col3X = 150;

  // Table Header
  doc.setFillColor(...midnight);
  doc.rect(col1X, tableY, tableWidth, 9, 'F');
  doc.setTextColor(...gold);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('Measurement Field', col1X + 4, tableY + 6);
  doc.text(displayUnit === 'in' ? 'Inches (Primary)' : 'Centimeters (Primary)', col2X, tableY + 6);
  doc.text(displayUnit === 'in' ? 'Metric (cm)' : 'Imperial (in)', col3X, tableY + 6);
  tableY += 9;

  doc.setFontSize(9.5);
  const rowHeight = 8;
  for (let i = 0; i < record.items.length; i++) {
    if (tableY + rowHeight > pageHeight - 36) {
      doc.addPage();
      tableY = 20;
    }
    const item = record.items[i];
    const dual = formatDualUnit(item.valueInInches, displayUnit);

    if (i % 2 === 0) {
      doc.setFillColor(...ivory);
      doc.rect(col1X, tableY, tableWidth, rowHeight, 'F');
    }
    doc.setDrawColor(232, 229, 222);
    doc.setLineWidth(0.2);
    doc.line(col1X, tableY + rowHeight, col1X + tableWidth, tableY + rowHeight);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...navy);
    doc.text(item.labelEn, col1X + 4, tableY + 5.5);

    doc.setFont('courier', 'bold');
    doc.setTextColor(...navy);
    doc.text(dual.primary, col2X, tableY + 5.5);

    doc.setFont('courier', 'normal');
    doc.setTextColor(...muted);
    doc.text(dual.secondary, col3X, tableY + 5.5);

    tableY += rowHeight;
  }

  // Optional Tailor Notes
  const combinedNotes = [record.notes, customer.notes].filter(Boolean).join(' • ');
  if (combinedNotes && tableY + 24 < pageHeight - 28) {
    tableY += 6;
    doc.setFillColor(...ivory);
    doc.setDrawColor(...gold);
    doc.setLineWidth(0.3);
    doc.roundedRect(18, tableY, tableWidth, 18, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...navy);
    doc.text('Tailoring Notes:', 22, tableY + 6);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...muted);
    const wrapped = doc.splitTextToSize(combinedNotes, tableWidth - 10);
    doc.text(wrapped.slice(0, 2), 22, tableY + 11.5);
  }

  // Footer
  doc.setDrawColor(...gold);
  doc.setLineWidth(0.6);
  doc.line(18, pageHeight - 24, pageWidth - 18, pageHeight - 24);
  doc.setFont('times', 'italic');
  doc.setFontSize(11);
  doc.setTextColor(...navy);
  doc.text(`Thank you for choosing ${shop.shopName || 'TailorMate'}`, pageWidth / 2, pageHeight - 17, {
    align: 'center',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...muted);
  doc.text('TailorMate • Measure • Manage • Grow', pageWidth / 2, pageHeight - 12.5, {
    align: 'center',
  });

  const arrayBuffer = doc.output('arraybuffer');
  return new Uint8Array(arrayBuffer);
}
