import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppBookingUrl,
  calculateEstimatedTotal,
  decodeSharePayload,
  duplicatePriceList,
  encodeSharePayload,
  filterPriceLists,
  formatIDR,
  getLowestPackagePrice,
  isValidImageUrl,
  normalizeWhatsAppNumber,
  validatePriceList,
} from './pricelistLogic';
import { SEED_PRICELISTS } from '../data/presets';

test('formatIDR formats Indonesian Rupiah cleanly with dot separators', () => {
  assert.equal(formatIDR(0), 'Rp 0');
  assert.equal(formatIDR(550000), 'Rp 550.000');
  assert.equal(formatIDR(7500000), 'Rp 7.500.000');
  assert.equal(formatIDR(12500000.4), 'Rp 12.500.000');
  assert.equal(formatIDR(-1000), 'Rp 0');
});

test('normalizeWhatsAppNumber handles local 08, +62, and formatted inputs', () => {
  assert.equal(normalizeWhatsAppNumber('0812-3456-7890'), '6281234567890');
  assert.equal(normalizeWhatsAppNumber('+62 812 3456 7890'), '6281234567890');
  assert.equal(normalizeWhatsAppNumber('81234567890'), '6281234567890');
  assert.equal(normalizeWhatsAppNumber(''), '');
});

test('calculateEstimatedTotal sums package and selected addons accurately', () => {
  const pl = SEED_PRICELISTS[0];
  const pkg = pl.packages[1]; // 7_500_000
  const addons = [pl.addons[0], pl.addons[2]]; // 750_000 + 1_500_000
  assert.equal(calculateEstimatedTotal(pkg, addons), 9750000);
  assert.equal(calculateEstimatedTotal(null, addons), 2250000);
});

test('buildWhatsAppBookingUrl embeds studio, selected package, and total', () => {
  const pl = SEED_PRICELISTS[0];
  const pkg = pl.packages[1];
  const url = buildWhatsAppBookingUrl(pl, pkg, [pl.addons[0]]);
  assert.ok(url.startsWith('https://wa.me/6281234567890?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes(pl.studioName));
  assert.ok(decoded.includes(pkg.name));
  assert.ok(decoded.includes('Rp 8.250.000'));
});

test('encodeSharePayload and decodeSharePayload roundtrip price list accurately', () => {
  const original = SEED_PRICELISTS[0];
  const { token, strippedCustomImage } = encodeSharePayload(original);
  assert.equal(strippedCustomImage, false);
  const decoded = decodeSharePayload(`#p=${token}`);
  assert.ok(decoded !== null);
  assert.equal(decoded?.id, original.id);
  assert.equal(decoded?.title, original.title);
  assert.equal(decoded?.packages.length, original.packages.length);
  assert.equal(decoded?.packages[1].price, original.packages[1].price);
});

test('encodeSharePayload strips oversized inline data URLs cleanly', () => {
  const oversized = {
    ...SEED_PRICELISTS[0],
    coverImage: `data:image/jpeg;base64,${'A'.repeat(5000)}`,
  };
  const { token, strippedCustomImage } = encodeSharePayload(oversized, {
    fallbackCoverImage: '/fallback.jpg',
  });
  assert.equal(strippedCustomImage, true);
  const decoded = decodeSharePayload(token);
  assert.equal(decoded?.coverImage, '/fallback.jpg');
});

test('decodeSharePayload safely rejects invalid or corrupted tokens', () => {
  assert.equal(decodeSharePayload(''), null);
  assert.equal(decodeSharePayload('#p=not-a-valid-payload'), null);
  assert.equal(decodeSharePayload('abc'), null);
});

test('validatePriceList flags missing fields and invalid WA number', () => {
  const valid = validatePriceList(SEED_PRICELISTS[0]);
  assert.equal(valid.valid, true);

  const invalid = validatePriceList({
    ...SEED_PRICELISTS[0],
    studioName: '   ',
    title: '',
    whatsapp: '123',
    packages: [],
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.studioName);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.whatsapp);
  assert.ok(invalid.errors.packages);
});

test('filterPriceLists filters by category and search query', () => {
  const all = filterPriceLists(SEED_PRICELISTS, 'all', '');
  assert.equal(all.length, SEED_PRICELISTS.length);

  const wisuda = filterPriceLists(SEED_PRICELISTS, 'wisuda', '');
  assert.equal(wisuda.length, 1);
  assert.equal(wisuda[0].category, 'wisuda');

  const search = filterPriceLists(SEED_PRICELISTS, 'all', 'aqiqah');
  assert.equal(search.length, 1);
  assert.equal(search[0].id, 'aqiqah-oat');
});

test('duplicatePriceList clones deeply with fresh IDs', () => {
  const src = SEED_PRICELISTS[0];
  const copy = duplicatePriceList(src, 'clone-1');
  assert.equal(copy.id, 'clone-1');
  assert.ok(copy.title.includes('(Salinan)'));
  copy.packages[0].name = 'Changed';
  assert.notEqual(src.packages[0].name, 'Changed');
});

test('getLowestPackagePrice returns minimum package price', () => {
  assert.equal(getLowestPackagePrice(SEED_PRICELISTS[0]), 3800000);
  assert.equal(getLowestPackagePrice({ ...SEED_PRICELISTS[0], packages: [] }), 0);
});

test('isValidImageUrl accepts safe web, root-relative, and image data URLs only', () => {
  assert.equal(isValidImageUrl('https://example.com/photo.jpg'), true);
  assert.equal(isValidImageUrl('http://example.com/photo.jpg'), true);
  assert.equal(isValidImageUrl('/src/assets/images/sample.jpg'), true);
  assert.equal(isValidImageUrl('data:image/jpeg;base64,abc'), true);
  assert.equal(isValidImageUrl('javascript:alert(1)'), false);
  assert.equal(isValidImageUrl('   '), false);
});

test('encodeSharePayload strips oversized inline package gallery images and counts them', () => {
  const withGallery = {
    ...SEED_PRICELISTS[0],
    packages: [
      {
        ...SEED_PRICELISTS[0].packages[0],
        gallery: [
          { id: 'ok-1', url: '/src/assets/images/sample.jpg', caption: 'OK' },
          { id: 'big-1', url: `data:image/jpeg;base64,${'B'.repeat(2500)}`, caption: 'Big' },
        ],
      },
    ],
  };
  const { token, strippedGalleryCount } = encodeSharePayload(withGallery);
  assert.equal(strippedGalleryCount, 1);
  const decoded = decodeSharePayload(token);
  assert.equal(decoded?.packages[0].gallery?.length, 1);
  assert.equal(decoded?.packages[0].gallery?.[0].id, 'ok-1');
});

test('duplicatePriceList clones package gallery photos independently', () => {
  const src = {
    ...SEED_PRICELISTS[0],
    packages: [
      {
        ...SEED_PRICELISTS[0].packages[0],
        gallery: [{ id: 'g1', url: '/a.jpg', caption: 'First' }],
      },
    ],
  };
  const copy = duplicatePriceList(src, 'clone-g');
  assert.equal(copy.packages[0].gallery?.length, 1);
  assert.notEqual(copy.packages[0].gallery?.[0].id, 'g1');
  if (copy.packages[0].gallery) {
    copy.packages[0].gallery[0].caption = 'Edited';
  }
  assert.equal(src.packages[0].gallery?.[0].caption, 'First');
});
