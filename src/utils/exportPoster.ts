import { CATEGORY_MAP, FONT_PAIRING_MAP, TEMPLATE_MAP } from '../data/templates';
import type { PriceList } from '../types/pricelist';
import { formatIDR } from './pricelistLogic';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const imgRatio = img.width / img.height;
  const targetRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export async function exportPriceListPosterPng(priceList: PriceList): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const template = TEMPLATE_MAP[priceList.templateId];
  const font = FONT_PAIRING_MAP[priceList.fontPairingId];
  const category = CATEGORY_MAP[priceList.category];
  const accent = priceList.accentOverride || template.accent;

  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas tidak tersedia di browser ini.');

  // Canvas background
  ctx.fillStyle = template.bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle editorial border frame
  ctx.strokeStyle = template.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 44, width - 88, height - 88);

  // Top studio meta line
  ctx.fillStyle = template.inkMuted;
  ctx.textAlign = 'center';
  ctx.font = `500 22px ${font.bodyFont}`;
  ctx.fillText(
    `${priceList.studioName}  ·  ${priceList.seasonLabel}`.trim(),
    width / 2,
    118,
  );

  // Editorial display title
  ctx.fillStyle = template.ink;
  ctx.font = `${font.displayStyle === 'italic' ? 'italic ' : ''}500 84px ${font.displayFont}`;
  const titleLines = wrapText(ctx, priceList.title, width - 180, 2);
  let cursorY = 224;
  titleLines.forEach((line) => {
    ctx.fillText(line, width / 2, cursorY);
    cursorY += 90;
  });

  // Subtitle
  ctx.fillStyle = template.inkMuted;
  ctx.font = `400 26px ${font.bodyFont}`;
  const subLines = wrapText(ctx, priceList.subtitle || category.label, width - 220, 2);
  cursorY -= 26;
  subLines.forEach((line) => {
    ctx.fillText(line, width / 2, cursorY);
    cursorY += 38;
  });

  // Cover photo frame
  const photoX = 110;
  const photoY = Math.max(365, cursorY + 18);
  const photoW = width - 220;
  const photoH = 650;
  const cover = await loadImage(priceList.coverImage);
  if (cover) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(photoX, photoY, photoW, photoH);
    ctx.clip();
    drawCoverImage(ctx, cover, photoX, photoY, photoW, photoH);
    ctx.restore();
  } else {
    ctx.fillStyle = template.surfaceMuted;
    ctx.fillRect(photoX, photoY, photoW, photoH);
    ctx.fillStyle = template.inkMuted;
    ctx.font = `italic 48px ${font.displayFont}`;
    ctx.fillText(category.label, width / 2, photoY + photoH / 2);
  }

  // Packages list (top 3 for crisp vertical story readability)
  const visiblePackages = priceList.packages.slice(0, 3);
  let pkgY = photoY + photoH + 92;

  ctx.textAlign = 'left';
  ctx.fillStyle = template.inkMuted;
  ctx.font = `500 20px ${font.bodyFont}`;
  ctx.fillText('Pilihan Paket', photoX, pkgY - 34);

  // Hairline rule
  ctx.strokeStyle = template.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(photoX, pkgY - 12);
  ctx.lineTo(photoX + photoW, pkgY - 12);
  ctx.stroke();

  visiblePackages.forEach((pkg, idx) => {
    const rowTop = pkgY + 32;
    ctx.textAlign = 'left';
    ctx.fillStyle = template.ink;
    ctx.font = `500 40px ${font.displayFont}`;
    ctx.fillText(pkg.name, photoX, rowTop);

    ctx.textAlign = 'right';
    ctx.fillStyle = pkg.featured ? accent : template.ink;
    ctx.font = `600 34px ${font.bodyFont}`;
    ctx.fillText(formatIDR(pkg.price), photoX + photoW, rowTop);

    ctx.textAlign = 'left';
    ctx.fillStyle = template.inkMuted;
    ctx.font = `400 22px ${font.bodyFont}`;
    const meta = [pkg.duration, pkg.subtitle].filter(Boolean).join('  ·  ');
    const metaLines = wrapText(ctx, meta, photoW - 20, 1);
    ctx.fillText(metaLines[0] ?? '', photoX, rowTop + 36);

    const previewDeliverables = pkg.deliverables.slice(0, 2).join('  ·  ');
    if (previewDeliverables) {
      ctx.font = `400 20px ${font.bodyFont}`;
      const dLines = wrapText(ctx, previewDeliverables, photoW - 20, 1);
      ctx.fillText(dLines[0] ?? '', photoX, rowTop + 68);
    }

    pkgY += 144;
    if (idx < visiblePackages.length - 1) {
      ctx.strokeStyle = template.border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(photoX, pkgY - 18);
      ctx.lineTo(photoX + photoW, pkgY - 18);
      ctx.stroke();
    }
  });

  // Footer contact strip
  const footerY = height - 118;
  ctx.strokeStyle = template.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(photoX, footerY - 58);
  ctx.lineTo(photoX + photoW, footerY - 58);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = template.ink;
  ctx.font = `500 24px ${font.bodyFont}`;
  const contactParts = [priceList.location, priceList.instagram, priceList.whatsapp ? `WA ${priceList.whatsapp}` : ''].filter(Boolean);
  ctx.fillText(contactParts.join('  ·  '), width / 2, footerY);

  const safeSlug = priceList.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'pricelist';
  const dataUrl = canvas.toDataURL('image/png', 0.95);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${safeSlug}-story.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
