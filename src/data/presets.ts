import type { CategoryId, PriceList, TemplateId } from '../types/pricelist';
import { CATEGORY_MAP, COVER_IMAGES, TEMPLATE_MAP } from './templates';

const DEFAULT_STUDIO = {
  studioName: 'Ruang Kala Studio',
  studioTagline: 'Visual storytelling that stays timeless',
  location: 'Bandung & Jakarta',
  instagram: '@ruangkala.studio',
  whatsapp: '6281234567890',
};

const NOW_ISO = '2026-12-19T08:00:00.000Z';

export const SEED_PRICELISTS: PriceList[] = [
  {
    id: 'wedding-2026',
    category: 'wedding',
    templateId: 'editorial-silk',
    fontPairingId: 'cormorant-jakarta',
    title: 'Wedding Guide',
    subtitle: 'Merangkai hari paling bermakna dengan rasa yang tenang dan abadi.',
    seasonLabel: 'Rate Card 2026 / 2027',
    ...DEFAULT_STUDIO,
    coverImage: COVER_IMAGES.wedding,
    introNote:
      'Setiap pernikahan memiliki ritme dan keintiman yang berbeda. Kami mendokumentasikan momen apa adanya—tanpa arahan kaku—agar setiap foto kembali menghidupkan hangatnya hari Anda bertahun-tahun kemudian.',
    packages: [
      {
        id: 'pkg-w-1',
        name: 'Intimate Akad',
        subtitle: 'Untuk akad sakral bersama keluarga terdekat',
        price: 3800000,
        duration: '4 Jam Liputan',
        featured: false,
        deliverables: [
          '1 Lead Photographer + 1 Assistant',
          '150+ foto pilihan color-graded',
          'Private online gallery (aktif 6 bulan)',
          'Flashdisk kayu eksklusif + 20 cetak 4R',
          'Preview 20 foto dalam 48 jam',
        ],
        gallery: [
          { id: 'gw-1', url: COVER_IMAGES.wedding, caption: 'Potret window light akad' },
          { id: 'gw-2', url: COVER_IMAGES.tunangan, caption: 'Detail buket & cincin' },
        ],
      },
      {
        id: 'pkg-w-2',
        name: 'Full Day Story',
        subtitle: 'Pilihan favorit untuk akad hingga resepsi',
        price: 7500000,
        originalPrice: 8500000,
        duration: '8 Jam Liputan',
        featured: true,
        deliverables: [
          '2 Photographers (Main & Candid)',
          '1 Videographer cinematic highlight',
          '350+ foto pilihan color-graded',
          'Video highlight 3–4 menit + 1 reel vertikal',
          'Album hardbook editorial 20x30 cm (30 hal.)',
          'Preview 30 foto dalam 24 jam',
        ],
        gallery: [
          { id: 'gw-3', url: COVER_IMAGES.wedding, caption: 'Bridal portrait editorial' },
          { id: 'gw-4', url: COVER_IMAGES.prewedding, caption: 'Golden hour couple walk' },
          { id: 'gw-5', url: COVER_IMAGES.tunangan, caption: 'Momen intim tukar cincin' },
        ],
      },
      {
        id: 'pkg-w-3',
        name: 'Heirloom Suite',
        subtitle: 'Dokumentasi lengkap pagi hingga malam',
        price: 12500000,
        duration: '12 Jam Liputan',
        featured: false,
        deliverables: [
          '2 Photographers + 2 Videographers',
          'Full dokumentasi persiapan, akad, & resepsi',
          '500+ foto pilihan color-graded',
          'Film pendek 5–7 menit + teaser 60 detik',
          '2 Album linen box + 2 cetak kanvas 40x60 cm',
          'Same-day edit reel untuk diputar di acara',
        ],
      },
    ],
    addons: [
      { id: 'ad-w-1', name: 'Tambahan Jam Liputan', price: 750000, unit: 'per jam' },
      { id: 'ad-w-2', name: 'Extra Photographer', price: 1800000, unit: 'per sesi' },
      { id: 'ad-w-3', name: 'Drone Aerial Coverage', price: 1500000, unit: 'per hari' },
      { id: 'ad-w-4', name: 'Cetak Album Orang Tua', price: 1200000, unit: 'per buku' },
      { id: 'ad-w-5', name: 'Analog 35mm Film Roll (36 exp)', price: 650000, unit: 'per roll' },
    ],
    bookingSteps: [
      { id: 'bs-w-1', title: 'Pilih Paket & Cek Tanggal', detail: 'Kirimkan tanggal dan lokasi acara melalui WhatsApp.' },
      { id: 'bs-w-2', title: 'Kunci Jadwal dengan DP 30%', detail: 'Tanggal resmi diblokir setelah tanda jadi diterima.' },
      { id: 'bs-w-3', title: 'Briefing & Moodboard', detail: 'Sesi ngobrol santai H-14 untuk menyelaraskan referensi.' },
      { id: 'bs-w-4', title: 'Hari H & Pengiriman Galeri', detail: 'Preview cepat 24–48 jam, hasil lengkap 14–21 hari kerja.' },
    ],
    faqs: [
      {
        id: 'faq-w-1',
        question: 'Apakah sudah termasuk transportasi ke luar kota?',
        answer: 'Free transport untuk area Bandung dan Jakarta. Di luar area tersebut akan disesuaikan dengan estimasi perjalanan dan akomodasi tim.',
      },
      {
        id: 'faq-w-2',
        question: 'Bagaimana skema pembayaran?',
        answer: 'DP 30% untuk mengamankan tanggal, pelunasan 70% dilakukan paling lambat H-3 sebelum hari acara.',
      },
      {
        id: 'faq-w-3',
        question: 'Apakah semua file mentah (raw) diberikan?',
        answer: 'Kami mengirimkan seluruh foto terbaik hasil kurasi dan color grading profesional. File mentah tidak termasuk untuk menjaga konsistensi warna studio.',
      },
    ],
    terms: [
      'Booking dianggap sah setelah DP sebesar 30% terkonfirmasi.',
      'Perubahan jadwal diperbolehkan maksimal 1 kali selama tanggal baru tersedia.',
      'DP tidak dapat dikembalikan apabila terjadi pembatalan sepihak dari klien.',
      'Hak publikasi portofolio dapat dikecualikan atas permintaan khusus klien.',
    ],
    showEstimator: true,
    updatedAt: NOW_ISO,
  },
  {
    id: 'prewed-editorial',
    category: 'prewedding',
    templateId: 'noir-film',
    fontPairingId: 'bodoni-manrope',
    title: 'Prewedding Edition',
    subtitle: 'Potret sinematik penuh karakter dalam cahaya senja maupun studio minimalis.',
    seasonLabel: 'Editorial Series 2026',
    ...DEFAULT_STUDIO,
    coverImage: COVER_IMAGES.prewedding,
    introNote:
      'Kami merancang sesi prewedding yang terasa seperti kencan santai, bukan pemotretan kaku. Mulai dari arahan wardrobe hingga pemilihan jam cahaya terbaik.',
    packages: [
      {
        id: 'pkg-p-1',
        name: 'Minimal Studio',
        subtitle: 'Clean editorial portrait di studio pilihan',
        price: 2200000,
        duration: '2,5 Jam Sesi',
        featured: false,
        deliverables: [
          '1 Photographer + Creative Direction',
          'Maksimal 2 konsep outfit',
          '60+ foto pilihan color-graded',
          '10 foto fine retouching',
          'Private online gallery',
        ],
      },
      {
        id: 'pkg-p-2',
        name: 'Golden Hour Escape',
        subtitle: 'Sesi outdoor favorit di alam terbuka',
        price: 3900000,
        originalPrice: 4400000,
        duration: '5 Jam Sesi',
        featured: true,
        deliverables: [
          '1 Photographer + 1 Assistant',
          '1 Cinematic Reel 45–60 detik',
          '120+ foto pilihan color-graded',
          '25 foto fine retouching',
          '1 Cetak bingkai kayu 40x60 cm',
          'Panduan wardrobe & moodboard personal',
        ],
        gallery: [
          { id: 'gp-1', url: COVER_IMAGES.prewedding, caption: 'Savana senja Portra tone' },
          { id: 'gp-2', url: COVER_IMAGES.wedding, caption: 'Editorial indoor cahaya lembut' },
        ],
      },
      {
        id: 'pkg-p-3',
        name: 'Two-Chapter Story',
        subtitle: 'Gabungan outdoor + indoor atau 2 lokasi',
        price: 6200000,
        duration: '8 Jam Sesi',
        featured: false,
        deliverables: [
          '2 Photographers + 1 Videographer',
          '2 lokasi berbeda dalam 1 hari',
          '200+ foto color-graded + 1 roll 35mm',
          'Short film 2 menit + invitation teaser',
          'Album magazine softcover 24 halaman',
        ],
      },
    ],
    addons: [
      { id: 'ad-p-1', name: 'MUA & Hairdo Prewedding', price: 1400000, unit: 'per sesi' },
      { id: 'ad-p-2', name: 'Tambahan Roll Analog 35mm', price: 550000, unit: 'per roll' },
      { id: 'ad-p-3', name: 'Express Editing 48 Jam', price: 500000, unit: 'flat' },
      { id: 'ad-p-4', name: 'Cetak Kanvas Gallery Wrap', price: 650000, unit: 'per buah' },
    ],
    bookingSteps: [
      { id: 'bs-p-1', title: 'Konsultasi Konsep', detail: 'Bagikan referensi warna dan suasana impian Anda.' },
      { id: 'bs-p-2', title: 'Lock Tanggal & Lokasi', detail: 'DP 30% untuk mengamankan jadwal fotografer.' },
      { id: 'bs-p-3', title: 'Pemotretan Santai', detail: 'Kami pandu setiap pose agar terasa natural.' },
      { id: 'bs-p-4', title: 'Kurasi & Cetak', detail: 'Galeri digital selesai dalam 7–10 hari kerja.' },
    ],
    faqs: [
      {
        id: 'faq-p-1',
        question: 'Apakah harga sudah termasuk izin lokasi atau sewa studio?',
        answer: 'Biaya sewa studio dan tiket masuk lokasi wisata belum termasuk dalam paket dan dapat disesuaikan sesuai lokasi pilihan.',
      },
      {
        id: 'faq-p-2',
        question: 'Boleh dibantu saran baju & warna outfit?',
        answer: 'Tentu saja! Setelah DP, kami kirimkan palette guide dan referensi styling yang cocok dengan lokasi.',
      },
    ],
    terms: [
      'Reschedule akibat cuaca ekstrem outdoor gratis 1 kali.',
      'Keterlambatan lebih dari 30 menit akan mengurangi durasi sesi.',
      'Pelunasan dilakukan sebelum sesi pemotretan berakhir.',
    ],
    showEstimator: true,
    updatedAt: NOW_ISO,
  },
  {
    id: 'tunangan-blush',
    category: 'tunangan',
    templateId: 'blush-atelier',
    fontPairingId: 'greatvibes-cormorant',
    title: 'Engagement Story',
    subtitle: 'Mengabadikan janji pertama dalam kehangatan keluarga dan tawa yang tulus.',
    seasonLabel: 'Lamaran 2026',
    ...DEFAULT_STUDIO,
    coverImage: COVER_IMAGES.tunangan,
    introNote:
      'Lamaran adalah awal dari banyak bab indah berikutnya. Kami fokus menangkap detail cincin, senyum orang tua, serta interaksi manis tanpa mengganggu jalannya acara.',
    packages: [
      {
        id: 'pkg-t-1',
        name: 'Sweet Promise',
        subtitle: 'Intimate home engagement',
        price: 1850000,
        duration: '3 Jam Liputan',
        featured: false,
        deliverables: [
          '1 Photographer',
          '100+ foto color-graded',
          'Private online gallery (3 bulan)',
          '10 foto preview dalam 24 jam',
        ],
      },
      {
        id: 'pkg-t-2',
        name: 'Romantic Keepsake',
        subtitle: 'Foto & video highlight untuk kenangan utuh',
        price: 3150000,
        duration: '4 Jam Liputan',
        featured: true,
        deliverables: [
          '1 Photographer + 1 Videographer',
          '160+ foto pilihan color-graded',
          'Highlight reel vertikal 60–90 detik',
          'Flashdisk kaca eksklusif + 15 cetak 4R',
          'Sesi potret couple singkat seusai acara',
        ],
        gallery: [
          { id: 'gt-1', url: COVER_IMAGES.tunangan, caption: 'Close-up cincin & ranunculus' },
          { id: 'gt-2', url: COVER_IMAGES.wedding, caption: 'Potret berdua seusai prosesi' },
        ],
      },
    ],
    addons: [
      { id: 'ad-t-1', name: 'Tambahan Jam', price: 500000, unit: 'per jam' },
      { id: 'ad-t-2', name: 'Photobook Linen 20x20 cm', price: 850000, unit: 'per buku' },
      { id: 'ad-t-3', name: 'Instant Print 30 lembar (Polaroid style)', price: 450000, unit: 'per set' },
    ],
    bookingSteps: [
      { id: 'bs-t-1', title: 'Cek Ketersediaan', detail: 'Hubungi admin untuk memastikan tanggal luang.' },
      { id: 'bs-t-2', title: 'Booking Fee 30%', detail: 'Slot dikunci seketika setelah konfirmasi.' },
      { id: 'bs-t-3', title: 'Hari Lamaran', detail: 'Tim hadir 30 menit lebih awal untuk detail dekorasi.' },
    ],
    faqs: [
      {
        id: 'faq-t-1',
        question: 'Kapan hasil foto & video selesai?',
        answer: 'Preview foto dikirim dalam 24 jam, seluruh galeri dan reel selesai maksimal 7 hari kerja.',
      },
    ],
    terms: [
      'Harga berlaku untuk area dalam kota.',
      'Tambahan jam liputan dihitung setelah lewat 15 menit dari durasi paket.',
    ],
    showEstimator: true,
    updatedAt: NOW_ISO,
  },
  {
    id: 'aqiqah-oat',
    category: 'aqiqah',
    templateId: 'oat-linen',
    fontPairingId: 'fraunces-dm',
    title: 'Aqiqah & Newborn',
    subtitle: 'Menyimpan lembutnya langkah pertama buah hati dalam warna hangat alami.',
    seasonLabel: 'Baby Series 2026',
    ...DEFAULT_STUDIO,
    coverImage: COVER_IMAGES.aqiqah,
    introNote:
      'Kami menggunakan pencahayaan alami yang ramah untuk mata bayi dan bekerja dengan tempo sabar mengikuti kenyamanan si kecil.',
    packages: [
      {
        id: 'pkg-a-1',
        name: 'Tiny Lullaby',
        subtitle: 'Sesi newborn tenang di rumah Anda',
        price: 1650000,
        duration: '2 Jam Sesi',
        featured: false,
        deliverables: [
          '1 Photographer khusus bayi & keluarga',
          'Home-visit tanpa perlu keluar rumah',
          '60+ foto lembut color-graded',
          'Potret si kecil + foto bersama ayah bunda',
        ],
      },
      {
        id: 'pkg-a-2',
        name: 'Syukuran Aqiqah',
        subtitle: 'Liputan penuh prosesi & potret keluarga besar',
        price: 2650000,
        duration: '4 Jam Liputan',
        featured: true,
        deliverables: [
          '1 Photographer + 1 Videographer reel',
          '140+ foto pilihan color-graded',
          'Highlight video 60 detik untuk dibagikan',
          '20 cetak foto 4R + frame meja minimalis',
          'Online gallery selama 6 bulan',
        ],
      },
    ],
    addons: [
      { id: 'ad-a-1', name: 'Album Mini Baby Memory', price: 700000, unit: 'per buku' },
      { id: 'ad-a-2', name: 'Tambahan Jam Acara', price: 450000, unit: 'per jam' },
      { id: 'ad-a-3', name: 'Properti Wrap & Basket Newborn', price: 350000, unit: 'per set' },
    ],
    bookingSteps: [
      { id: 'bs-a-1', title: 'Pilih Jadwal Fleksibel', detail: 'Tanggal dapat disesuaikan mengikuti kondisi ibu dan bayi.' },
      { id: 'bs-a-2', title: 'Konfirmasi DP', detail: 'Tanda jadi Rp 300.000 untuk mengunci slot.' },
      { id: 'bs-a-3', title: 'Sesi Lembut & Hasil', detail: 'Hasil edit natural dikirim dalam 5–7 hari kerja.' },
    ],
    faqs: [
      {
        id: 'faq-a-1',
        question: 'Apakah aman tanpa lampu flash langsung?',
        answer: 'Ya, kami mengutamakan cahaya jendela alami atau continuous soft light agar tetap nyaman dan aman untuk bayi baru lahir.',
      },
    ],
    terms: [
      'Jeda menyusui atau menenangkan bayi sudah kami perhitungkan dalam sesi.',
      'Revisi minor pencahayaan atau cropping tersedia 1 kali.',
    ],
    showEstimator: true,
    updatedAt: NOW_ISO,
  },
  {
    id: 'family-sage',
    category: 'family',
    templateId: 'sage-botanical',
    fontPairingId: 'playfair-dm',
    title: 'Family & Maternity',
    subtitle: 'Tawa jujur, pelukan hangat, dan kenangan rumah yang tak lekang waktu.',
    seasonLabel: 'Kinship 2026',
    ...DEFAULT_STUDIO,
    coverImage: COVER_IMAGES.family,
    introNote:
      'Anak-anak tumbuh terlalu cepat. Mari abadikan kedekatan keluarga Anda hari ini dengan gaya dokumenter yang ringan, ceria, dan penuh kehangatan.',
    packages: [
      {
        id: 'pkg-f-1',
        name: 'Home Story',
        subtitle: 'Sesi hangat di ruang keluarga sendiri',
        price: 1750000,
        duration: '2 Jam Sesi',
        featured: false,
        deliverables: [
          'Maksimal 5 anggota keluarga',
          '75+ foto candid & pose santai',
          'Online gallery download resolusi penuh',
          'Panduan padu padan warna pakaian',
        ],
      },
      {
        id: 'pkg-f-2',
        name: 'Kinship Full Session',
        subtitle: 'Keluarga besar atau maternity outdoor picnic',
        price: 2950000,
        duration: '3 Jam Sesi',
        featured: true,
        deliverables: [
          'Hingga 12 anggota keluarga',
          '130+ foto pilihan color-graded',
          '1 Short video memory 45 detik',
          '1 Cetak bingkai kayu 30x40 cm',
        ],
      },
    ],
    addons: [
      { id: 'ad-f-1', name: 'Tambahan Anggota Keluarga', price: 150000, unit: 'per orang' },
      { id: 'ad-f-2', name: 'Cetak Bingkai Kayu 40x60 cm', price: 550000, unit: 'per buah' },
    ],
    bookingSteps: [
      { id: 'bs-f-1', title: 'Pilih Hari & Lokasi', detail: 'Tersedia slot pagi dan sore hari.' },
      { id: 'bs-f-2', title: 'DP & Moodboard Outfit', detail: 'Kami kirim palet warna agar foto terlihat serasi.' },
      { id: 'bs-f-3', title: 'Sesi & Download Galeri', detail: 'Semua foto selesai dalam 7 hari kerja.' },
    ],
    faqs: [
      {
        id: 'faq-f-1',
        question: 'Bagaimana kalau anak rewel saat sesi berlangsung?',
        answer: 'Tidak perlu khawatir! Kami tidak memaksa anak berpose—momen bermain alami justru sering jadi foto terbaik.',
      },
    ],
    terms: [
      'Booking dikonfirmasi dengan DP 30%.',
      'Untuk lebih dari 12 orang, disarankan menambah 1 fotografer pendamping.',
    ],
    showEstimator: true,
    updatedAt: NOW_ISO,
  },
  {
    id: 'wisuda-mono',
    category: 'wisuda',
    templateId: 'modern-mono',
    fontPairingId: 'cinzel-jakarta',
    title: 'Graduation 2026',
    subtitle: 'Merayakan kerja keras, tawa sahabat, dan awal babak barumu.',
    seasonLabel: 'Campus Editorial',
    ...DEFAULT_STUDIO,
    coverImage: COVER_IMAGES.wisuda,
    introNote:
      'Potret wisuda tidak harus kaku. Kami menghadirkan arah pose modern, framing arsitektural, dan tone bersih yang pas untuk kenangan maupun feed media sosial.',
    packages: [
      {
        id: 'pkg-g-1',
        name: 'Solo Chapter',
        subtitle: 'Sesi editorial personal 1 wisudawan',
        price: 550000,
        duration: '60 Menit',
        featured: false,
        deliverables: [
          '1 Photographer + pose guide',
          'Unlimited shoot (40+ file edit pilihan)',
          'Tone clean & warm editorial',
          'Google Drive aktif 3 bulan',
        ],
      },
      {
        id: 'pkg-g-2',
        name: 'Family & Pride',
        subtitle: 'Wisudawan bersama orang tua & keluarga',
        price: 890000,
        duration: '90 Menit',
        featured: true,
        deliverables: [
          '1 wisudawan + hingga 6 anggota keluarga',
          '65+ foto pilihan color-graded',
          '10 foto edit prioritas dalam 24 jam',
          '10 cetak 4R matte paper',
        ],
      },
      {
        id: 'pkg-g-3',
        name: 'Bestie Squad',
        subtitle: 'Abadikan kelulusan bareng circle terdekat',
        price: 1200000,
        duration: '2 Jam Sesi',
        featured: false,
        deliverables: [
          'Maksimal 4 wisudawan (hemat patungan!)',
          '90+ foto grup & potret solo masing-masing',
          '1 Reel transition 30 detik',
          'Online gallery cepat & rapi',
        ],
      },
    ],
    addons: [
      { id: 'ad-g-1', name: 'Tambahan Orang / Wisudawan', price: 150000, unit: 'per orang' },
      { id: 'ad-g-2', name: 'Tambahan 30 Menit Sesi', price: 225000, unit: 'per 30 mnt' },
      { id: 'ad-g-3', name: 'Same-Day Express Edit (10 foto)', price: 175000, unit: 'flat' },
    ],
    bookingSteps: [
      { id: 'bs-g-1', title: 'Cek Slot Kampus', detail: 'Kuota dibatasi 3 klien per sesi agar tetap fokus.' },
      { id: 'bs-g-2', title: 'DP Rp 150.000', detail: 'Kunci jam favorit pagi atau golden hour.' },
      { id: 'bs-g-3', title: 'Sesi & Kirim Drive', detail: 'Seluruh foto edit siap dalam 3–5 hari kerja.' },
    ],
    faqs: [
      {
        id: 'faq-g-1',
        question: 'Bisa foto di dalam kampus atau outdoor cafe dekat kampus?',
        answer: 'Sangat bisa! Bisa di area kampus maupun pindah ke spot cafe/taman terdekat dalam durasi sesi.',
      },
    ],
    terms: [
      'Free transport area kampus utama; di luar zona ada tambahan transport ringan.',
      'Pelunasan dilakukan setelah sesi selesai di lokasi.',
    ],
    showEstimator: true,
    updatedAt: NOW_ISO,
  },
];

export function createPriceListFromPreset(
  category: CategoryId,
  templateOverride?: TemplateId,
  customTitle?: string,
  newId?: string,
): PriceList {
  const baseSeed = SEED_PRICELISTS.find((item) => item.category === category) ?? SEED_PRICELISTS[0];
  const categoryMeta = CATEGORY_MAP[category];
  const chosenTemplateId = templateOverride ?? categoryMeta.defaultTemplate;
  const chosenTemplate = TEMPLATE_MAP[chosenTemplateId];
  const uid = newId ?? `pl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  return {
    ...baseSeed,
    id: uid,
    category,
    templateId: chosenTemplateId,
    fontPairingId: chosenTemplate.recommendedFont,
    title: customTitle?.trim() || baseSeed.title,
    coverImage: baseSeed.coverImage || categoryMeta.defaultCover,
    packages: baseSeed.packages.map((pkg, idx) => ({
      ...pkg,
      id: `${uid}-pkg-${idx + 1}`,
      deliverables: [...pkg.deliverables],
      gallery: (pkg.gallery ?? []).map((photo, j) => ({
        ...photo,
        id: `${uid}-pkg-${idx + 1}-ph-${j + 1}`,
      })),
    })),
    addons: baseSeed.addons.map((addon, idx) => ({
      ...addon,
      id: `${uid}-add-${idx + 1}`,
    })),
    bookingSteps: baseSeed.bookingSteps.map((step, idx) => ({
      ...step,
      id: `${uid}-bs-${idx + 1}`,
    })),
    faqs: baseSeed.faqs.map((faq, idx) => ({
      ...faq,
      id: `${uid}-faq-${idx + 1}`,
    })),
    terms: [...baseSeed.terms],
    updatedAt: new Date().toISOString(),
  };
}
