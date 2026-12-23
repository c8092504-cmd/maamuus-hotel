import React, { useState, useEffect, useMemo, type FormEvent } from 'react';
import {
  Home, BedDouble, Utensils, CalendarHeart, Image as ImageIcon, Info, Phone,
  ShoppingBag, Menu, X, ChevronLeft, ChevronRight, MapPin, Mail, Clock,
  Users, CheckCircle2, AlertCircle, Search, Trash2, Plus, Minus, QrCode,
  Lock, ArrowRight, ArrowUp, MessageCircle, Award, HeartHandshake,
  ShieldCheck, Wifi, Wind, Tv, Coffee, Briefcase, UtensilsCrossed,
  LayoutGrid, Check, Maximize2, type LucideIcon
} from 'lucide-react';

interface Room {
  id: string;
  name: string;
  category: string;
  price: number;
  guests: number;
  bed: string;
  size: string;
  bathroom: string;
  available: boolean;
  shortDesc: string;
  fullDesc: string;
  images: string[];
  amenities: string[];
}

interface Food {
  id: string;
  name: string;
  category: string;
  price: number;
  available: boolean;
  shortDesc: string;
  fullDesc: string;
  ingredients: string[];
  image: string;
  images?: string[];
}

interface GalleryImage {
  category: string;
  caption: string;
  url: string;
}

interface EventSpace {
  name: string;
  capacity: string;
  types: string[];
  image: string;
  desc: string;
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  qty: number;
}

interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error';
}

interface BookingConfirmation {
  ref: string;
  name: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  total: number;
}

interface OrderConfirmation {
  ref: string;
  destination: string;
  type: 'TABLE ORDER' | 'ROOM SERVICE';
  customerName: string;
  total: number;
  items: CartItem[];
}

type LightboxImage = string | GalleryImage;
type LightboxState = { open: boolean; images: LightboxImage[]; index: number };

const HOTEL_IMAGES = [
  { src: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80', alt: 'Hotel-style exterior and grounds' },
  { src: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1600&q=80', alt: 'Hotel-style guest room' },
  { src: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1600&q=80', alt: 'Hotel-style suite interior' },
  { src: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1600&q=80', alt: 'Hotel-style guest room with seating' },
  { src: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1600&q=80', alt: 'Hotel-style bedroom' },
  { src: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1600&q=80', alt: 'Hotel-style interior' },
];

// ==================== GLOBAL BRAND FONTS & ANIMATIONS ====================
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap');

    body {
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      color: #273448;
      background-color: #FFFFFF;
      overflow-x: hidden;
    }
    h1, h2, h3, h4, .font-serif {
      font-family: 'Playfair Display', Georgia, serif;
    }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

    @keyframes fadeSlideUp {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .page-enter {
      animation: fadeSlideUp 0.35s ease-out forwards;
    }

    .img-zoom img {
      transition: transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    }
    .img-zoom:hover img {
      transform: scale(1.06);
    }

    @media (max-width: 1023px) {
      body { padding-bottom: 72px; }
    }
  `}</style>
);

// ==================== CURATED HOTEL & RESTAURANT DATA ====================
const ROOMS_DATA: Room[] = [
  {
    id: 'royal-maamuus-suite',
    name: 'Royal Maamuus Suite',
    category: 'Suite',
    price: 290,
    guests: 4,
    bed: '1 King Bed & Living Lounge',
    size: '82 m²',
    bathroom: 'Marble En-Suite with Soaking Tub',
    available: true,
    shortDesc: 'Our flagship presidential-inspired suite with panoramic Hargeisa views, private lounge, and bespoke gold accents.',
    fullDesc: 'Experience unmatched sophistication in the Royal Maamuus Suite. Thoughtfully designed for dignitaries, honeymooners, and discerning travelers, this expansive suite features a separate living salon, dining table for four, acoustic glazing, luxury linens, and 24-hour dedicated room service.',
    images: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['High-Speed Wi-Fi', 'Air Conditioning', 'Smart TV', 'Private Bathroom', 'Executive Workspace', 'Coffee Station', 'Balcony View', 'Room Service']
  },
  {
    id: 'executive-king-room',
    name: 'Executive King Room',
    category: 'Executive',
    price: 175,
    guests: 2,
    bed: '1 King Bed',
    size: '46 m²',
    bathroom: 'Rain Shower En-Suite',
    available: true,
    shortDesc: 'Tailored for business and luxury travelers with a spacious work desk, plush bedding, and serene city views.',
    fullDesc: 'The Executive King Room balances productivity and calm luxury. Enjoy crisp Egyptian cotton sheets, a dedicated ergonomic workspace, high-speed fiber Wi-Fi, espresso maker, and a tranquil rain-shower bathroom.',
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['High-Speed Wi-Fi', 'Air Conditioning', 'Smart TV', 'Private Bathroom', 'Executive Workspace', 'Coffee Station']
  },
  {
    id: 'deluxe-twin-room',
    name: 'Deluxe Twin Room',
    category: 'Deluxe',
    price: 135,
    guests: 2,
    bed: '2 Twin Beds',
    size: '38 m²',
    bathroom: 'Modern Walk-in Shower',
    available: true,
    shortDesc: 'Warm neutral interiors, twin luxury beds, and ample natural light ideal for colleagues or traveling companions.',
    fullDesc: 'Designed with calm cream tones and navy accents, the Deluxe Twin Room offers generous space for two guests seeking refined comfort, quiet rest, and attentive Maamuus hospitality.',
    images: [
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['High-Speed Wi-Fi', 'Air Conditioning', 'Smart TV', 'Private Bathroom', 'Workspace']
  },
  {
    id: 'family-garden-suite',
    name: 'Family Garden Suite',
    category: 'Family',
    price: 230,
    guests: 5,
    bed: '1 King Bed & 2 Twin Beds',
    size: '68 m²',
    bathroom: 'Dual-Vanity En-Suite',
    available: true,
    shortDesc: 'Interconnected luxury designed for families, offering generous living space and serene courtyard access.',
    fullDesc: 'Create lasting family memories in our spacious Family Garden Suite. Featuring two restful sleeping zones, a cozy seating corner, child-friendly comfort, and serene courtyard views.',
    images: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['High-Speed Wi-Fi', 'Air Conditioning', 'Smart TV', 'Private Bathroom', 'Seating Area', 'Room Service']
  },
  {
    id: 'deluxe-king-room',
    name: 'Deluxe King Room',
    category: 'Deluxe',
    price: 145,
    guests: 2,
    bed: '1 King Bed',
    size: '40 m²',
    bathroom: 'Walk-in Rain Shower',
    available: true,
    shortDesc: 'Timeless elegance with a plush king bed, curated Somaliland warmth, and modern in-room technology.',
    fullDesc: 'The Deluxe King Room is our signature sanctuary for restful stays in Hargeisa. Featuring soft ambient lighting, blackout drapery, premium bath amenities, and seamless Wi-Fi connectivity.',
    images: [
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['High-Speed Wi-Fi', 'Air Conditioning', 'Smart TV', 'Private Bathroom', 'Workspace']
  },
  {
    id: 'executive-corner-suite',
    name: 'Executive Corner Suite',
    category: 'Executive',
    price: 215,
    guests: 3,
    bed: '1 King Bed & Sofa Bed',
    size: '58 m²',
    bathroom: 'Marble En-Suite',
    available: false,
    shortDesc: 'Sunlit dual-aspect corner suite offering extra privacy, a lounge area, and elevated city vistas.',
    fullDesc: 'Positioned on the upper floors for maximum tranquility, the Executive Corner Suite wraps you in natural daylight and understated gold-and-navy luxury.',
    images: [
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80'
    ],
    amenities: ['High-Speed Wi-Fi', 'Air Conditioning', 'Smart TV', 'Private Bathroom', 'Executive Workspace', 'Coffee Station']
  }
];

const FOOD_CATEGORIES: string[] = ['All', 'Breakfast', 'Main Course', 'Grill & BBQ', 'Pasta', 'Salads', 'Desserts', 'Beverages'];

const MENU_DATA: Food[] = [
  {
    id: 'maamuus-royal-breakfast',
    name: 'Maamuus Royal Breakfast',
    category: 'Breakfast',
    price: 16,
    available: true,
    shortDesc: 'Artisan pastries, poached eggs, fresh tropical fruit, labneh, honey, and Somali spiced tea or espresso.',
    fullDesc: 'Start your morning in Hargeisa with our signature breakfast spread featuring farm-fresh eggs cooked to order, warm croissants, local wildflower honey, seasonal fruit platter, and choice of freshly brewed coffee or spiced shaah.',
    ingredients: ['Free-range eggs', 'Artisan pastries', 'Seasonal fruits', 'Local honey', 'Spiced tea / Coffee'],
    image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=1200&q=80'
    ]
  },
  {
    id: 'charcoal-lamb-chops',
    name: 'Charcoal-Grilled Lamb Chops',
    category: 'Grill & BBQ',
    price: 26,
    available: true,
    shortDesc: 'Tender prime lamb chops marinated in rosemary and garlic, served with roasted vegetables and herb jus.',
    fullDesc: 'Succulent prime lamb chops lightly kissed by charcoal smoke, accompanied by buttery garlic mash, charred cherry tomatoes, broccolini, and our chef’s signature rosemary reduction.',
    ingredients: ['Prime lamb chops', 'Fresh rosemary', 'Garlic', 'Roasted seasonal vegetables', 'Herb jus'],
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80'
    ]
  },
  {
    id: 'somali-spiced-rice-beef',
    name: 'Hargeisa Spiced Rice & Braised Beef',
    category: 'Main Course',
    price: 22,
    available: true,
    shortDesc: 'Fragrant cardamom basmati rice topped with tender braised beef, caramelized onions, and toasted almonds.',
    fullDesc: 'An elevated tribute to Somali culinary heritage. Long-grain basmati rice gently infused with cardamom, cinnamon, and saffron, paired with melt-in-your-mouth braised beef and house-made basbaas.',
    ingredients: ['Basmati rice', 'Braised beef', 'Cardamom & saffron', 'Caramelized onions', 'Toasted almonds'],
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'truffle-chicken-alfredo',
    name: 'Truffle Grilled Chicken Fettuccine',
    category: 'Pasta',
    price: 19,
    available: true,
    shortDesc: 'Silky parmesan cream sauce tossed with artisan fettuccine, grilled chicken breast, and cracked black pepper.',
    fullDesc: 'Handmade fettuccine coated in a velvety aged parmesan cream sauce with a hint of white truffle oil, topped with herb-grilled chicken breast and fresh parsley.',
    ingredients: ['Fettuccine', 'Grilled chicken breast', 'Aged parmesan', 'Truffle oil', 'Fresh cream'],
    image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'mediterranean-grilled-salad',
    name: 'Mediterranean Halloumi Salad',
    category: 'Salads',
    price: 14,
    available: true,
    shortDesc: 'Warm golden halloumi over crisp greens, cucumber, olives, pomegranate seeds, and lemon-olive oil dressing.',
    fullDesc: 'A refreshing yet satisfying bowl combining crisp baby greens, heirloom tomatoes, Kalamata olives, ruby pomegranate arils, and seared halloumi drizzled with citrus vinaigrette.',
    ingredients: ['Halloumi cheese', 'Baby greens', 'Cucumber & tomato', 'Pomegranate', 'Lemon vinaigrette'],
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'mixed-grill-platter',
    name: 'Maamuus Royal Grill Platter',
    category: 'Grill & BBQ',
    price: 38,
    available: true,
    shortDesc: 'Generous sharing platter with beef skewers, chicken shish tawook, lamb kofta, warm flatbread, and dips.',
    fullDesc: 'Crafted for sharing, this impressive platter brings together our finest charcoal-grilled meats alongside garlic toum, creamy hummus, grilled peppers, and freshly baked flatbread.',
    ingredients: ['Beef skewers', 'Chicken shish tawook', 'Lamb kofta', 'Hummus & toum', 'Warm flatbread'],
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'warm-chocolate-lava',
    name: 'Warm Belgian Chocolate Fondant',
    category: 'Desserts',
    price: 11,
    available: true,
    shortDesc: 'Decadent molten dark chocolate cake served with vanilla bean gelato and fresh berries.',
    fullDesc: 'Baked to order so the rich Belgian chocolate center flows gently upon slicing. Paired with artisanal vanilla bean gelato and a delicate dusting of cocoa.',
    ingredients: ['70% Belgian chocolate', 'Vanilla bean gelato', 'Fresh berries', 'Butter & farm eggs'],
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'fresh-mango-passion-elixir',
    name: 'Mango & Passion Fruit Elixir',
    category: 'Beverages',
    price: 7,
    available: true,
    shortDesc: 'Cold-pressed local mango blended with tangy passion fruit, fresh mint, and a splash of sparkling water.',
    fullDesc: 'A bright, cooling tropical mocktail celebrating Somaliland’s finest ripe mangoes balanced with passion fruit and crushed mint.',
    ingredients: ['Fresh mango', 'Passion fruit', 'Fresh mint', 'Sparkling water'],
    image: 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'seared-red-sea-salmon',
    name: 'Pan-Seared Kingfish Fillet',
    category: 'Main Course',
    price: 28,
    available: false,
    shortDesc: 'Fresh daily catch seared golden with lemon-caper butter, sautéed spinach, and wild rice.',
    fullDesc: 'Subject to daily coastal catch availability. Crispy-skinned fillet finished with delicate lemon-caper butter over sautéed garlic spinach.',
    ingredients: ['Fresh kingfish', 'Lemon-caper butter', 'Garlic spinach', 'Wild rice'],
    image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1200&q=80'
  }
];

const GALLERY_DATA: GalleryImage[] = [
  { category: 'Hotel Rooms', caption: 'Royal Maamuus Suite — Master Bedroom', url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=80' },
  { category: 'Restaurant', caption: 'Fine Dining Atmosphere', url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80' },
  { category: 'Restaurant', caption: 'Charcoal-Grilled Lamb Chops', url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=80' },
  { category: 'Events', caption: 'Grand Conference & Banquet Hall', url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80' },
  { category: 'Hotel Rooms', caption: 'Executive King Room', url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80' },
  { category: 'Events', caption: 'Private Celebration & Gala Setup', url: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=80' },
  { category: 'Restaurant', caption: 'Maamuus Royal Grill Platter', url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=80' }
];

const EVENT_SPACES: EventSpace[] = [
  {
    name: 'Grand Maamuus Ballroom',
    capacity: 'Up to 300 Guests',
    types: ['Weddings & Galas', 'International Summits', 'Annual Conferences'],
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80',
    desc: 'Our pillar-free flagship hall features refined lighting, full audiovisual infrastructure, and bespoke catering services.'
  },
  {
    name: 'Executive Diplomatic Boardroom',
    capacity: 'Up to 24 Guests',
    types: ['Board Meetings', 'Diplomatic Briefings', 'Executive Workshops'],
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
    desc: 'Designed for high-level discussions with acoustic privacy, encrypted Wi-Fi, and dedicated coffee service.'
  }
];

// ==================== HELPERS ====================
const formatUSD = (amount: number) => `$${Number(amount).toFixed(2).replace(/\.00$/, '')}`;

const calcNights = (checkIn: string, checkOut: string) => {
  const d1 = new Date(checkIn);
  const d2 = new Date(checkOut);
  const diff = Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
};

const getAmenityIcon = (name: string): LucideIcon => {
  const lower = name.toLowerCase();
  if (lower.includes('wi-fi')) return Wifi;
  if (lower.includes('air')) return Wind;
  if (lower.includes('tv')) return Tv;
  if (lower.includes('coffee')) return Coffee;
  if (lower.includes('work')) return Briefcase;
  return CheckCircle2;
};

// ==================== FULL-SIZE FOOD DETAILS IMAGE ====================
const FoodDetailsImage = ({ food }: { food: Food }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const images = food.images && food.images.length > 0 ? food.images : [food.image];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
    setIsZoomed(false);
    setLightboxOpen(false);
  }, [food.id]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (images.length > 1 && e.key === 'ArrowRight') {
        setIsZoomed(false);
        setActiveIndex((prev) => (prev + 1) % images.length);
      }
      if (images.length > 1 && e.key === 'ArrowLeft') {
        setIsZoomed(false);
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, images.length]);

  return (
    <div className="w-full">
      <div
        onClick={() => {
          setIsZoomed(false);
          setLightboxOpen(true);
        }}
        className="group relative w-full overflow-hidden rounded-3xl bg-[#F8F6F0] border border-[#E8E5DD] cursor-zoom-in shadow-md"
      >
        <img
          src={images[activeIndex]}
          alt={food.name}
          className="w-full h-auto max-h-[82vh] object-contain mx-auto transition-transform duration-500 group-hover:scale-[1.02]"
        />
        <div className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-[#071B35]/85 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm shadow-lg transition-colors group-hover:bg-[#071B35]">
          <Maximize2 className="h-3.5 w-3.5 text-[#C9A45C]" />
          <span>View Full Size</span>
        </div>
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1 no-scrollbar">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                idx === activeIndex ? 'border-[#C9A45C]' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={img} alt={`${food.name} ${idx + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-5 right-5 z-10 rounded-full bg-white/10 p-2.5 text-white hover:bg-[#C9A45C] hover:text-[#071B35] transition-colors"
            aria-label="Close fullscreen image"
          >
            <X className="h-6 w-6" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed(false);
                  setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-[#C9A45C] hover:text-[#071B35] transition-colors"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed(false);
                  setActiveIndex((prev) => (prev + 1) % images.length);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-[#C9A45C] hover:text-[#071B35] transition-colors"
                aria-label="Next image"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <img
            src={images[activeIndex]}
            alt={food.name}
            onClick={(e) => {
              e.stopPropagation();
              setIsZoomed((z) => !z);
            }}
            className={`max-h-[92vh] max-w-[95vw] object-contain transition-transform duration-300 select-none ${
              isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
            }`}
          />

          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-black/70 border border-white/10 px-4 py-1.5 text-xs text-white/90 whitespace-nowrap">
            {food.name} {images.length > 1 ? `(${activeIndex + 1} / ${images.length})` : ''} • Click image to {isZoomed ? 'reset' : 'zoom'}
          </div>
        </div>
      )}
    </div>
  );
};

// ==================== DIRECTLY CLICKABLE CARD COMPONENTS ====================
interface RoomCardProps {
  room: Room;
  compact?: boolean;
  onOpenDetails: (id: string) => void;
  onBookNow: (id: string) => void;
}

const RoomCard = ({ room, compact = false, onOpenDetails, onBookNow }: RoomCardProps) => (
  <article
    onClick={() => onOpenDetails(room.id)}
    className="bg-white rounded-3xl overflow-hidden border border-[#E8E5DD] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full group cursor-pointer"
  >
    <div className={`relative img-zoom ${compact ? 'h-52' : 'h-64'} overflow-hidden bg-[#F8F6F0]`}>
      <img src={room.images[0]} alt={room.name} className="w-full h-full object-cover" loading="lazy" />
      <div className="absolute top-4 left-4 bg-[#071B35]/90 backdrop-blur-sm text-[#C9A45C] text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full">
        {room.category}
      </div>
      <div className={`absolute top-4 right-4 text-[11px] font-semibold px-3 py-1 rounded-full ${room.available ? 'bg-emerald-600/90 text-white' : 'bg-red-600/90 text-white'}`}>
        {room.available ? 'Available' : 'Booked'}
      </div>
    </div>
    <div className="p-6 flex flex-col flex-1">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-serif text-xl text-[#071B35] font-semibold leading-snug group-hover:text-[#C9A45C] transition-colors">
          {room.name}
        </h3>
        <div className="text-right shrink-0">
          <div className="font-serif text-xl font-bold text-[#C9A45C]">{formatUSD(room.price)}</div>
          <div className="text-[11px] text-[#858B95]">/ night</div>
        </div>
      </div>
      {!compact && (
        <p className="text-sm text-[#858B95] leading-relaxed mb-4 line-clamp-2">{room.shortDesc}</p>
      )}
      <div className="flex flex-wrap items-center gap-3 text-xs text-[#273448]/80 mb-5 pb-4 border-b border-[#E8E5DD]">
        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-[#C9A45C]" /> Up to {room.guests}</span>
        <span className="flex items-center gap-1"><BedDouble className="w-3.5 h-3.5 text-[#C9A45C]" /> {room.bed}</span>
      </div>
      <div className="mt-auto">
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (room.available) onBookNow(room.id);
          }}
          disabled={!room.available}
          className={`w-full py-2.5 px-4 rounded-full text-xs font-semibold transition-colors ${
            room.available
              ? 'bg-[#C9A45C] hover:bg-[#B08C45] text-[#071B35]'
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
        >
          {room.available ? (compact ? 'Book Now' : 'Book This Room') : 'Currently Booked'}
        </button>
      </div>
    </div>
  </article>
);

interface FoodCardProps {
  food: Food;
  compact?: boolean;
  onOpenDetails: (id: string) => void;
  onAddToCart: (id: string, quantity: number) => void;
}

const FoodCard = ({ food, compact = false, onOpenDetails, onAddToCart }: FoodCardProps) => (
  <article
    onClick={() => onOpenDetails(food.id)}
    className="bg-white rounded-3xl overflow-hidden border border-[#E8E5DD] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full group cursor-pointer"
  >
    <div className={`relative img-zoom ${compact ? 'h-44' : 'h-52'} overflow-hidden bg-[#F8F6F0]`}>
      <img src={food.image} alt={food.name} className="w-full h-full object-cover" loading="lazy" />
      <div className="absolute top-3 left-3 bg-[#071B35]/85 text-[#C9A45C] text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full">
        {food.category}
      </div>
      {!food.available && (
        <div className="absolute inset-0 bg-[#071B35]/60 flex items-center justify-center">
          <span className="bg-white text-[#071B35] text-xs font-bold px-3.5 py-1.5 rounded-full">Currently Unavailable</span>
        </div>
      )}
    </div>
    <div className="p-4 sm:p-5 flex flex-col flex-1">
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <h3 className="font-serif text-base sm:text-lg text-[#071B35] font-semibold leading-snug group-hover:text-[#C9A45C] transition-colors">
          {food.name}
        </h3>
        <span className="font-serif text-base sm:text-lg font-bold text-[#C9A45C] shrink-0">
          {formatUSD(food.price)}
        </span>
      </div>
      <p className="text-xs text-[#858B95] leading-relaxed mb-4 line-clamp-2">{food.shortDesc}</p>
      <div className="mt-auto">
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (food.available) onAddToCart(food.id, 1);
          }}
          disabled={!food.available}
          className={`w-full py-2.5 rounded-full text-xs font-semibold transition-colors ${
            food.available
              ? 'bg-[#071B35] hover:bg-[#C9A45C] hover:text-[#071B35] text-white'
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
        >
          {food.available ? (compact ? 'Quick Add' : 'Add to Cart') : 'Unavailable'}
        </button>
      </div>
    </div>
  </article>
);

// ==================== MAIN APPLICATION ====================
export default function App() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const defaultOutStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  }, []);

  const [route, setRoute] = useState<string>('home');
  const [heroImageIndex, setHeroImageIndex] = useState(0);
  const [selectedRoomId, setSelectedRoomId] = useState(ROOMS_DATA[0].id);
  const [selectedFoodId, setSelectedFoodId] = useState(MENU_DATA[1].id);
  const [foodDetailQty, setFoodDetailQty] = useState(1);

  const [bookingDates, setBookingDates] = useState({ checkIn: todayStr, checkOut: defaultOutStr, guests: 2 });
  const [roomFilters, setRoomFilters] = useState({ category: 'All', maxPrice: 400, onlyAvailable: false });
  const [foodFilters, setFoodFilters] = useState({ category: 'All', search: '', onlyAvailable: false });
  const [galleryFilter, setGalleryFilter] = useState('All');

  const [qrMode, setQrMode] = useState<'none' | 'table-7' | 'room-204'>('none');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [lightbox, setLightbox] = useState<LightboxState>({ open: false, images: [], index: 0 });

  const [lastBooking, setLastBooking] = useState<BookingConfirmation | null>(null);
  const [lastOrder, setLastOrder] = useState<OrderConfirmation | null>(null);
  const [checkoutType, setCheckoutType] = useState<'TABLE ORDER' | 'ROOM SERVICE'>('TABLE ORDER');
  const [eventSubmitted, setEventSubmitted] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.qty, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((sum, i) => sum + i.price * i.qty, 0), [cart]);
  const activeLightboxImage = lightbox.images[lightbox.index];

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (route !== 'home') return;
    const interval = setInterval(() => {
      setHeroImageIndex((prev) => (prev + 1) % HOTEL_IMAGES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [route]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightbox((prev) => ({ ...prev, open: false }));
        setIsCartOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  const navigate = (nextRoute: string, params: { roomId?: string; foodId?: string } = {}) => {
    if (params.roomId) setSelectedRoomId(params.roomId);
    if (params.foodId) {
      setSelectedFoodId(params.foodId);
      setFoodDetailQty(1);
    }
    if (nextRoute !== 'booking') setLastBooking(null);
    setRoute(nextRoute);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (foodId: string, qty = 1) => {
    const food = MENU_DATA.find((f) => f.id === foodId);
    if (!food || !food.available) {
      showToast('This item is currently unavailable.', 'error');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.id === foodId);
      if (existing) {
        return prev.map((i) => (i.id === foodId ? { ...i, qty: i.qty + qty } : i));
      }
      return [...prev, { id: food.id, name: food.name, price: food.price, image: food.image, qty }];
    });
    showToast(`Added ${qty} × ${food.name} to cart.`);
    setIsCartOpen(true);
  };

  const updateCartQty = (foodId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === foodId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeFromCart = (foodId: string) => {
    setCart((prev) => prev.filter((i) => i.id !== foodId));
  };

  const openLightbox = (images: LightboxImage[], index = 0) => setLightbox({ open: true, images, index });
  const closeLightbox = () => setLightbox((prev) => ({ ...prev, open: false }));
  const nextLightbox = () =>
    setLightbox((prev) => ({ ...prev, index: (prev.index + 1) % prev.images.length }));
  const prevLightbox = () =>
    setLightbox((prev) => ({
      ...prev,
      index: (prev.index - 1 + prev.images.length) % prev.images.length
    }));

  const isNavActive = (key: string) => {
    if (route === key) return true;
    if (key === 'rooms' && ['room-details', 'booking'].includes(route)) return true;
    if (key === 'restaurant' && ['menu', 'food-details', 'cart', 'checkout', 'order-confirmation'].includes(route)) return true;
    return false;
  };

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'rooms', label: 'Rooms & Suites' },
    { id: 'restaurant', label: 'Restaurant' },
    { id: 'events', label: 'Events' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' }
  ];

  // ==================== PAGE RENDERERS ====================
  const renderHome = () => (
    <div className="page-enter">
      <section className="relative min-h-[82vh] flex items-center justify-center bg-[#071B35] text-white overflow-hidden">
        {HOTEL_IMAGES.map((image, idx) => (
          <img
            key={image.src}
            src={image.src}
            alt={idx === heroImageIndex ? image.alt : ''}
            aria-hidden={idx !== heroImageIndex}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
              idx === heroImageIndex ? 'opacity-50' : 'opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-[#071B35]/70 via-[#071B35]/50 to-[#071B35]/85" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center py-20">
          <div className="inline-flex items-center gap-2 border border-[#C9A45C]/50 bg-[#071B35]/40 backdrop-blur-sm text-[#C9A45C] text-xs uppercase tracking-[0.25em] px-4 py-1.5 rounded-full mb-6">
            Hargeisa, Somaliland
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight tracking-tight mb-6">
            Experience Luxury &amp; Comfort in Hargeisa
          </h1>
          <p className="text-base sm:text-lg text-white/85 max-w-2xl mx-auto mb-10 font-light leading-relaxed">
            Welcome to Maamuus Hotel — where refined international hospitality, tranquil suites, and signature dining come together in the heart of Hargeisa.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={() => navigate('rooms')} className="w-full sm:w-auto bg-[#C9A45C] hover:bg-[#B08C45] text-[#071B35] font-semibold px-8 py-4 rounded-full text-sm transition-all shadow-lg">
              Book Your Stay
            </button>
            <button onClick={() => navigate('rooms')} className="w-full sm:w-auto border border-white/60 hover:border-[#C9A45C] hover:text-[#C9A45C] text-white font-semibold px-8 py-4 rounded-full text-sm transition-all backdrop-blur-sm">
              Explore Our Rooms
            </button>
          </div>
          <div className="mt-8 flex justify-center gap-2" aria-label="Home page photos">
            {HOTEL_IMAGES.map((image, idx) => (
              <button
                key={image.src}
                type="button"
                onClick={() => setHeroImageIndex(idx)}
                aria-label={`Show home photo ${idx + 1}`}
                aria-pressed={idx === heroImageIndex}
                className={`h-1.5 rounded-full transition-all ${
                  idx === heroImageIndex ? 'w-8 bg-[#C9A45C]' : 'w-4 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 -mt-12 relative z-20">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate('rooms');
            showToast('Showing rooms suited for your selected dates and guests.');
          }}
          className="bg-white rounded-3xl shadow-2xl border border-[#E8E5DD] p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#858B95] mb-1.5">Check-in</label>
            <input
              type="date"
              value={bookingDates.checkIn}
              onChange={(e) => setBookingDates((p) => ({ ...p, checkIn: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5DD] bg-[#F8F6F0]/50 text-sm focus:outline-none focus:border-[#C9A45C]"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#858B95] mb-1.5">Check-out</label>
            <input
              type="date"
              value={bookingDates.checkOut}
              onChange={(e) => setBookingDates((p) => ({ ...p, checkOut: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5DD] bg-[#F8F6F0]/50 text-sm focus:outline-none focus:border-[#C9A45C]"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#858B95] mb-1.5">Guests</label>
            <select
              value={bookingDates.guests}
              onChange={(e) => setBookingDates((p) => ({ ...p, guests: Number(e.target.value) }))}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5DD] bg-[#F8F6F0]/50 text-sm focus:outline-none focus:border-[#C9A45C]"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="w-full bg-[#071B35] hover:bg-[#C9A45C] hover:text-[#071B35] text-white font-semibold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" /> Search Rooms
          </button>
        </form>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-[#C9A45C] text-xs font-semibold uppercase tracking-[0.25em]">Welcome to Maamuus</span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#071B35] font-semibold leading-tight">
              A Sanctuary of Warm Somali Hospitality
            </h2>
            <p className="text-[#858B95] leading-relaxed">
              Maamuus Hotel blends contemporary architectural elegance with the genuine warmth of Hargeisa. Whether you are visiting for diplomatic business, family travel, or a serene getaway, every detail is curated for quiet luxury and memorable comfort.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E8E5DD]">
              <div><div className="font-serif text-2xl font-bold text-[#071B35]">24/7</div><div className="text-xs text-[#858B95]">Room Service</div></div>
              <div><div className="font-serif text-2xl font-bold text-[#071B35]">Fiber</div><div className="text-xs text-[#858B95]">High-Speed Wi-Fi</div></div>
              <div><div className="font-serif text-2xl font-bold text-[#071B35]">Prime</div><div className="text-xs text-[#858B95]">Hargeisa Location</div></div>
            </div>
            <button onClick={() => navigate('about')} className="inline-flex items-center gap-2 text-[#071B35] font-semibold text-sm hover:text-[#C9A45C] transition-colors">
              Discover Our Story <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80"
              alt="Maamuus Hotel Lobby"
              className="w-full h-[420px] object-cover rounded-3xl shadow-2xl"
            />
            <div className="hidden sm:block absolute -bottom-6 -left-6 bg-[#071B35] text-white p-6 rounded-2xl shadow-xl border border-[#C9A45C]/30 max-w-xs">
              <p className="font-serif italic text-sm text-[#C9A45C]">"Refined comfort, thoughtful service, and a dining experience to remember."</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F8F6F0] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-[#C9A45C] text-xs font-semibold uppercase tracking-[0.25em]">Accommodations</span>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#071B35] font-semibold mt-2">Featured Rooms &amp; Suites</h2>
            </div>
            <button onClick={() => navigate('rooms')} className="inline-flex items-center gap-2 text-[#071B35] font-semibold text-sm hover:text-[#C9A45C] transition-colors">
              Explore All Rooms <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {ROOMS_DATA.slice(0, 3).map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                onOpenDetails={(id) => navigate('room-details', { roomId: id })}
                onBookNow={(id) => navigate('booking', { roomId: id })}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="img-zoom rounded-3xl overflow-hidden shadow-2xl h-[400px]">
            <img src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80" alt="Maamuus Signature Restaurant" className="w-full h-full object-cover" />
          </div>
          <div className="space-y-6">
            <span className="text-[#C9A45C] text-xs font-semibold uppercase tracking-[0.25em]">Culinary Excellence</span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#071B35] font-semibold">Discover Our Restaurant</h2>
            <p className="text-[#858B95] leading-relaxed">
              Indulge in fresh charcoal-grilled specialties, authentic Somali spiced rice, handcrafted pasta, and refreshing tropical elixirs. Order seamlessly from your table or straight to your suite via our digital menu.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button onClick={() => navigate('menu')} className="bg-[#C9A45C] hover:bg-[#B08C45] text-[#071B35] font-semibold px-7 py-3.5 rounded-full text-sm transition-colors">Explore Digital Menu</button>
              <button onClick={() => navigate('restaurant')} className="border border-[#071B35] text-[#071B35] hover:bg-[#071B35] hover:text-white font-semibold px-7 py-3.5 rounded-full text-sm transition-colors">Restaurant Overview</button>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#071B35] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[#C9A45C] text-xs font-semibold uppercase tracking-[0.25em]">The Maamuus Standard</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-2">Why Choose Maamuus Hotel</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Award, title: 'Timeless Luxury', desc: 'Thoughtful interiors crafted with navy, gold, and serene cream aesthetics.' },
              { icon: HeartHandshake, title: 'Genuine Warmth', desc: 'Attentive hospitality rooted in Somaliland traditions of dignity and care.' },
              { icon: UtensilsCrossed, title: 'Fine Dining & QR', desc: 'Order chef-crafted cuisine effortlessly to your table or guest suite.' },
              { icon: ShieldCheck, title: 'Comfort & Privacy', desc: 'Secure gated premises, quiet suites, and reliable round-the-clock service.' }
            ].map((item) => (
              <div key={item.title} className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#C9A45C]/15 text-[#C9A45C] flex items-center justify-center">
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-semibold">{item.title}</h3>
                <p className="text-sm text-white/70 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[#C9A45C] text-xs font-semibold uppercase tracking-[0.25em]">Visual Journey</span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#071B35] font-semibold mt-2">Experience Gallery</h2>
          </div>
          <button onClick={() => navigate('gallery')} className="inline-flex items-center gap-2 text-[#071B35] font-semibold text-sm hover:text-[#C9A45C] transition-colors">
            Open Full Gallery <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {GALLERY_DATA.slice(0, 4).map((g, idx) => (
            <button
              key={g.url}
              onClick={() => openLightbox(GALLERY_DATA, idx)}
              className="img-zoom rounded-2xl overflow-hidden h-56 sm:h-64 relative group focus:outline-none"
            >
              <img src={g.url} alt={g.caption} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-[#071B35]/0 group-hover:bg-[#071B35]/40 transition-colors flex items-end p-4 text-left">
                <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">{g.caption}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="bg-[#F8F6F0] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#071B35] rounded-3xl overflow-hidden grid lg:grid-cols-2 shadow-2xl">
            <div className="p-8 sm:p-12 lg:p-16 text-white flex flex-col justify-center">
              <span className="text-[#C9A45C] text-xs font-semibold uppercase tracking-[0.25em] mb-3">Events &amp; Meetings</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold mb-4">Host Unforgettable Gatherings in Hargeisa</h2>
              <p className="text-white/75 text-sm leading-relaxed mb-8">
                From executive boardrooms to grand celebrations for up to 300 guests, our events team delivers seamless execution and bespoke catering.
              </p>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => navigate('events')} className="bg-[#C9A45C] hover:bg-[#B08C45] text-[#071B35] font-semibold px-6 py-3 rounded-full text-sm transition-colors">Inquire for Events</button>
                <button onClick={() => navigate('contact')} className="border border-white/40 hover:border-[#C9A45C] text-white font-semibold px-6 py-3 rounded-full text-sm transition-colors">Contact Concierge</button>
              </div>
            </div>
            <div className="h-72 lg:h-auto">
              <img src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80" alt="Conference Hall" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  const renderRooms = () => {
    const categories = ['All', 'Deluxe', 'Executive', 'Suite', 'Family'];
    const filtered = ROOMS_DATA.filter((r) => {
      if (roomFilters.category !== 'All' && r.category !== roomFilters.category) return false;
      if (r.price > roomFilters.maxPrice) return false;
      if (roomFilters.onlyAvailable && !r.available) return false;
      if (r.guests < bookingDates.guests) return false;
      return true;
    });

    return (
      <div className="page-enter">
        <section className="bg-[#071B35] text-white py-16 sm:py-20 relative overflow-hidden">
          <img src="https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1600&q=80" className="absolute inset-0 w-full h-full object-cover opacity-25" alt="" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="text-[#C9A45C] text-xs font-semibold uppercase tracking-[0.25em]">Accommodations</span>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold mt-2 mb-4">Rooms &amp; Suites</h1>
            <p className="text-white/80 max-w-xl mx-auto text-sm sm:text-base">
              Thoughtfully appointed sanctuaries designed for quiet luxury and modern comfort in Hargeisa.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-[#F8F6F0] rounded-3xl p-5 sm:p-6 border border-[#E8E5DD] mb-10 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setRoomFilters((p) => ({ ...p, category: cat }))}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                    roomFilters.category === cat
                      ? 'bg-[#071B35] text-[#C9A45C]'
                      : 'bg-white text-[#273448] border border-[#E8E5DD] hover:border-[#C9A45C]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <label className="flex items-center gap-2 text-xs font-medium text-[#273448]">
                <span>Max: <strong className="text-[#071B35]">{formatUSD(roomFilters.maxPrice)}</strong></span>
                <input
                  type="range"
                  min="120"
                  max="400"
                  step="10"
                  value={roomFilters.maxPrice}
                  onChange={(e) => setRoomFilters((p) => ({ ...p, maxPrice: Number(e.target.value) }))}
                  className="accent-[#C9A45C] w-28"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-[#273448] cursor-pointer">
                <input
                  type="checkbox"
                  checked={roomFilters.onlyAvailable}
                  onChange={(e) => setRoomFilters((p) => ({ ...p, onlyAvailable: e.target.checked }))}
                  className="accent-[#C9A45C]"
                />
                <span>Available Only</span>
              </label>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 bg-[#F8F6F0]/50 rounded-3xl border border-[#E8E5DD]">
              <h3 className="font-serif text-2xl text-[#071B35] mb-2">No rooms match your filters</h3>
              <p className="text-sm text-[#858B95] mb-5">Try adjusting your category, guest count, or price range.</p>
              <button
                onClick={() => {
                  setRoomFilters({ category: 'All', maxPrice: 400, onlyAvailable: false });
                  setBookingDates((p) => ({ ...p, guests: 1 }));
                }}
                className="bg-[#071B35] text-white px-6 py-2.5 rounded-full text-sm font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filtered.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  onOpenDetails={(id) => navigate('room-details', { roomId: id })}
                  onBookNow={(id) => navigate('booking', { roomId: id })}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    );
  };

  const renderRoomDetails = () => {
    const room = ROOMS_DATA.find((r) => r.id === selectedRoomId) || ROOMS_DATA[0];
    const related = ROOMS_DATA.filter((r) => r.id !== room.id).slice(0, 4);
    const nights = calcNights(bookingDates.checkIn, bookingDates.checkOut);
    const total = nights * room.price;

    return (
      <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex items-center gap-2 text-xs text-[#858B95] mb-6">
          <button onClick={() => navigate('home')} className="hover:text-[#C9A45C]">Home</button>
          <span>/</span>
          <button onClick={() => navigate('rooms')} className="hover:text-[#C9A45C]">Rooms &amp; Suites</button>
          <span>/</span>
          <span className="text-[#071B35] font-medium">{room.name}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="bg-[#F8F6F0] border border-[#E8E5DD] text-[#071B35] text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full">{room.category}</span>
              <span className={`text-[11px] font-semibold px-3 py-1 rounded-full ${room.available ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                {room.available ? 'Available' : 'Currently Booked'}
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#071B35] font-semibold">{room.name}</h1>
            <p className="text-sm text-[#858B95] flex items-center gap-1.5 mt-1">
              <MapPin className="w-4 h-4 text-[#C9A45C]" /> Maamuus Hotel, Hargeisa, Somaliland
            </p>
          </div>
          <div className="text-left sm:text-right">
            <div className="font-serif text-3xl font-bold text-[#C9A45C]">{formatUSD(room.price)}</div>
            <div className="text-xs text-[#858B95]">per night</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-10">
          <div
            className="lg:col-span-2 h-72 sm:h-[420px] rounded-3xl overflow-hidden cursor-pointer img-zoom bg-[#F8F6F0]"
            onClick={() => openLightbox(room.images, 0)}
          >
            <img src={room.images[0]} alt={room.name} className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
            {room.images.slice(1, 3).map((img, i) => (
              <div
                key={img}
                className="h-36 sm:h-[202px] rounded-2xl overflow-hidden cursor-pointer img-zoom bg-[#F8F6F0]"
                onClick={() => openLightbox(room.images, i + 1)}
              >
                <img src={img} alt={room.name} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h2 className="font-serif text-2xl text-[#071B35] font-semibold mb-3">Overview</h2>
              <p className="text-[#273448]/85 leading-relaxed">{room.fullDesc}</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-[#F8F6F0] rounded-2xl p-4 border border-[#E8E5DD]">
                <div className="text-xs text-[#858B95] mb-1">Size</div>
                <div className="font-semibold text-[#071B35] text-sm">{room.size}</div>
              </div>
              <div className="bg-[#F8F6F0] rounded-2xl p-4 border border-[#E8E5DD]">
                <div className="text-xs text-[#858B95] mb-1">Occupancy</div>
                <div className="font-semibold text-[#071B35] text-sm">Up to {room.guests}</div>
              </div>
              <div className="bg-[#F8F6F0] rounded-2xl p-4 border border-[#E8E5DD]">
                <div className="text-xs text-[#858B95] mb-1">Check-in</div>
                <div className="font-semibold text-[#071B35] text-sm">2:00 PM</div>
              </div>
              <div className="bg-[#F8F6F0] rounded-2xl p-4 border border-[#E8E5DD]">
                <div className="text-xs text-[#858B95] mb-1">Check-out</div>
                <div className="font-semibold text-[#071B35] text-sm">12:00 PM</div>
              </div>
            </div>
            <div>
              <h2 className="font-serif text-2xl text-[#071B35] font-semibold mb-4">Room Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {room.amenities.map((amenity) => {
                  const IconComp = getAmenityIcon(amenity);
                  return (
                    <div key={amenity} className="flex items-center gap-2.5 p-3 rounded-xl border border-[#E8E5DD] bg-white text-sm">
                      <IconComp className="w-4 h-4 text-[#C9A45C] shrink-0" />
                      <span>{amenity}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:sticky lg:top-28 h-fit bg-[#F8F6F0] rounded-3xl p-6 border border-[#E8E5DD] shadow-lg">
            <h3 className="font-serif text-xl text-[#071B35] font-semibold mb-4">Reserve This Room</h3>
            <div className="space-y-3 mb-5">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#858B95] mb-1">Check-in</label>
                <input
                  type="date"
                  value={bookingDates.checkIn}
                  onChange={(e) => setBookingDates((p) => ({ ...p, checkIn: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E5DD] bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#858B95] mb-1">Check-out</label>
                <input
                  type="date"
                  value={bookingDates.checkOut}
                  onChange={(e) => setBookingDates((p) => ({ ...p, checkOut: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E5DD] bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#858B95] mb-1">Guests</label>
                <select
                  value={bookingDates.guests}
                  onChange={(e) => setBookingDates((p) => ({ ...p, guests: Number(e.target.value) }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E5DD] bg-white text-sm"
                >
                  {Array.from({ length: room.guests }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="border-t border-[#E8E5DD] pt-4 mb-5 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-[#858B95]">{formatUSD(room.price)} × {nights} night{nights > 1 ? 's' : ''}</span><span className="font-medium">{formatUSD(total)}</span></div>
              <div className="flex justify-between font-serif text-lg font-bold text-[#071B35] pt-2 border-t border-[#E8E5DD]"><span>Estimated Total</span><span className="text-[#C9A45C]">{formatUSD(total)}</span></div>
            </div>
            <button
              onClick={() => navigate('booking', { roomId: room.id })}
              disabled={!room.available}
              className={`w-full py-3.5 rounded-full font-semibold text-sm transition-colors ${
                room.available
                  ? 'bg-[#071B35] hover:bg-[#C9A45C] hover:text-[#071B35] text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {room.available ? 'Book This Room' : 'Currently Unavailable'}
            </button>
          </div>
        </div>

        <section className="mt-20 pt-12 border-t border-[#E8E5DD]">
          <h2 className="font-serif text-3xl text-[#071B35] font-semibold mb-2">You May Also Like</h2>
          <p className="text-sm text-[#858B95] mb-8">Discover more rooms designed for your comfort.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((r) => (
              <RoomCard
                key={r.id}
                room={r}
                compact
                onOpenDetails={(id) => navigate('room-details', { roomId: id })}
                onBookNow={(id) => navigate('booking', { roomId: id })}
              />
            ))}
          </div>
        </section>
      </div>
    );
  };

  const renderBooking = () => {
    const room = ROOMS_DATA.find((r) => r.id === selectedRoomId) || ROOMS_DATA[0];
    const nights = calcNights(bookingDates.checkIn, bookingDates.checkOut);
    const total = nights * room.price;

    if (lastBooking) {
      return (
        <div className="page-enter max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="bg-[#F8F6F0] rounded-3xl p-8 sm:p-12 border border-[#E8E5DD] shadow-xl">
            <div className="w-16 h-16 rounded-full bg-[#C9A45C]/20 text-[#C9A45C] flex items-center justify-center mx-auto mb-5">
              <Clock className="w-8 h-8" />
            </div>
            <span className="inline-block bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider px-3.5 py-1 rounded-full mb-4">
              Status: Pending Review
            </span>
            <h1 className="font-serif text-3xl text-[#071B35] font-semibold mb-3">Booking Request Received</h1>
            <p className="text-sm text-[#858B95] mb-8">
              Thank you, <strong>{lastBooking.name}</strong>. Your reservation request has been submitted. Our hotel management team will review and confirm availability shortly.
            </p>
            <div className="bg-white rounded-2xl p-5 border border-[#E8E5DD] text-left text-sm space-y-2.5 mb-8">
              <div className="flex justify-between"><span className="text-[#858B95]">Booking Reference</span><span className="font-mono font-bold text-[#071B35]">{lastBooking.ref}</span></div>
              <div className="flex justify-between"><span className="text-[#858B95]">Room</span><span className="font-semibold text-[#071B35]">{lastBooking.roomName}</span></div>
              <div className="flex justify-between"><span className="text-[#858B95]">Dates</span><span>{lastBooking.checkIn} → {lastBooking.checkOut}</span></div>
              <div className="flex justify-between"><span className="text-[#858B95]">Guests</span><span>{lastBooking.guests}</span></div>
              <div className="flex justify-between pt-2 border-t border-[#E8E5DD] font-bold text-[#071B35]"><span>Estimated Total</span><span className="text-[#C9A45C]">{formatUSD(lastBooking.total)}</span></div>
            </div>
            <button onClick={() => navigate('home')} className="bg-[#071B35] hover:bg-[#C9A45C] hover:text-[#071B35] text-white font-semibold px-8 py-3 rounded-full text-sm transition-colors">
              Return to Homepage
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="page-enter max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-serif text-3xl sm:text-4xl text-[#071B35] font-semibold mb-2">Complete Your Booking Request</h1>
        <p className="text-sm text-[#858B95] mb-8">Reservations remain pending until reviewed and confirmed by Maamuus Hotel management.</p>
        <form
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            setLastBooking({
              ref: `MH-BK-${Math.floor(10000 + Math.random() * 90000)}`,
              name: String(fd.get('name') ?? ''),
              roomName: room.name,
              checkIn: bookingDates.checkIn,
              checkOut: bookingDates.checkOut,
              guests: bookingDates.guests,
              total
            });
            showToast('Booking request submitted! Pending management approval.');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="grid lg:grid-cols-3 gap-8"
        >
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E5DD] space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#071B35] mb-1.5">Full Name *</label>
                <input name="name" type="text" required placeholder="e.g. Ahmed Hassan" className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5DD] text-sm focus:outline-none focus:border-[#C9A45C]" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#071B35] mb-1.5">Phone Number *</label>
                <input name="phone" type="tel" required placeholder="+252 63 ..." className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5DD] text-sm focus:outline-none focus:border-[#C9A45C]" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#071B35] mb-1.5">Email Address (Optional)</label>
              <input name="email" type="email" placeholder="you@example.com" className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5DD] text-sm focus:outline-none focus:border-[#C9A45C]" />
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#071B35] mb-1.5">Check-in</label>
                <input type="date" value={bookingDates.checkIn} onChange={(e) => setBookingDates((p) => ({ ...p, checkIn: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-[#E8E5DD] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#071B35] mb-1.5">Check-out</label>
                <input type="date" value={bookingDates.checkOut} onChange={(e) => setBookingDates((p) => ({ ...p, checkOut: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl border border-[#E8E5DD] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#071B35] mb-1.5">Guests</label>
                <select value={bookingDates.guests} onChange={(e) => setBookingDates((p) => ({ ...p, guests: Number(e.target.value) }))} className="w-full px-3 py-2.5 rounded-xl border border-[#E8E5DD] text-sm">
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#071B35] mb-1.5">Special Requests</label>
              <textarea name="notes" rows={3} placeholder="Airport pickup, early check-in, extra pillows..." className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5DD] text-sm focus:outline-none focus:border-[#C9A45C]" />
            </div>
            <button type="submit" className="w-full bg-[#C9A45C] hover:bg-[#B08C45] text-[#071B35] font-semibold py-3.5 rounded-full text-sm transition-colors">
              Submit Booking Request
            </button>
          </div>
          <div className="bg-[#F8F6F0] rounded-3xl p-6 border border-[#E8E5DD] h-fit space-y-4">
            <img src={room.images[0]} alt={room.name} className="w-full h-44 object-cover rounded-2xl" />
            <h3 className="font-serif text-xl text-[#071B35] font-semibold">{room.name}</h3>
            <div className="space-y-2 text-sm border-t border-[#E8E5DD] pt-4">
              <div className="flex justify-between"><span className="text-[#858B95]">Rate per night</span><span>{formatUSD(room.price)}</span></div>
              <div className="flex justify-between"><span className="text-[#858B95]">Duration</span><span>{nights} night{nights > 1 ? 's' : ''}</span></div>
              <div className="flex justify-between pt-2 border-t border-[#E8E5DD] font-serif text-lg font-bold text-[#071B35]"><span>Estimated Total</span><span className="text-[#C9A45C]">{formatUSD(total)}</span></div>
            </div>
          </div>
        </form>
      </div>
    );
  };

  const renderRestaurant = () => (
    <div className="page-enter">
      <section className="relative min-h-[60vh] flex items-center justify-center bg-[#071B35] text-white overflow-hidden">
        <img src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=80" alt="Maamuus Restaurant" className="absolute inset-0 w-full h-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071B35]/90 via-[#071B35]/50 to-[#071B35]/70" />
        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center py-16">
          <span className="text-[#C9A45C] text-xs font-semibold uppercase tracking-[0.25em]">Fine Dining &amp; Room Service</span>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold mt-3 mb-4">Discover the Taste of Maamuus</h1>
          <p className="text-white/85 mb-8 text-sm sm:text-base">Seasonal Somali heritage meets international culinary craft. Dine in elegance or order directly from your room or table.</p>
          <button onClick={() => navigate('menu')} className="bg-[#C9A45C] hover:bg-[#B08C45] text-[#071B35] font-semibold px-8 py-3.5 rounded-full text-sm transition-colors">
            Explore Our Menu
          </button>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 -mt-8 relative z-20">
        <div className="bg-white rounded-3xl shadow-xl border border-[#E8E5DD] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm">
            <QrCode className="w-6 h-6 text-[#C9A45C] shrink-0" />
            <div>
              <div className="font-semibold text-[#071B35]">Interactive QR Dining Preview</div>
              <div className="text-xs text-[#858B95]">Simulate scanning a Table or Room QR code to lock checkout destination.</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {([
              { id: 'none', label: 'Normal' },
              { id: 'table-7', label: 'Table #7 QR' },
              { id: 'room-204', label: 'Room #204 QR' }
            ] as const).map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setQrMode(m.id);
                  showToast(m.id === 'none' ? 'Exited QR Dining Preview mode.' : m.id === 'table-7' ? 'QR Active: Ordering for Table 7' : 'QR Active: Room Service — Room 204');
                }}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors ${
                  qrMode === m.id ? 'bg-[#071B35] text-[#C9A45C]' : 'bg-[#F8F6F0] text-[#273448]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[#C9A45C] text-xs font-semibold uppercase tracking-[0.25em]">Chef's Selection</span>
            <h2 className="font-serif text-3xl text-[#071B35] font-semibold mt-1">Featured Dishes</h2>
          </div>
          <button onClick={() => navigate('menu')} className="text-sm font-semibold text-[#071B35] hover:text-[#C9A45C] inline-flex items-center gap-1.5">
            View Full Menu <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {MENU_DATA.filter((f) => f.available).slice(0, 4).map((food) => (
            <FoodCard
              key={food.id}
              food={food}
              onOpenDetails={(id) => navigate('food-details', { foodId: id })}
              onAddToCart={addToCart}
            />
          ))}
        </div>
      </section>
    </div>
  );

  const renderMenu = () => {
    const filtered = MENU_DATA.filter((f) => {
      if (foodFilters.category !== 'All' && f.category !== foodFilters.category) return false;
      if (foodFilters.onlyAvailable && !f.available) return false;
      if (foodFilters.search && !f.name.toLowerCase().includes(foodFilters.search.toLowerCase())) return false;
      return true;
    });

    return (
      <div className="page-enter">
        <section className="bg-[#071B35] text-white py-14 text-center px-4">
          <span className="text-[#C9A45C] text-xs font-semibold uppercase tracking-[0.25em]">Digital Menu</span>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold mt-2">Maamuus Restaurant Menu</h1>
        </section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-6 border-b border-[#E8E5DD]">
            {FOOD_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setFoodFilters((p) => ({ ...p, category: cat }))}
                className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                  foodFilters.category === cat ? 'bg-[#071B35] text-[#C9A45C]' : 'bg-[#F8F6F0] text-[#273448] hover:bg-[#C9A45C]/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mb-8">
            <div className="relative max-w-md w-full">
              <Search className="w-4 h-4 text-[#858B95] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search dishes..."
                value={foodFilters.search}
                onChange={(e) => setFoodFilters((p) => ({ ...p, search: e.target.value }))}
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#E8E5DD] text-sm focus:outline-none focus:border-[#C9A45C]"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#273448] cursor-pointer">
              <input
                type="checkbox"
                checked={foodFilters.onlyAvailable}
                onChange={(e) => setFoodFilters((p) => ({ ...p, onlyAvailable: e.target.checked }))}
                className="accent-[#C9A45C]"
              />
              <span>Show Available Only</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filtered.map((food) => (
              <FoodCard
                key={food.id}
                food={food}
                onOpenDetails={(id) => navigate('food-details', { foodId: id })}
                onAddToCart={addToCart}
              />
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderFoodDetails = () => {
    const food = MENU_DATA.find((f) => f.id === selectedFoodId) || MENU_DATA[0];
    const related = MENU_DATA.filter((f) => f.id !== food.id).slice(0, 4);

    return (
      <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center gap-2 text-xs text-[#858B95] mb-6">
          <button onClick={() => navigate('restaurant')} className="hover:text-[#C9A45C]">Restaurant</button>
          <span>/</span>
          <button onClick={() => navigate('menu')} className="hover:text-[#C9A45C]">Menu</button>
          <span>/</span>
          <span className="text-[#071B35] font-medium">{food.name}</span>
        </div>

        <div className="grid lg:grid-cols-2 gap-10 items-start">
          <FoodDetailsImage food={food} />
          <div className="space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="bg-[#F8F6F0] border border-[#E8E5DD] text-[#071B35] text-[11px] font-semibold uppercase px-3 py-1 rounded-full">{food.category}</span>
              <span className={`text-[11px] font-semibold px-3 py-1 rounded-full ${food.available ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                {food.available ? 'Available' : 'Currently Unavailable'}
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#071B35] font-semibold">{food.name}</h1>
            <div className="font-serif text-3xl font-bold text-[#C9A45C]">{formatUSD(food.price)}</div>
            <p className="text-[#273448]/85 leading-relaxed text-sm sm:text-base">{food.fullDesc}</p>
            <div>
              <h3 className="font-semibold text-xs uppercase tracking-wider text-[#858B95] mb-2">Ingredients</h3>
              <div className="flex flex-wrap gap-2">
                {food.ingredients.map((i) => (
                  <span key={i} className="bg-[#F8F6F0] text-[#071B35] text-xs px-3 py-1 rounded-full border border-[#E8E5DD]">{i}</span>
                ))}
              </div>
            </div>
            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {food.available && (
                <div className="flex items-center justify-center border border-[#E8E5DD] rounded-full bg-[#F8F6F0] px-2">
                  <button onClick={() => setFoodDetailQty((q) => Math.max(1, q - 1))} className="w-10 h-11 flex items-center justify-center text-[#071B35]"><Minus className="w-4 h-4" /></button>
                  <span className="w-8 text-center font-semibold text-sm">{foodDetailQty}</span>
                  <button onClick={() => setFoodDetailQty((q) => q + 1)} className="w-10 h-11 flex items-center justify-center text-[#071B35]"><Plus className="w-4 h-4" /></button>
                </div>
              )}
              <button
                onClick={() => addToCart(food.id, foodDetailQty)}
                disabled={!food.available}
                className={`flex-1 py-3.5 rounded-full font-semibold text-sm transition-colors ${
                  food.available
                    ? 'bg-[#071B35] hover:bg-[#C9A45C] hover:text-[#071B35] text-white'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                {food.available ? `Add to Cart — ${formatUSD(food.price * foodDetailQty)}` : 'Currently Unavailable'}
              </button>
              <button onClick={() => navigate('cart')} className="py-3.5 px-6 rounded-full border border-[#071B35] text-[#071B35] font-semibold text-sm hover:bg-[#F8F6F0] transition-colors">
                View Cart
              </button>
            </div>
          </div>
        </div>

        <section className="mt-20 pt-12 border-t border-[#E8E5DD]">
          <h2 className="font-serif text-3xl text-[#071B35] font-semibold mb-2">You May Also Like</h2>
          <p className="text-sm text-[#858B95] mb-8">Explore more delicious choices from our restaurant.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((f) => (
              <FoodCard
                key={f.id}
                food={f}
                compact
                onOpenDetails={(id) => navigate('food-details', { foodId: id })}
                onAddToCart={addToCart}
              />
            ))}
          </div>
        </section>
      </div>
    );
  };

  const renderCart = () => {
    if (cart.length === 0) {
      return (
        <div className="page-enter max-w-xl mx-auto px-4 py-24 text-center">
          <div className="w-20 h-20 rounded-full bg-[#F8F6F0] text-[#C9A45C] flex items-center justify-center mx-auto mb-5">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h1 className="font-serif text-3xl text-[#071B35] font-semibold mb-3">Your Shopping Cart is Empty</h1>
          <p className="text-sm text-[#858B95] mb-8">Browse our digital restaurant menu to add dishes for table ordering or room service.</p>
          <button onClick={() => navigate('menu')} className="bg-[#C9A45C] hover:bg-[#B08C45] text-[#071B35] font-semibold px-8 py-3.5 rounded-full text-sm transition-colors">
            Explore Menu
          </button>
        </div>
      );
    }

    return (
      <div className="page-enter max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-serif text-3xl sm:text-4xl text-[#071B35] font-semibold mb-8">Shopping Cart</h1>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate('food-details', { foodId: item.id })}
                className="flex gap-4 p-4 rounded-2xl border border-[#E8E5DD] bg-white items-center hover:border-[#C9A45C] hover:shadow-md transition-all cursor-pointer group"
              >
                <img src={item.image} alt={item.name} className="w-20 h-20 rounded-xl object-cover shrink-0 group-hover:scale-105 transition-transform" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif text-lg text-[#071B35] font-semibold truncate group-hover:text-[#C9A45C] transition-colors">{item.name}</h3>
                  <p className="text-sm text-[#C9A45C] font-semibold">{formatUSD(item.price)}</p>
                </div>
                <div onClick={(e) => e.stopPropagation()} className="flex items-center border border-[#E8E5DD] rounded-full bg-[#F8F6F0]">
                  <button onClick={() => updateCartQty(item.id, -1)} className="w-8 h-8 flex items-center justify-center"><Minus className="w-3.5 h-3.5" /></button>
                  <span className="px-2 text-sm font-semibold">{item.qty}</span>
                  <button onClick={() => updateCartQty(item.id, 1)} className="w-8 h-8 flex items-center justify-center"><Plus className="w-3.5 h-3.5" /></button>
                </div>
                <button onClick={(e) => { e.stopPropagation(); removeFromCart(item.id); }} className="text-[#858B95] hover:text-red-500 p-2" aria-label="Remove">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="bg-[#F8F6F0] rounded-3xl p-6 border border-[#E8E5DD] h-fit space-y-4">
            <h3 className="font-serif text-xl text-[#071B35] font-semibold">Order Summary</h3>
            <div className="flex justify-between text-sm"><span className="text-[#858B95]">Subtotal</span><span>{formatUSD(cartSubtotal)}</span></div>
            <div className="flex justify-between font-serif text-xl font-bold text-[#071B35] pt-3 border-t border-[#E8E5DD]"><span>Total</span><span className="text-[#C9A45C]">{formatUSD(cartSubtotal)}</span></div>
            <button onClick={() => navigate('checkout')} className="w-full bg-[#C9A45C] hover:bg-[#B08C45] text-[#071B35] font-semibold py-3.5 rounded-full text-sm transition-colors">Proceed to Checkout</button>
            <button onClick={() => navigate('menu')} className="w-full border border-[#071B35] text-[#071B35] font-semibold py-3 rounded-full text-sm hover:bg-white transition-colors">Continue Shopping</button>
          </div>
        </div>
      </div>
    );
  };

  const renderCheckout = () => {
    const lockedTable = qrMode === 'table-7';
    const lockedRoom = qrMode === 'room-204';
    const defaultLoc = lockedTable ? 'Table 7' : lockedRoom ? 'Room 204' : '';

    return (
      <div className="page-enter max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-serif text-3xl sm:text-4xl text-[#071B35] font-semibold mb-8">Restaurant Checkout</h1>
        <form
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            if (cart.length === 0) {
              showToast('Your cart is empty.', 'error');
              return;
            }
            const fd = new FormData(e.currentTarget);
            setLastOrder({
              ref: `MH-ORD-${Math.floor(10000 + Math.random() * 90000)}`,
              destination: String(fd.get('dest') ?? defaultLoc),
              type: lockedRoom ? 'ROOM SERVICE' : lockedTable ? 'TABLE ORDER' : checkoutType,
              customerName: String(fd.get('name') ?? ''),
              total: cartSubtotal,
              items: [...cart]
            });
            setCart([]);
            showToast('Order received! Thank you for dining with Maamuus Hotel.');
            navigate('order-confirmation');
          }}
          className="grid lg:grid-cols-3 gap-8"
        >
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E5DD] space-y-5">
            {lockedTable || lockedRoom ? (
              <div className="bg-[#C9A45C]/15 border border-[#C9A45C] text-[#071B35] rounded-2xl p-4 text-sm font-semibold flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#C9A45C]" />
                <span>Assigned via QR Code: {defaultLoc} (Editing Locked)</span>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-[#071B35] mb-2">Service Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {(['TABLE ORDER', 'ROOM SERVICE'] as const).map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setCheckoutType(t)}
                      className={`py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                        checkoutType === t ? 'bg-[#071B35] text-[#C9A45C] border-[#071B35]' : 'bg-[#F8F6F0] text-[#273448] border-[#E8E5DD]'
                      }`}
                    >
                      {t === 'TABLE ORDER' ? 'Table Order (Dine-in)' : 'Room Service'}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#071B35] mb-1.5">Table or Room Number *</label>
              <input
                name="dest"
                type="text"
                required
                defaultValue={defaultLoc}
                readOnly={lockedTable || lockedRoom}
                placeholder="e.g. Table 7 or Room 204"
                className={`w-full px-4 py-2.5 rounded-xl border border-[#E8E5DD] text-sm ${lockedTable || lockedRoom ? 'bg-[#F8F6F0] text-[#858B95] cursor-not-allowed' : ''}`}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#071B35] mb-1.5">Your Name *</label>
                <input name="name" type="text" required placeholder="Full Name" className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5DD] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#071B35] mb-1.5">Phone Number *</label>
                <input name="phone" type="tel" required placeholder="+252 63 ..." className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5DD] text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#071B35] mb-1.5">Special Instructions</label>
              <textarea name="notes" rows={3} placeholder="Allergies, extra sauce, spice level..." className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5DD] text-sm" />
            </div>
            <button type="submit" className="w-full bg-[#C9A45C] hover:bg-[#B08C45] text-[#071B35] font-semibold py-3.5 rounded-full text-sm transition-colors">
              Place Order — {formatUSD(cartSubtotal)}
            </button>
          </div>
          <div className="bg-[#F8F6F0] rounded-3xl p-6 border border-[#E8E5DD] h-fit space-y-4">
            <h3 className="font-serif text-xl text-[#071B35] font-semibold">Items ({cartCount})</h3>
            <div className="space-y-2 text-sm max-h-60 overflow-y-auto">
              {cart.map((i) => (
                <div key={i.id} className="flex justify-between">
                  <span>{i.qty}× {i.name}</span>
                  <span className="font-semibold">{formatUSD(i.price * i.qty)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between pt-3 border-t border-[#E8E5DD] font-serif text-xl font-bold text-[#071B35]">
              <span>Total</span><span className="text-[#C9A45C]">{formatUSD(cartSubtotal)}</span>
            </div>
          </div>
        </form>
      </div>
    );
  };

  const renderOrderConfirmation = () => {
    if (!lastOrder) return renderMenu();
    return (
      <div className="page-enter max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-3xl border border-[#E8E5DD] shadow-xl p-6 sm:p-10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="font-serif text-3xl text-[#071B35] font-semibold">Your Order Has Been Received</h1>
            <p className="text-sm text-[#858B95] mt-1">
              Order Reference: <strong className="text-[#071B35] font-mono">{lastOrder.ref}</strong> • Destination: <strong className="text-[#071B35]">{lastOrder.destination}</strong>
            </p>
            <p className="text-xs text-[#858B95] mt-2">Our culinary team is preparing your order. Thank you for dining with Maamuus Hotel.</p>
          </div>
          <div className="bg-[#F8F6F0] rounded-2xl p-5 space-y-2 text-sm mb-8">
            {lastOrder.items.map((i) => (
              <div key={i.id} className="flex justify-between">
                <span>{i.qty}× {i.name}</span>
                <span className="font-semibold">{formatUSD(i.price * i.qty)}</span>
              </div>
            ))}
            <div className="flex justify-between pt-3 border-t border-[#E8E5DD] font-serif text-lg font-bold text-[#071B35]">
              <span>Total</span><span className="text-[#C9A45C]">{formatUSD(lastOrder.total)}</span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <button onClick={() => navigate('menu')} className="bg-[#C9A45C] hover:bg-[#B08C45] text-[#071B35] font-semibold px-7 py-3 rounded-full text-sm transition-colors">Back to Menu</button>
            <button onClick={() => navigate('home')} className="border border-[#071B35] text-[#071B35] hover:bg-[#071B35] hover:text-white font-semibold px-7 py-3 rounded-full text-sm transition-colors">Return Home</button>
          </div>
        </div>
      </div>
    );
  };

  const renderEvents = () => (
    <div className="page-enter">
      <section className="bg-[#071B35] text-white py-16 text-center px-4">
        <span className="text-[#C9A45C] text-xs font-semibold uppercase tracking-[0.25em]">Gatherings</span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold mt-2">Events &amp; Conference Hall</h1>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        <div className="grid md:grid-cols-2 gap-8">
          {EVENT_SPACES.map((space) => (
            <article key={space.name} className="bg-white rounded-3xl overflow-hidden border border-[#E8E5DD] shadow-sm">
              <div className="h-60 img-zoom overflow-hidden"><img src={space.image} alt={space.name} className="w-full h-full object-cover" /></div>
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-2xl text-[#071B35] font-semibold">{space.name}</h3>
                  <span className="text-xs font-semibold bg-[#F8F6F0] text-[#C9A45C] px-3 py-1 rounded-full border border-[#E8E5DD]">{space.capacity}</span>
                </div>
                <p className="text-sm text-[#858B95]">{space.desc}</p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {space.types.map((t) => <span key={t} className="text-xs text-[#273448] flex items-center gap-1"><Check className="w-3.5 h-3.5 text-[#C9A45C]" /> {t}</span>)}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="max-w-4xl mx-auto bg-[#F8F6F0] rounded-3xl p-6 sm:p-10 border border-[#E8E5DD]">
          {eventSubmitted ? (
            <div className="text-center py-8 space-y-4">
              <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
              <h2 className="font-serif text-3xl text-[#071B35] font-semibold">Inquiry Received</h2>
              <p className="text-sm text-[#858B95]">Our events team will contact you shortly to discuss availability and bespoke packages.</p>
              <button onClick={() => setEventSubmitted(false)} className="bg-[#071B35] text-white px-6 py-2.5 rounded-full text-sm font-semibold">Send Another Inquiry</button>
            </div>
          ) : (
            <>
              <h2 className="font-serif text-3xl text-[#071B35] font-semibold mb-2">Send an Event Inquiry</h2>
              <p className="text-sm text-[#858B95] mb-6">Tell us about your conference, wedding, diplomatic dinner, or corporate workshop.</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setEventSubmitted(true);
                  showToast('Event inquiry sent! Our events team will contact you shortly.');
                }}
                className="grid sm:grid-cols-2 gap-4"
              >
                <input required type="text" placeholder="Full Name *" className="px-4 py-3 rounded-xl border border-[#E8E5DD] bg-white text-sm" />
                <input required type="tel" placeholder="Phone Number *" className="px-4 py-3 rounded-xl border border-[#E8E5DD] bg-white text-sm" />
                <select className="px-4 py-3 rounded-xl border border-[#E8E5DD] bg-white text-sm">
                  <option>Conference / Summit</option>
                  <option>Wedding / Gala</option>
                  <option>Corporate Workshop</option>
                  <option>Private Dinner</option>
                </select>
                <input type="date" className="px-4 py-3 rounded-xl border border-[#E8E5DD] bg-white text-sm" />
                <input type="number" placeholder="Estimated Guests" className="px-4 py-3 rounded-xl border border-[#E8E5DD] bg-white text-sm sm:col-span-2" />
                <textarea rows={3} placeholder="Additional details..." className="px-4 py-3 rounded-xl border border-[#E8E5DD] bg-white text-sm sm:col-span-2" />
                <button type="submit" className="sm:col-span-2 bg-[#071B35] hover:bg-[#C9A45C] hover:text-[#071B35] text-white font-semibold py-3.5 rounded-full text-sm transition-colors">
                  Send Event Inquiry
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </div>
  );

  const renderGallery = () => {
    const cats = ['All', 'Hotel Rooms', 'Restaurant', 'Events'];
    const filtered = galleryFilter === 'All' ? GALLERY_DATA : GALLERY_DATA.filter((g) => g.category === galleryFilter);
    return (
      <div className="page-enter">
        <section className="bg-[#071B35] text-white py-16 text-center px-4">
          <span className="text-[#C9A45C] text-xs font-semibold uppercase tracking-[0.25em]">Visual Showcase</span>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold mt-2">Gallery</h1>
        </section>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setGalleryFilter(c)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                  galleryFilter === c ? 'bg-[#071B35] text-[#C9A45C]' : 'bg-[#F8F6F0] text-[#273448]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((g, i) => (
              <button
                key={g.url}
                onClick={() => openLightbox(filtered, i)}
                className="img-zoom rounded-2xl overflow-hidden h-64 relative group"
              >
                <img src={g.url} alt={g.caption} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-[#071B35]/0 group-hover:bg-[#071B35]/50 transition-colors flex items-end p-4 text-left">
                  <span className="text-white text-sm font-serif opacity-0 group-hover:opacity-100 transition-opacity">{g.caption}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  };

  const renderAbout = () => (
    <div className="page-enter">
      <section className="bg-[#071B35] text-white py-16 text-center px-4">
        <span className="text-[#C9A45C] text-xs font-semibold uppercase tracking-[0.25em]">Our Identity</span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold mt-2">About Maamuus Hotel</h1>
      </section>
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-10">
        <img
          src={HOTEL_IMAGES[0].src}
          alt="Hotel exterior reference photo"
          className="w-full h-80 sm:h-96 object-cover rounded-3xl shadow-xl"
        />
        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div>
            <h2 className="font-serif text-3xl text-[#071B35] font-semibold mb-4">A Welcoming Stay in Hargeisa</h2>
            <p className="text-[#858B95] leading-relaxed text-sm sm:text-base">
              Maamuus Hotel welcomes guests to Hargeisa, Somaliland, with comfortable rooms, on-site dining, and spaces for meetings and events. We bring modern comforts together with the warmth of Somali hospitality to make every stay relaxing and memorable.
            </p>
          </div>
          <div className="bg-[#F8F6F0] rounded-3xl p-6 border border-[#E8E5DD] space-y-3 text-sm">
            <div className="font-serif text-xl text-[#071B35] font-semibold">Core Values</div>
            <div className="flex items-center gap-2"><Award className="w-4 h-4 text-[#C9A45C]" /> Uncompromising Quality &amp; Cleanliness</div>
            <div className="flex items-center gap-2"><HeartHandshake className="w-4 h-4 text-[#C9A45C]" /> Genuine Somali Hospitality</div>
            <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-[#C9A45C]" /> Guest Privacy, Safety &amp; Comfort</div>
          </div>
        </div>
      </section>
    </div>
  );

  const renderContact = () => (
    <div className="page-enter">
      <section className="bg-[#071B35] text-white py-16 text-center px-4">
        <span className="text-[#C9A45C] text-xs font-semibold uppercase tracking-[0.25em]">Get in Touch</span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold mt-2">Contact &amp; Location</h1>
      </section>
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid lg:grid-cols-2 gap-10">
        <div className="bg-[#F8F6F0] rounded-3xl p-8 border border-[#E8E5DD] space-y-5 h-fit">
          <h2 className="font-serif text-2xl text-[#071B35] font-semibold">Maamuus Hotel Hargeisa</h2>
          <div className="space-y-4 text-sm text-[#273448]">
            <p className="flex items-start gap-3"><MapPin className="w-5 h-5 text-[#C9A45C] shrink-0" /> Airport Road, Jigjiga Yar District, Hargeisa, Somaliland</p>
            <p className="flex items-center gap-3"><Phone className="w-5 h-5 text-[#C9A45C] shrink-0" /> +252 63 441 0000</p>
            <p className="flex items-center gap-3"><Mail className="w-5 h-5 text-[#C9A45C] shrink-0" /> reservations@maamuushotel.com</p>
          </div>
          <a
            href="https://wa.me/252634410000"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#25D366] text-white font-semibold px-5 py-2.5 rounded-full text-xs hover:opacity-90 transition-opacity"
          >
            <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
          </a>
        </div>
        <div className="bg-white rounded-3xl p-8 border border-[#E8E5DD]">
          {contactSubmitted ? (
            <div className="text-center py-10 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="font-serif text-2xl text-[#071B35] font-semibold">Message Sent</h3>
              <p className="text-sm text-[#858B95]">Thank you for contacting Maamuus Hotel. Our concierge will respond shortly.</p>
              <button onClick={() => setContactSubmitted(false)} className="bg-[#071B35] text-white px-6 py-2.5 rounded-full text-xs font-semibold">Send Another Message</button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setContactSubmitted(true);
                showToast('Thank you for your message! Our concierge will reply shortly.');
              }}
              className="space-y-4"
            >
              <h2 className="font-serif text-2xl text-[#071B35] font-semibold mb-2">Send a Message</h2>
              <input required type="text" placeholder="Full Name *" className="w-full px-4 py-3 rounded-xl border border-[#E8E5DD] text-sm" />
              <input required type="tel" placeholder="Phone Number *" className="w-full px-4 py-3 rounded-xl border border-[#E8E5DD] text-sm" />
              <input type="text" placeholder="Subject" className="w-full px-4 py-3 rounded-xl border border-[#E8E5DD] text-sm" />
              <textarea required rows={4} placeholder="Your Message *" className="w-full px-4 py-3 rounded-xl border border-[#E8E5DD] text-sm" />
              <button type="submit" className="w-full bg-[#C9A45C] hover:bg-[#B08C45] text-[#071B35] font-semibold py-3.5 rounded-full text-sm transition-colors">
                Send Message
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );

  // ==================== MAIN LAYOUT ====================
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#273448] selection:bg-[#C9A45C] selection:text-white">
      <GlobalStyles />

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#071B35]/95 backdrop-blur-md text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <button onClick={() => navigate('home')} className="flex items-center gap-3 text-left group focus:outline-none">
            <div className="w-10 h-10 rounded-full border border-[#C9A45C] flex items-center justify-center bg-[#0E284D] text-[#C9A45C] font-serif text-lg font-bold tracking-wider group-hover:bg-[#C9A45C] group-hover:text-[#071B35] transition-colors">
              M
            </div>
            <div className="leading-tight">
              <div className="font-serif text-lg sm:text-xl tracking-widest font-semibold text-white">MAAMUUS</div>
              <div className="text-[10px] tracking-[0.26em] text-[#C9A45C] uppercase">Hotel • Hargeisa</div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-medium text-white/85" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`py-1 transition-colors hover:text-[#C9A45C] ${
                  isNavActive(item.id) ? 'text-[#C9A45C] border-b-2 border-[#C9A45C]' : ''
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button onClick={() => setIsCartOpen(true)} aria-label="Open Cart" className="relative p-2.5 rounded-full hover:bg-white/10 transition-colors text-white">
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-[#C9A45C] text-[#071B35] text-[11px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            <button onClick={() => navigate('rooms')} className="hidden sm:inline-flex items-center bg-[#C9A45C] hover:bg-[#B08C45] text-[#071B35] font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-full transition-all shadow-md">
              Book Your Stay
            </button>
            <button onClick={() => setIsMobileMenuOpen(true)} aria-label="Open Menu" className="lg:hidden p-2 rounded-full hover:bg-white/10 text-white">
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>

        {qrMode !== 'none' && (
          <div className="bg-[#C9A45C] text-[#071B35] text-xs sm:text-sm font-semibold py-2 px-4 text-center">
            <div className="max-w-7xl mx-auto flex items-center justify-center gap-3 flex-wrap">
              <span className="flex items-center gap-1.5">
                <QrCode className="w-4 h-4" />
                {qrMode === 'table-7' ? 'Ordering for Table 7 (QR Verified Session)' : 'Room Service — Room 204 (QR Verified Session)'}
              </span>
              <button onClick={() => { setQrMode('none'); showToast('Exited QR Dining Preview mode.'); }} className="underline text-[#071B35]/80 hover:text-[#071B35] text-xs">
                Exit QR Preview
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Slide-Out Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div onClick={() => setIsMobileMenuOpen(false)} className="absolute inset-0 bg-[#071B35]/60 backdrop-blur-sm" />
          <div className="absolute right-0 top-0 bottom-0 w-72 max-w-[85vw] bg-[#071B35] text-white shadow-2xl flex flex-col">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <div className="font-serif text-lg tracking-wider">MAAMUUS</div>
                <div className="text-[10px] tracking-[0.25em] text-[#C9A45C] uppercase">Menu</div>
              </div>
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 rounded-full hover:bg-white/10"><X className="w-5 h-5" /></button>
            </div>
            <nav className="p-4 flex-1 overflow-y-auto space-y-1 text-sm">
              {[
                { id: 'home', label: 'Home', icon: Home },
                { id: 'rooms', label: 'Rooms & Suites', icon: BedDouble },
                { id: 'restaurant', label: 'Restaurant', icon: Utensils },
                { id: 'menu', label: 'Digital Food Menu', icon: UtensilsCrossed },
                { id: 'events', label: 'Events & Hall', icon: CalendarHeart },
                { id: 'gallery', label: 'Gallery', icon: ImageIcon },
                { id: 'about', label: 'About Us', icon: Info },
                { id: 'contact', label: 'Contact', icon: Phone }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/10 flex items-center gap-3"
                >
                  <item.icon className="w-4 h-4 text-[#C9A45C]" /> {item.label}
                </button>
              ))}
            </nav>
            <div className="p-4 border-t border-white/10">
              <button onClick={() => navigate('rooms')} className="w-full bg-[#C9A45C] text-[#071B35] font-semibold py-3 rounded-full text-sm">Book Your Stay</button>
            </div>
          </div>
        </div>
      )}

      {/* Main Dynamic View */}
      <main className="flex-1">
        {route === 'home' && renderHome()}
        {route === 'rooms' && renderRooms()}
        {route === 'room-details' && renderRoomDetails()}
        {route === 'booking' && renderBooking()}
        {route === 'restaurant' && renderRestaurant()}
        {route === 'menu' && renderMenu()}
        {route === 'food-details' && renderFoodDetails()}
        {route === 'cart' && renderCart()}
        {route === 'checkout' && renderCheckout()}
        {route === 'order-confirmation' && renderOrderConfirmation()}
        {route === 'events' && renderEvents()}
        {route === 'gallery' && renderGallery()}
        {route === 'about' && renderAbout()}
        {route === 'contact' && renderContact()}
      </main>

      {/* Footer */}
      <footer className="bg-[#071B35] text-white pt-16 pb-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full border border-[#C9A45C] flex items-center justify-center text-[#C9A45C] font-serif text-lg font-bold">M</div>
                <div>
                  <div className="font-serif text-xl tracking-widest">MAAMUUS</div>
                  <div className="text-[10px] tracking-[0.25em] text-[#C9A45C] uppercase">Hotel • Hargeisa</div>
                </div>
              </div>
              <p className="text-white/70 text-sm leading-relaxed">Refined five-star hospitality, tranquil suites, and signature dining in the heart of Hargeisa, Somaliland.</p>
            </div>
            <div>
              <h4 className="font-serif text-lg text-[#C9A45C] mb-4">Explore</h4>
              <ul className="space-y-2.5 text-sm text-white/75">
                <li><button onClick={() => navigate('home')} className="hover:text-[#C9A45C]">Home</button></li>
                <li><button onClick={() => navigate('rooms')} className="hover:text-[#C9A45C]">Rooms &amp; Suites</button></li>
                <li><button onClick={() => navigate('restaurant')} className="hover:text-[#C9A45C]">Restaurant &amp; Dining</button></li>
                <li><button onClick={() => navigate('events')} className="hover:text-[#C9A45C]">Events &amp; Meetings</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-serif text-lg text-[#C9A45C] mb-4">Guest Services</h4>
              <ul className="space-y-2.5 text-sm text-white/75">
                <li><button onClick={() => navigate('menu')} className="hover:text-[#C9A45C]">Digital Food Menu</button></li>
                <li><button onClick={() => navigate('cart')} className="hover:text-[#C9A45C]">Shopping Cart</button></li>
                <li><button onClick={() => navigate('gallery')} className="hover:text-[#C9A45C]">Visual Gallery</button></li>
                <li><button onClick={() => navigate('about')} className="hover:text-[#C9A45C]">About Maamuus</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-serif text-lg text-[#C9A45C] mb-4">Contact &amp; Location</h4>
              <ul className="space-y-3 text-sm text-white/75">
                <li className="flex items-start gap-2.5"><MapPin className="w-4 h-4 text-[#C9A45C] shrink-0 mt-0.5" /><span>Airport Road, Jigjiga Yar District, Hargeisa, Somaliland</span></li>
                <li className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-[#C9A45C] shrink-0" /><span>+252 63 441 0000</span></li>
                <li className="flex items-center gap-2.5"><Mail className="w-4 h-4 text-[#C9A45C] shrink-0" /><span>reservations@maamuushotel.com</span></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
            <p>&copy; 2026 Maamuus Hotel, Hargeisa, Somaliland. All rights reserved.</p>
            <p>Luxury Hospitality React Application</p>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E8E5DD] shadow-[0_-4px_20px_rgba(7,27,53,0.08)]">
        <div className="grid grid-cols-4 h-[64px]">
          {[
            { id: 'home', label: 'Home', icon: Home },
            { id: 'rooms', label: 'Rooms', icon: BedDouble },
            { id: 'restaurant', label: 'Restaurant', icon: Utensils }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center justify-center gap-1 text-xs ${
                isNavActive(item.id) ? 'text-[#071B35] font-semibold' : 'text-[#858B95]'
              }`}
            >
              <item.icon className="w-5 h-5" /><span>{item.label}</span>
            </button>
          ))}
          <button onClick={() => setIsMobileMenuOpen(true)} className="flex flex-col items-center justify-center gap-1 text-xs text-[#858B95]">
            <LayoutGrid className="w-5 h-5" /><span>More</span>
          </button>
        </div>
      </nav>

      {/* Mobile Floating Cart Pill */}
      {cartCount > 0 && (
        <button
          onClick={() => setIsCartOpen(true)}
          className="lg:hidden fixed bottom-[80px] left-1/2 -translate-x-1/2 z-40 bg-[#071B35] text-white px-5 py-3 rounded-full shadow-xl border border-[#C9A45C]/40 flex items-center gap-3 text-sm font-semibold"
        >
          <ShoppingBag className="w-4 h-4 text-[#C9A45C]" />
          <span>{cartCount} item{cartCount > 1 ? 's' : ''} • {formatUSD(cartSubtotal)}</span>
        </button>
      )}

      {/* Floating WhatsApp & Back-to-Top */}
      <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-30 flex flex-col items-center gap-3">
        {showBackToTop && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to Top"
            className="w-11 h-11 rounded-full bg-white text-[#071B35] border border-[#E8E5DD] shadow-lg hover:bg-[#F8F6F0] flex items-center justify-center"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
        )}
        <a
          href="https://wa.me/252634410000"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp Concierge"
          className="w-12 h-12 rounded-full bg-[#25D366] text-white shadow-xl hover:scale-105 transition-transform flex items-center justify-center"
        >
          <MessageCircle className="w-6 h-6" />
        </a>
      </div>

      {/* Slide-Over Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50">
          <div onClick={() => setIsCartOpen(false)} className="absolute inset-0 bg-[#071B35]/50 backdrop-blur-sm" />
          <aside className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl flex flex-col">
            <div className="p-5 border-b border-[#E8E5DD] flex items-center justify-between bg-[#F8F6F0]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#C9A45C]" />
                <h3 className="font-serif text-xl text-[#071B35]">Your Order</h3>
              </div>
              <button onClick={() => setIsCartOpen(false)} className="p-2 rounded-full hover:bg-[#E8E5DD]/60 text-[#071B35]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="w-16 h-16 rounded-full bg-[#F8F6F0] flex items-center justify-center text-[#C9A45C] mb-4">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h4 className="font-serif text-xl text-[#071B35] mb-2">Your cart is empty</h4>
                  <p className="text-sm text-[#858B95] mb-6">Explore our chef-crafted dishes and add your favorites.</p>
                  <button onClick={() => { setIsCartOpen(false); navigate('menu'); }} className="bg-[#071B35] text-white px-6 py-2.5 rounded-full text-sm font-medium">Explore Menu</button>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex gap-3 p-3 rounded-2xl border border-[#E8E5DD] bg-white hover:border-[#C9A45C] hover:shadow-md transition-all group">
                    <img
                      src={item.image}
                      alt={item.name}
                      onClick={() => { setIsCartOpen(false); navigate('food-details', { foodId: item.id }); }}
                      className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#F8F6F0] cursor-pointer group-hover:scale-105 transition-transform"
                    />
                    <div className="flex-1 min-w-0">
                      <h5
                        onClick={() => { setIsCartOpen(false); navigate('food-details', { foodId: item.id }); }}
                        className="font-serif text-sm font-semibold text-[#071B35] truncate cursor-pointer hover:text-[#C9A45C] transition-colors"
                      >
                        {item.name}
                      </h5>
                      <p className="text-xs text-[#C9A45C] font-semibold mt-0.5">{formatUSD(item.price)}</p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-[#E8E5DD] rounded-full bg-[#F8F6F0]">
                          <button onClick={(e) => { e.stopPropagation(); updateCartQty(item.id, -1); }} className="w-7 h-7 flex items-center justify-center text-[#071B35] hover:text-[#C9A45C]"><Minus className="w-3 h-3" /></button>
                          <span className="px-2.5 text-xs font-semibold">{item.qty}</span>
                          <button onClick={(e) => { e.stopPropagation(); updateCartQty(item.id, 1); }} className="w-7 h-7 flex items-center justify-center text-[#071B35] hover:text-[#C9A45C]"><Plus className="w-3 h-3" /></button>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); removeFromCart(item.id); }} className="text-[#858B95] hover:text-red-500 p-1" aria-label="Remove item">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            {cart.length > 0 && (
              <div className="p-5 border-t border-[#E8E5DD] bg-[#F8F6F0]/60 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#858B95]">Subtotal</span>
                  <span className="font-serif text-xl font-bold text-[#071B35]">{formatUSD(cartSubtotal)}</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button onClick={() => { setIsCartOpen(false); navigate('cart'); }} className="py-3 rounded-full border border-[#071B35] text-[#071B35] font-semibold text-xs sm:text-sm hover:bg-[#071B35] hover:text-white transition-colors">View Full Cart</button>
                  <button onClick={() => { setIsCartOpen(false); navigate('checkout'); }} className="py-3 rounded-full bg-[#C9A45C] text-[#071B35] font-semibold text-xs sm:text-sm hover:bg-[#B08C45] transition-colors">Checkout</button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightbox.open && lightbox.images.length > 0 && (
        <div className="fixed inset-0 z-[60] bg-[#071B35]/95 backdrop-blur-md flex flex-col">
          <div className="p-4 sm:p-6 flex items-center justify-between text-white">
            <span className="text-sm font-medium tracking-wider text-[#C9A45C]">{lightbox.index + 1} / {lightbox.images.length}</span>
            <button onClick={closeLightbox} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"><X className="w-6 h-6" /></button>
          </div>
          <div className="flex-1 relative flex items-center justify-center px-4 sm:px-16 pb-8">
            <button onClick={prevLightbox} className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/10 hover:bg-[#C9A45C] hover:text-[#071B35] text-white transition-colors"><ChevronLeft className="w-6 h-6" /></button>
            <div className="max-w-5xl w-full flex flex-col items-center">
              <img
                src={typeof activeLightboxImage === 'string' ? activeLightboxImage : activeLightboxImage.url}
                alt=""
                className="max-h-[72vh] w-auto rounded-2xl shadow-2xl object-contain"
              />
              {typeof activeLightboxImage !== 'string' && activeLightboxImage.caption && (
                <p className="mt-4 text-white/85 text-sm sm:text-base font-serif text-center">{activeLightboxImage.caption}</p>
              )}
            </div>
            <button onClick={nextLightbox} className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/10 hover:bg-[#C9A45C] hover:text-[#071B35] text-white transition-colors"><ChevronRight className="w-6 h-6" /></button>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      <div className="fixed top-24 right-4 z-[70] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto bg-[#071B35] text-white border-l-4 ${
              t.type === 'error' ? 'border-red-500' : 'border-[#C9A45C]'
            } rounded-xl shadow-2xl px-4 py-3 flex items-center gap-3 text-sm`}
          >
            {t.type === 'error' ? <AlertCircle className="w-5 h-5 text-red-400 shrink-0" /> : <CheckCircle2 className="w-5 h-5 text-[#C9A45C] shrink-0" />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}