/**
 * Batik Product Data for Janoer Koening (Local Fallback & Shared Constants)
 *
 * Calibrated 4-tier pricing architecture (Rp 465K - Rp 5,85M) backed by
 * docs/brand-market-strategy.md. All images are watermark-free studio photos.
 */

import studioParangTulis from '../assets/images/studio-parang-tulis.jpg';
import studioKawungSogan from '../assets/images/studio-kawung-sogan.jpg';
import studioMegaMendungSilk from '../assets/images/studio-mega-mendung-silk.jpg';
import studioTruntumSidomukti from '../assets/images/studio-truntum-sidomukti.jpg';
import studioSekarJagad from '../assets/images/studio-sekar-jagad.jpg';
import studioShirtTailoredParang from '../assets/images/studio-shirt-tailored-parang.jpg';
import studioOuterKimonoSogan from '../assets/images/studio-outer-kimono-sogan.jpg';
import studioBlazerLerengNoir from '../assets/images/studio-blazer-lereng-noir.jpg';
import studioKainLilitIndigo from '../assets/images/studio-kain-lilit-indigo.jpg';
import lookAtelierCouple from '../assets/images/look-atelier-couple.jpg';
import lookMaleParang from '../assets/images/look-male-parang.jpg';
import lookFemaleSekarKebaya from '../assets/images/look-female-sekar-kebaya.jpg';
import lookBerkainOuter from '../assets/images/look-berkain-outer.jpg';
import lookMaleCoastalIndigo from '../assets/images/look-male-coastal-indigo.jpg';

export const batikCategories = {
  TULIS: 'Batik Tulis',
  CAP: 'Batik Cap',
  PRINTING: 'Batik Printing',
};

export const batikPatterns = {
  PARANG: 'Parang',
  KAWUNG: 'Kawung',
  MEGA_MENDUNG: 'Mega Mendung',
  SEKAR_JAGAD: 'Sekar Jagad',
  TRUNTUM: 'Truntum',
  SIDOMUKTI: 'Sidomukti',
  SOGAN: 'Sogan',
  LERENG: 'Lereng',
};

const products = [
  // TIER 4: ATELIER PRIVATE RESERVE (Batik Tulis Sutra ATBM)
  {
    id: 1,
    name: 'Batik Tulis Sutra ATBM Parang Barong Reserve',
    slug: 'batik-tulis-sutra-parang-barong-reserve',
    price: 5850000,
    category: batikCategories.TULIS,
    pattern: batikPatterns.PARANG,
    images: [studioParangTulis, lookAtelierCouple, lookMaleParang],
    description: 'Edisi Private Reserve di atas Sutra ATBM tenun tangan dengan motif Parang Barong berproporsi besar. Setiap kontur dilukis canting halus oleh perajin senior Solo dengan palet obsidian, soga hangat, dan gading.',
    heritage: 'Parang Barong dahulu dikenakan pada upacara besar keraton sebagai simbol keteguhan jiwa, kebijaksanaan, dan tanggung jawab kepemimpinan.',
    details: 'Sutra ATBM 100%, pewarnaan soga dan indigo alami bertahap, pengerjaan canting 5-6 bulan, tersedia sertifikat asal sentra.',
    sizes: ['M', 'L', 'XL'],
    colors: ['Obsidian Soga', 'Antique Ivory'],
    stock: 6,
    featured: true,
    bestseller: true,
  },
  {
    id: 2,
    name: 'Batik Tulis Sutra ATBM Mega Mendung Cirebon',
    slug: 'batik-tulis-mega-mendung-cirebon',
    price: 4450000,
    category: batikCategories.TULIS,
    pattern: batikPatterns.MEGA_MENDUNG,
    images: [studioMegaMendungSilk, lookMaleCoastalIndigo, lookAtelierCouple],
    description: 'Lembaran sutra Cirebon dengan motif awan berlapis tujuh gradasi indigo. Transisi warna lembut dikerjakan manual sehingga setiap lipatan kain memantulkan kilau sutra yang hidup.',
    heritage: 'Mega Mendung melambangkan ketenangan hati dan pembawa kesejukan. Motif pesisir ini memadukan warisan Jawa dengan pengaruh seni rupa klasik Asia Timur.',
    details: 'Sutra ATBM premium, gradasi manual 7 tingkat warna indigo dan slate, pengerjaan 4 bulan.',
    sizes: ['M', 'L', 'XL'],
    colors: ['Indigo Slate', 'Deep Navy'],
    stock: 6,
    featured: true,
    bestseller: false,
  },
  {
    id: 3,
    name: 'Blazer Struktur Batik Cap Lereng Noir',
    slug: 'batik-cap-blazer-lereng-noir',
    price: 1650000,
    category: batikCategories.CAP,
    pattern: batikPatterns.LERENG,
    images: [studioBlazerLerengNoir, lookBerkainOuter, lookMaleParang],
    description: 'Blazer single-breasted berpotongan tegas dengan motif Lereng monokrom obsidian dan gading hangat. Dirancang untuk ruang rapat eksekutif maupun jamuan malam modern.',
    heritage: 'Garis diagonal Lereng mengajarkan keluwesan sikap dan ketekunan melangkah dalam menghadapi perubahan zaman.',
    details: 'Katun primisima berlapis furing trikot penuh, kancing tanduk gelap, potongan tailored unisex.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Obsidian Ivory', 'Charcoal'],
    stock: 16,
    featured: true,
    bestseller: false,
  },
  {
    id: 4,
    name: 'Outer Kimono Batik Cap Sogan Berkain',
    slug: 'batik-cap-outer-kimono-sogan-berkain',
    price: 1180000,
    category: batikCategories.CAP,
    pattern: batikPatterns.SOGAN,
    images: [studioOuterKimonoSogan, lookBerkainOuter, lookAtelierCouple],
    description: 'Outerwear berpotongan kimono dengan lengan lebar bersih yang dirancang khusus untuk gaya berkain masa kini. Mudah dipadukan dengan atasan linen gading maupun celana tailored.',
    heritage: 'Palet soga dari warna kayu tingi melambangkan kerendahan hati dan kehangatan estetika Jawa yang tetap relevan di ruang urban.',
    details: 'Batik cap tembaga di atas katun primisima halus, tanpa kancing dengan jatuhan bahu rileks, finishing kelim rapi.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Classic Soga', 'Dark Espresso'],
    stock: 18,
    featured: true,
    bestseller: true,
  },
  {
    id: 5,
    name: 'Batik Tulis Sutra ATBM Sidomukti Kencana',
    slug: 'batik-tulis-sutra-sidomukti-prada',
    price: 5250000,
    category: batikCategories.TULIS,
    pattern: batikPatterns.SIDOMUKTI,
    images: [studioTruntumSidomukti, lookFemaleSekarKebaya, lookAtelierCouple],
    description: 'Batik tulis sutra istimewa dengan paduan ornamen Sidomukti dan isen-isen Truntum bernuansa emas kuno, soga pekat, serta krem gading untuk momen sakral.',
    heritage: 'Sidomukti bermakna harapan menuju kemakmuran lahir dan batin, lazim hadir dalam upacara pernikahan adat serta perayaan keluarga besar.',
    details: 'Sutra ATBM pilihan, detail canting mikroskopis, pewarnaan soga alami berulang, pengerjaan 5 bulan.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Antique Gold', 'Dark Soga'],
    stock: 8,
    featured: true,
    bestseller: false,
  },

  // TIER 3: BATIK TULIS KATUN PRIMISIMA
  {
    id: 6,
    name: 'Batik Tulis Parang Rusak Barong Keraton',
    slug: 'batik-tulis-parang-rusak-barong',
    price: 3450000,
    category: batikCategories.TULIS,
    pattern: batikPatterns.PARANG,
    images: [studioParangTulis, lookMaleParang, lookAtelierCouple],
    description: 'Batik tulis klasik dengan motif Parang Rusak Barong yang tegas di atas katun primisima tenun rapat. Setiap garis canting dikerjakan perajin Solo dengan ritme yang presisi.',
    heritage: 'Motif Parang melambangkan kekuatan, keberanian, dan keteguhan prinsip. Dahulu hanya dikenakan di lingkungan keraton Jawa sebagai tanda kehormatan.',
    details: 'Katun primisima kualitas tinggi, pewarnaan alami indigo dan soga, proses pengerjaan 3-4 bulan.',
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['Obsidian Soga', 'Dark Brown'],
    stock: 10,
    featured: true,
    bestseller: true,
  },
  {
    id: 7,
    name: 'Kain Panjang Batik Tulis Sekar Jagad Sogan',
    slug: 'batik-tulis-sekar-jagad-sogan-atelier',
    price: 3150000,
    category: batikCategories.TULIS,
    pattern: batikPatterns.SEKAR_JAGAD,
    images: [studioSekarJagad, lookFemaleSekarKebaya, studioTruntumSidomukti],
    description: 'Kain panjang batik tulis yang memadukan bidang motif bunga dan geometri khas Jawa dalam palet terakota tua, indigo lembut, serta soga hangat.',
    heritage: 'Sekar Jagad berarti bunga dunia, mencerminkan keharmonisan dalam keberagaman dan keluasan wawasan pemakainya.',
    details: 'Ukuran kain panjang 240 x 115 cm, katun primisima halus, pewarnaan kombinasi alam, proses 3 bulan.',
    sizes: ['All Size'],
    colors: ['Terracotta Soga', 'Indigo Multi'],
    stock: 6,
    featured: false,
    bestseller: false,
  },
  {
    id: 8,
    name: 'Batik Tulis Kawung Klasik Soga Yogyakarta',
    slug: 'batik-tulis-kawung-klasik',
    price: 2650000,
    category: batikCategories.TULIS,
    pattern: batikPatterns.KAWUNG,
    images: [studioKawungSogan, lookAtelierCouple, lookMaleCoastalIndigo],
    description: 'Motif Kawung geometris simetris yang tenang dalam balutan coklat soga dan hitam kayu eboni. Dikerjakan dengan ketelitian garis khas perajin Yogyakarta.',
    heritage: 'Kawung terinspirasi dari buah aren dan dikenal sebagai salah satu motif tertua Jawa yang melambangkan kejernihan hati, keadilan, dan umur panjang.',
    details: 'Katun primisima, pewarnaan soga tradisional Yogyakarta, proses pengerjaan 2-3 bulan.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Soga Brown', 'Ebony Black'],
    stock: 12,
    featured: false,
    bestseller: true,
  },
  {
    id: 9,
    name: 'Batik Tulis Truntum Kasih Sayang Surakarta',
    slug: 'batik-tulis-truntum-kasih-sayang',
    price: 2350000,
    category: batikCategories.TULIS,
    pattern: batikPatterns.TRUNTUM,
    images: [studioTruntumSidomukti, lookFemaleSekarKebaya, lookAtelierCouple],
    description: 'Deretan kembang kecil menyerupai bintang malam di atas dasar soga hangat dan gading. Pilihan anggun untuk upacara keluarga maupun acara formal petang.',
    heritage: 'Truntum diciptakan oleh Kanjeng Ratu Kencana sebagai simbol cinta yang terus tumbuh kembali dan keteguhan dalam membimbing keluarga.',
    details: 'Katun primisima halus, isen-isen canting detail tinggi, pewarnaan soga natural, waktu pengerjaan 3 bulan.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Cream Gold', 'Soga Espresso'],
    stock: 15,
    featured: false,
    bestseller: false,
  },

  // TIER 2: BATIK CAP PRIMISIMA & SILUET MODERN
  {
    id: 10,
    name: 'Set Kain Batik Cap Sidomukti Kencana',
    slug: 'batik-cap-sidomukti-pengantin',
    price: 1380000,
    category: batikCategories.CAP,
    pattern: batikPatterns.SIDOMUKTI,
    images: [studioTruntumSidomukti, lookFemaleSekarKebaya, lookAtelierCouple],
    description: 'Batik cap tembaga bermotif Sidomukti yang matang dan berwibawa untuk acara lamaran, akad, maupun jamuan resmi keluarga.',
    heritage: 'Sidomukti (sido berarti menjadi, mukti berarti makmur) menjadi doa kebaikan bagi perjalanan hidup baru dan kesejahteraan bersama.',
    details: 'Cap tembaga presisi tinggi, pewarnaan multi-tahap soga keemasan, katun primisima lembut.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Gold Cream', 'Dark Soga'],
    stock: 20,
    featured: false,
    bestseller: true,
  },
  {
    id: 11,
    name: 'Tunik & Kemeja Batik Cap Sekar Jagad Nusantara',
    slug: 'batik-cap-sekar-jagad-nusantara',
    price: 1250000,
    category: batikCategories.CAP,
    pattern: batikPatterns.SEKAR_JAGAD,
    images: [studioSekarJagad, lookFemaleSekarKebaya, lookAtelierCouple],
    description: 'Motif bunga dunia yang menggabungkan ragam ornamen klasik dalam palet tanah, terakota tua, dan biru indigo yang tenang serta mudah dipadukan.',
    heritage: 'Sekar Jagad melambangkan kekayaan rupa Nusantara sekaligus sikap saling menghargai perbedaan.',
    details: 'Multi-color stamping 5 tahap, katun primisima sejuk, jahitan furing halus.',
    sizes: ['M', 'L', 'XL'],
    colors: ['Terracotta', 'Indigo Slate'],
    stock: 18,
    featured: true,
    bestseller: false,
  },
  {
    id: 12,
    name: 'Kemeja Tailored Batik Cap Parang Centong',
    slug: 'batik-cap-parang-centong-modern',
    price: 1090000,
    category: batikCategories.CAP,
    pattern: batikPatterns.PARANG,
    images: [studioShirtTailoredParang, lookMaleParang, studioParangTulis],
    description: 'Kemeja lengan panjang berkerah terstruktur dengan motif Parang Centong yang dikerjakan menggunakan cap tembaga. Plaket tersembunyi menjaga ritme motif tetap utuh di dada.',
    heritage: 'Parang Centong merupakan ragam Parang yang lebih luwes untuk pemakaian luas, melambangkan ketegasan yang disertai kebijaksanaan.',
    details: 'Katun primisima, motif sambung presisi di bagian depan, furing trikot adem.',
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['Obsidian Navy', 'Dark Soga', 'Black'],
    stock: 24,
    featured: false,
    bestseller: true,
  },
  {
    id: 13,
    name: 'Kemeja Batik Cap Kawung Beton Primisima',
    slug: 'batik-cap-kawung-beton',
    price: 950000,
    category: batikCategories.CAP,
    pattern: batikPatterns.KAWUNG,
    images: [studioKawungSogan, lookMaleCoastalIndigo, studioShirtTailoredParang],
    description: 'Interpretasi geometris tegas motif Kawung dengan cap tembaga warisan. Potongan bersih dan rapi untuk agenda kerja harian hingga acara semi-formal.',
    heritage: 'Kawung Beton menekankan garis yang kokoh sebagai simbol ketahanan dan prinsip hidup yang stabil.',
    details: 'Cap tembaga antik, pewarnaan soga kombinasi, katun primisima breathable.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Dark Soga', 'Indigo Slate'],
    stock: 24,
    featured: false,
    bestseller: false,
  },
  {
    id: 14,
    name: 'Kain Lilit Batik Cap Kawung Indigo Berkain',
    slug: 'batik-cap-kain-lilit-kawung-indigo',
    price: 890000,
    category: batikCategories.CAP,
    pattern: batikPatterns.KAWUNG,
    images: [studioKainLilitIndigo, lookBerkainOuter, studioKawungSogan],
    description: 'Kain lilit siap pakai dalam palet biru indigo dan krem hangat untuk gaya berkain kontemporer. Nyaman dikenakan bersama kebaya modern, blazer, maupun kemeja linen.',
    heritage: 'Kawung indigo memadukan geometri klasik Jawa dengan nuansa warna pesisir yang santai dan mudah masuk ke lemari harian.',
    details: 'Ukuran 210 x 110 cm dengan tali lilit rapi, katun primisima lembut, cap tembaga manual.',
    sizes: ['All Size'],
    colors: ['Indigo Cream', 'Slate Blue'],
    stock: 15,
    featured: false,
    bestseller: true,
  },

  // TIER 1: BATIK PRINTING CONTEMPORARY
  {
    id: 15,
    name: 'Batik Printing Mix Motif Urban',
    slug: 'batik-printing-mix-motif-urban',
    price: 645000,
    category: batikCategories.PRINTING,
    pattern: batikPatterns.SEKAR_JAGAD,
    images: [studioSekarJagad, lookBerkainOuter, studioBlazerLerengNoir],
    description: 'Komposisi modern beberapa motif klasik Jawa dan pesisir dalam satu bidang kain yang tenang. Cocok untuk tampilan urban berlapis yang tetap berakar pada budaya.',
    heritage: 'Perpaduan motif mencerminkan keberagaman Nusantara yang saling melengkapi dalam satu harmoni visual.',
    details: 'HD digital print dengan tinta lembut di kulit, katun breathable, mudah disetrika dan ramah perjalanan.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Urban Charcoal', 'Urban Terracotta', 'Urban Indigo'],
    stock: 30,
    featured: true,
    bestseller: true,
  },
  {
    id: 16,
    name: 'Batik Printing Mega Mendung Coastal',
    slug: 'batik-printing-mega-mendung-rainbow',
    price: 595000,
    category: batikCategories.PRINTING,
    pattern: batikPatterns.MEGA_MENDUNG,
    images: [studioMegaMendungSilk, lookMaleCoastalIndigo, studioKainLilitIndigo],
    description: 'Motif awan Cirebon dengan gradasi biru pesisir dan slate yang bersih. Hadir dalam bobot kain ringan untuk aktivitas harian di iklim tropis.',
    heritage: 'Mega Mendung mempertahankan kontur awan berlapis ikonik dengan palet pesisir yang tenang dan modern.',
    details: 'Reactive print tahan luntur, katun soft-touch adem, potongan modern fit.',
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['Indigo Blue', 'Slate Blue'],
    stock: 28,
    featured: false,
    bestseller: false,
  },
  {
    id: 17,
    name: 'Batik Printing Sogan Contemporary',
    slug: 'batik-printing-sogan-contemporary',
    price: 565000,
    category: batikCategories.PRINTING,
    pattern: batikPatterns.SOGAN,
    images: [studioOuterKimonoSogan, lookBerkainOuter, studioKawungSogan],
    description: 'Keanggunan warna coklat soga klasik dalam potongan siap pakai yang ringan dan jatuh rapi untuk kerja maupun acara santai sore.',
    heritage: 'Warna soga terinspirasi dari kulit kayu tingi Jawa yang memberi rasa hangat, bersahaja, dan tak lekang waktu.',
    details: 'Natural tone printing, viscose blend sejuk dengan drape halus, perawatan mudah.',
    sizes: ['M', 'L', 'XL'],
    colors: ['Classic Soga', 'Dark Soga'],
    stock: 24,
    featured: false,
    bestseller: false,
  },
  {
    id: 18,
    name: 'Batik Printing Parang Modern Slim',
    slug: 'batik-printing-parang-modern-slim',
    price: 545000,
    category: batikCategories.PRINTING,
    pattern: batikPatterns.PARANG,
    images: [studioShirtTailoredParang, lookMaleParang, studioParangTulis],
    description: 'Kemeja batik slim fit dengan adaptasi motif Parang gelap yang bersih untuk profesional muda yang mengutamakan kenyamanan sepanjang hari.',
    heritage: 'Menghadirkan kembali ritme diagonal Parang dalam format ringan agar mudah dikenakan di lingkungan kerja modern.',
    details: 'Katun stretch halus, kerah kokoh, warna tahan cuci berulang.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Obsidian', 'Indigo Navy', 'Dark Brown'],
    stock: 40,
    featured: false,
    bestseller: true,
  },
  {
    id: 19,
    name: 'Batik Printing Lereng Minimalis',
    slug: 'batik-printing-lereng-minimalis',
    price: 495000,
    category: batikCategories.PRINTING,
    pattern: batikPatterns.LERENG,
    images: [studioBlazerLerengNoir, lookMaleParang, studioShirtTailoredParang],
    description: 'Motif garis diagonal minimalis monokrom untuk tampilan tenang dan rapi. Mudah dipadukan dengan celana bahan maupun outerwear polos.',
    heritage: 'Lereng mengingatkan bahwa perjalanan hidup yang berkelok menuntut ketenangan serta kemampuan beradaptasi.',
    details: 'Tinta berbasis air ramah lingkungan, kain bamboo blend ringan, tidak mudah kusut.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Obsidian Ivory', 'Warm Beige', 'Charcoal'],
    stock: 36,
    featured: false,
    bestseller: true,
  },
  {
    id: 20,
    name: 'Batik Printing Kawung Contemporary',
    slug: 'batik-printing-kawung-contemporary',
    price: 465000,
    category: batikCategories.PRINTING,
    pattern: batikPatterns.KAWUNG,
    images: [studioKainLilitIndigo, lookMaleCoastalIndigo, studioKawungSogan],
    description: 'Motif Kawung segar bernuansa indigo lembut dan gading untuk gaya kasual rapi sehari-hari. Pilihan pintu masuk ideal ke koleksi Janoer Koening.',
    heritage: 'Menjaga simetri Kawung sebagai simbol keseimbangan diri dalam estetika yang ringan dan praktis.',
    details: 'Reactive printing, kain breathable anti-kusut, aman dicuci lembut.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Indigo Cream', 'Slate Grey'],
    stock: 32,
    featured: false,
    bestseller: false,
  },
];

// Helper function to format price to Indonesian Rupiah
export const formatPrice = (price) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(price);
};

export const getProductsByCategory = (category) => {
  return products.filter((product) => product.category === category);
};

export const getFeaturedProducts = () => {
  return products.filter((product) => product.featured);
};

export const getBestsellerProducts = () => {
  return products.filter((product) => product.bestseller);
};

export const getProductById = (id) => {
  return products.find((product) => product.id === parseInt(id));
};

export const getProductBySlug = (slug) => {
  return products.find((product) => product.slug === slug);
};

export const getRelatedProducts = (productId, limit = 4) => {
  const product = getProductById(productId);
  if (!product) return [];

  return products
    .filter(
      (p) =>
        p.id !== productId &&
        (p.pattern === product.pattern || p.category === product.category),
    )
    .slice(0, limit);
};

export default products;
