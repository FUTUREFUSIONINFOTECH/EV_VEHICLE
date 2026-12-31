import { jsPDF } from 'jspdf';
import {
  APP_NAME,
  APP_TAGLINE,
  COMPANY_EMAIL,
  COMPANY_EMAIL_HREF,
  COMPANY_LOGO_URL,
  COMPANY_NAME,
  COMPANY_PHONE_DISPLAY,
  COMPANY_PHONE_HREF,
  COMPANY_WEBSITE_DISPLAY,
  COMPANY_WEBSITE_URL,
} from '../../data/branding';
import { Order, PurchaseRecord, ShopBranch } from '../../types/cyclehub';

interface ReportPayload {
  branchLabel: string;
  orders: Order[];
  purchases: PurchaseRecord[];
  branches: ShopBranch[];
}

function loadImageAsDataUrl(src: string): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 240;
        canvas.height = img.naturalHeight || 80;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(null);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        resolve({
          dataUrl: canvas.toDataURL('image/jpeg', 0.92),
          width: canvas.width,
          height: canvas.height,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function downloadBusinessReportPdf({ branchLabel, orders, purchases, branches }: ReportPayload) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const fmt = (n: number) => `Rs. ${Math.round(n).toLocaleString('en-IN')}`;
  const companyLogo = await loadImageAsDataUrl(COMPANY_LOGO_URL);

  const totalSales = orders.reduce((s, o) => s + o.total, 0);
  const onlineSales = orders.filter((o) => o.channel !== 'POS').reduce((s, o) => s + o.total, 0);
  const offlineSales = orders.filter((o) => o.channel === 'POS').reduce((s, o) => s + o.total, 0);
  const totalPurchases = purchases.reduce((s, p) => s + p.totalCost, 0);
  const totalCogs = orders.reduce(
    (s, o) => s + o.items.reduce((is, item) => is + item.costPrice * item.qty, 0),
    0
  );
  const grossProfit = Math.max(0, totalSales - totalCogs);

  // Header Band
  doc.setFillColor(15, 95, 60);
  doc.rect(0, 0, pageWidth, 82, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(`${APP_NAME} — Sales & Purchase Report`, 40, 40);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`${APP_TAGLINE}   |   Scope: ${branchLabel}   |   Generated: ${new Date().toLocaleString('en-IN')}`, 40, 61);

  // KPI Summary Strip
  doc.setTextColor(20, 28, 23);
  let y = 112;
  const kpis = [
    ['Total Sales', fmt(totalSales)],
    ['Total Purchases', fmt(totalPurchases)],
    ['Online Sales', fmt(onlineSales)],
    ['Offline POS Sales', fmt(offlineSales)],
    ['Est. Gross Profit', fmt(grossProfit)],
  ];
  const cardW = (pageWidth - 80 - 32) / 5;
  kpis.forEach(([label, val], i) => {
    const x = 40 + i * (cardW + 8);
    doc.setFillColor(244, 246, 244);
    doc.roundedRect(x, y, cardW, 50, 6, 6, 'F');
    doc.setFontSize(8);
    doc.setTextColor(82, 96, 86);
    doc.text(label, x + 8, y + 18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(20, 28, 23);
    doc.text(val, x + 8, y + 36);
    doc.setFont('helvetica', 'normal');
  });

  // Branch Performance Table
  y = 188;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Branch Performance Summary', 40, y);
  y += 14;
  doc.setFillColor(235, 239, 236);
  doc.rect(40, y, pageWidth - 80, 22, 'F');
  doc.setFontSize(9);
  doc.text('Branch', 48, y + 14);
  doc.text('Online', 250, y + 14);
  doc.text('Offline POS', 330, y + 14);
  doc.text('Purchases', 420, y + 14);
  doc.text('Total Sales', 500, y + 14);
  y += 22;

  doc.setFont('helvetica', 'normal');
  branches.forEach((b) => {
    const brOrders = orders.filter((o) => o.branchId === b.id);
    const brOn = brOrders.filter((o) => o.channel !== 'POS').reduce((s, o) => s + o.total, 0);
    const brOff = brOrders.filter((o) => o.channel === 'POS').reduce((s, o) => s + o.total, 0);
    const brPur = purchases.filter((p) => p.branchId === b.id).reduce((s, p) => s + p.totalCost, 0);
    doc.text(`${b.name} (${b.city})`, 48, y + 14);
    doc.text(fmt(brOn), 250, y + 14);
    doc.text(fmt(brOff), 330, y + 14);
    doc.text(fmt(brPur), 420, y + 14);
    doc.text(fmt(brOn + brOff), 500, y + 14);
    doc.setDrawColor(225, 230, 226);
    doc.line(40, y + 20, pageWidth - 40, y + 20);
    y += 21;
  });

  // Purchases Ledger
  y += 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Recent Supplier Purchases (Procurements)', 40, y);
  y += 14;
  doc.setFillColor(235, 239, 236);
  doc.rect(40, y, pageWidth - 80, 22, 'F');
  doc.setFontSize(8.5);
  doc.text('Invoice', 48, y + 14);
  doc.text('Supplier', 120, y + 14);
  doc.text('Product', 255, y + 14);
  doc.text('Qty', 425, y + 14);
  doc.text('Status', 455, y + 14);
  doc.text('Total', 505, y + 14);
  y += 22;

  doc.setFont('helvetica', 'normal');
  purchases.slice(0, 10).forEach((p) => {
    if (y > 740) {
      doc.addPage();
      y = 50;
    }
    doc.text(p.invoiceNumber, 48, y + 14);
    doc.text(p.supplierName.slice(0, 24), 120, y + 14);
    doc.text(p.productTitle.slice(0, 28), 255, y + 14);
    doc.text(String(p.qty), 425, y + 14);
    doc.text(p.paymentStatus.slice(0, 8), 455, y + 14);
    doc.text(fmt(p.totalCost), 505, y + 14);
    doc.setDrawColor(225, 230, 226);
    doc.line(40, y + 20, pageWidth - 40, y + 20);
    y += 21;
  });

  // Sales Ledger
  y += 24;
  if (y > 650) {
    doc.addPage();
    y = 50;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Sales Orders (Online & Offline POS)', 40, y);
  y += 14;
  doc.setFillColor(235, 239, 236);
  doc.rect(40, y, pageWidth - 80, 22, 'F');
  doc.setFontSize(8.5);
  doc.text('Order ID', 48, y + 14);
  doc.text('Customer', 115, y + 14);
  doc.text('Branch', 225, y + 14);
  doc.text('Channel', 345, y + 14);
  doc.text('Status', 415, y + 14);
  doc.text('Total', 500, y + 14);
  y += 22;

  doc.setFont('helvetica', 'normal');
  orders.slice(0, 14).forEach((o) => {
    if (y > 740) {
      doc.addPage();
      y = 50;
    }
    doc.text(o.id, 48, y + 14);
    doc.text(o.customerName.slice(0, 18), 115, y + 14);
    doc.text(o.branchName.slice(0, 20), 225, y + 14);
    doc.text(o.channel, 345, y + 14);
    doc.text(o.status, 415, y + 14);
    doc.text(fmt(o.total), 500, y + 14);
    doc.setDrawColor(225, 230, 226);
    doc.line(40, y + 20, pageWidth - 40, y + 20);
    y += 21;
  });

  // Footer with Future Fusion Info Tech logo + clickable contact links
  const footerLineY = 782;
  doc.setDrawColor(215, 222, 218);
  doc.line(40, footerLineY, pageWidth - 40, footerLineY);

  let textStartX = 40;
  if (companyLogo) {
    const targetH = 26;
    const targetW = Math.min(90, (companyLogo.width / companyLogo.height) * targetH);
    doc.addImage(companyLogo.dataUrl, 'JPEG', 40, footerLineY + 10, targetW, targetH);
    textStartX = 40 + targetW + 10;
  }

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text(`Powered by ${COMPANY_NAME}`, textStartX, footerLineY + 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(15, 95, 60);
  const phoneTxt = COMPANY_PHONE_DISPLAY;
  doc.textWithLink(phoneTxt, textStartX, footerLineY + 32, { url: COMPANY_PHONE_HREF });
  const phoneEndX = textStartX + doc.getTextWidth(phoneTxt) + 12;
  doc.setTextColor(130, 140, 134);
  doc.text('|', phoneEndX - 7, footerLineY + 32);

  doc.setTextColor(15, 95, 60);
  doc.textWithLink(COMPANY_EMAIL, phoneEndX, footerLineY + 32, { url: COMPANY_EMAIL_HREF });
  const emailEndX = phoneEndX + doc.getTextWidth(COMPANY_EMAIL) + 12;
  doc.setTextColor(130, 140, 134);
  doc.text('|', emailEndX - 7, footerLineY + 32);

  doc.setTextColor(15, 95, 60);
  doc.textWithLink(COMPANY_WEBSITE_DISPLAY, emailEndX, footerLineY + 32, { url: COMPANY_WEBSITE_URL });

  doc.save(`E-VEHICLES_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
}
