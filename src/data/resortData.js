export const BRAND = {
  name: "Kalash Vatika Resort",
  tagline: "शुभेच्छा का उत्सव, हमारे साथ...",
  location: "Lohajar, Khotta Bazar, Hata-Pipraich Road, Gorakhpur (U.P.)",
  phoneDisplay: "+91 72358 30554",
  phoneHref: "tel:+917235830554",
  whatsappNumber: "917235830554",
  director: "Er. Swatantra Prakash Singh",
  mapsUrl: "https://maps.google.com/?q=Kalash+Vatika+Resort+Gorakhpur",
};

export function makeWhatsAppLink(message) {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

// ==================================================
// ALL 17 MAJOR SERVICES (Available at Kalash Vatika Resort)
// ==================================================
export const MAJOR_SERVICES = [
  {
    id: "wedding-ceremonies",
    categoryId: "weddings",
    icon: "💍",
    title: "Wedding Ceremonies & Wedding Events",
    detail:
      "Book our resort for grand traditional mandaps, heritage lawns, and auspicious wedding rituals crafted with royal grace.",
    highlights: ["Sprawling Wedding Lawns", "Floral Mandap Setup", "Ceremonial Stage"],
    image: "/images/hero/royal-weddings.jpg",
    capacity: "Up to 800+ Guests",
  },
  {
    id: "receptions-farewell",
    categoryId: "weddings",
    icon: "🎉",
    title: "Weddings, Receptions & Farewell Ceremonies",
    detail:
      "Host multi-function celebrations under one roof — from baraat welcomes and receptions to heartfelt vidaai and farewell ceremonies.",
    highlights: ["Multi-Day Resort Booking", "VIP Stage & Lighting", "Full Guest Flow"],
    image: "/images/events/royal-reception.jpg",
    capacity: "100 – 800 Guests",
  },
  {
    id: "birthday-anniversary",
    categoryId: "social",
    icon: "🎂",
    title: "Birthday & Anniversary Parties",
    detail:
      "Celebrate milestones at our resort with custom balloon and floral backdrops, curated dining, music, and warm ambient lighting.",
    highlights: ["Custom Theme Backdrops", "Music & Sound System", "Dedicated Catering"],
    image: "/images/events/sangeet-night.jpg",
    capacity: "50 – 400 Guests",
  },
  {
    id: "family-get-togethers",
    categoryId: "private",
    icon: "👨‍👩‍👧‍👦",
    title: "Family Parties & Get-Togethers",
    detail:
      "Enjoy private courtyards and lawns right at our resort for family reunions, festive evenings, mundan, and joyful dinners.",
    highlights: ["Private Courtyard Access", "Comfort Seating", "Family-Friendly Spaces"],
    image: "/images/hero/royal-courtyard.jpg",
    capacity: "40 – 300 Guests",
  },
  {
    id: "meeting-conferences",
    categoryId: "corporate",
    icon: "🏢",
    title: "Meeting Halls & Conference Facilities",
    detail:
      "Reserve our indoor air-conditioned halls for business meetings, corporate conferences, product launches, and formal gatherings.",
    highlights: ["Audio-Visual Setup", "Formal Seating Layouts", "Refreshment Service"],
    image: "/images/services/seminar-hall.jpg",
    capacity: "50 – 350 Delegates",
  },
  {
    id: "swimming-pool",
    categoryId: "social",
    icon: "🏊",
    title: "Swimming Pool & Pool Parties",
    detail:
      "Our sparkling on-site swimming pool is ready for refreshing pool parties, birthdays, cabanas, DJ music, and poolside snacks.",
    highlights: ["Clean Filtered Pool", "Cabana & Sunset Deck", "Poolside DJ & Mocktails"],
    image: "/images/hero/pool-oasis.jpg",
    capacity: "Up to 200 Guests",
  },
  {
    id: "roka-engagement",
    categoryId: "weddings",
    icon: "🌸",
    title: "Bride Viewing (Roka) & Engagement Ceremonies",
    detail:
      "An intimate, graceful setting inside our resort tailored for auspicious Roka, Bride Viewing, and Ring ceremonies.",
    highlights: ["Elegant Family Lounge", "Floral Backdrop & Lighting", "Hygienic Hospitality"],
    image: "/images/events/haldi-courtyard.jpg",
    capacity: "40 – 350 Guests",
  },
  {
    id: "green-gardens",
    categoryId: "private",
    icon: "🌳",
    title: "Green Gardens & Open Parks",
    detail:
      "Lush, manicured open-air gardens and parks surrounding our resort — ideal for daytime rituals, photos, and evening gatherings.",
    highlights: ["Lush Manicured Lawns", "Photo-Friendly Walkways", "Open-Air Ventilation"],
    image: "/images/events/mehendi-garden.jpg",
    capacity: "Expansive Open Grounds",
  },
  {
    id: "ac-vvip-halls",
    categoryId: "corporate",
    icon: "❄️",
    title: "Fully Air-Conditioned & VVIP Halls",
    detail:
      "Climate-controlled banquet halls and dedicated VVIP rooms inside our resort ensuring year-round comfort for special guests.",
    highlights: ["Centralised AC Comfort", "Dedicated VVIP Lounge", "Acoustic Elegance"],
    image: "/images/services/seminar-hall.jpg",
    capacity: "VIP & Grand Banquet",
  },
  {
    id: "catering-food",
    categoryId: "social",
    icon: "🍽️",
    title: "Catering & Premium Food Arrangements",
    detail:
      "In-house catering offering authentic Awadhi, North Indian, and multi-cuisine menus with hygienic kitchens and live counters.",
    highlights: ["Multi-Cuisine Buffets", "Live Chaat & Starters", "Hygienic Preparation"],
    image: "/images/hero/royal-dining.jpg",
    capacity: "Custom Guest Menus",
  },
  {
    id: "theme-decoration",
    categoryId: "weddings",
    icon: "🎀",
    title: "Theme Decoration & Floral Arrangements",
    detail:
      "Bespoke stage styling, fresh marigold and jasmine mandaps, fairy-light canopies, and entrance decor arranged right on-site.",
    highlights: ["Fresh Floral Craft", "Royal Theme Concepts", "Fairy-Light Canopy"],
    image: "/images/events/royal-reception.jpg",
    capacity: "Tailored Per Occasion",
  },
  {
    id: "ample-parking",
    categoryId: "infrastructure",
    icon: "🚗",
    title: "Ample Parking Facilities",
    detail:
      "Spacious, well-organized parking right within the resort grounds for hassle-free arrival and departure of cars and buses.",
    highlights: ["Organized Car & Bus Bays", "Easy Road Access", "Attentive Guidance"],
    image: "/images/hero/royal-courtyard.jpg",
    capacity: "Large On-Site Lot",
  },
  {
    id: "generator-backup",
    categoryId: "infrastructure",
    icon: "⚡",
    title: "24×7 Generator Backup",
    detail:
      "Heavy-duty uninterrupted generator power backup across our halls, lawns, pool area, lighting, AC units, and guest rooms.",
    highlights: ["Zero Interruption", "Full Resort Coverage", "High-Capacity GenSet"],
    image: "/images/hero/heritage-suites.jpg",
    capacity: "Round-the-Clock",
  },
  {
    id: "high-speed-internet",
    categoryId: "corporate",
    icon: "📶",
    title: "High-Speed Internet Connectivity",
    detail:
      "Reliable high-speed Wi-Fi available throughout our resort halls and lounges for live streaming, conferences, and study sessions.",
    highlights: ["Live Stream Ready", "Hall & Lounge Coverage", "Business-Grade Speed"],
    image: "/images/services/seminar-hall.jpg",
    capacity: "Resort-Wide Wi-Fi",
  },
  {
    id: "fire-safety-security",
    categoryId: "infrastructure",
    icon: "🔥",
    title: "Fire Safety & Security Arrangements",
    detail:
      "On-site fire safety equipment, trained security personnel, and emergency readiness protocols for every booked event.",
    highlights: ["Fire Equipment On-Site", "Trained Security Team", "Emergency Protocols"],
    image: "/images/services/safety-training.jpg",
    capacity: "24×7 Vigilance",
  },
  {
    id: "staff-transport",
    categoryId: "private",
    icon: "👨‍🍳",
    title: "Professional Cooks, Waiters & Transportation Facilities",
    detail:
      "Our resort arranges experienced cooks, courteous uniformed waiters, and guest transportation support whenever you book with us.",
    highlights: ["Expert Chefs & Brigade", "Uniformed Wait Staff", "Guest Pick-up & Drop"],
    image: "/images/hero/royal-dining.jpg",
    capacity: "End-to-End Hospitality",
  },
  {
    id: "beauty-parlour",
    categoryId: "weddings",
    icon: "💄",
    title: "Beauty Parlour Facilities",
    detail:
      "Convenient on-site beauty parlour facilities inside the resort so brides and family members get ready without travelling out.",
    highlights: ["Bridal Makeup & Draping", "Well-Lit Vanity Suite", "Family Grooming"],
    image: "/images/services/bridal-parlour.jpg",
    capacity: "On-Site Bridal Suite",
  },
];

// ==============================================================
// ALL 8 ADDITIONAL SERVICES – EDUCATION & TRAINING
// (Same Resort — Bookable for Programs, Study & Workshops)
// ==============================================================
export const EDUCATION_SERVICES = [
  {
    id: "educational-academic",
    icon: "🎓",
    code: "01",
    title: "Educational & Academic Programs",
    detail:
      "Book our quiet, well-equipped resort grounds and halls for institutional events, orientation meets, and academic programs.",
    features: ["Peaceful Setting", "Flexible Hall Seating", "Full Hospitality Option"],
    category: "Academic",
  },
  {
    id: "library-study-centre",
    icon: "📚",
    code: "02",
    title: "Library & Study Centre",
    detail:
      "Quiet reading and study space available at the resort for focused preparation, group study, and academic sessions.",
    features: ["Quiet Study Area", "High-Speed Wi-Fi", "Comfortable Seating"],
    category: "Academic",
    image: "/images/services/study-library.jpg",
  },
  {
    id: "maintenance-technical",
    icon: "🛠️",
    code: "03",
    title: "Maintenance & Technical Services",
    detail:
      "On-site technical assistance, utility support, and maintenance facilities available to keep every program and event running smoothly.",
    features: ["On-Site Support", "Utility & Power Care", "Event Readiness"],
    category: "Technical",
  },
  {
    id: "skill-development",
    icon: "📖",
    code: "04",
    title: "Various Courses & Skill Development Training",
    detail:
      "Our resort spaces are available for trainers, NGOs, and organizations conducting skill development sessions and short courses.",
    features: ["Group-Friendly Halls", "Day or Multi-Day Booking", "Tea & Lunch Option"],
    category: "Training",
  },
  {
    id: "fire-safety-training",
    icon: "🔥",
    code: "05",
    title: "Fire & Safety Training",
    detail:
      "Spacious open lawns and fire safety equipment make our resort a practical venue for hosting fire safety drills and demonstrations.",
    features: ["Open Drill Courtyard", "Safety Equipment Ready", "Group Seating Area"],
    category: "Safety",
    image: "/images/services/safety-training.jpg",
  },
  {
    id: "industrial-safety",
    icon: "🦺",
    code: "06",
    title: "Industrial Safety & Awareness Programs",
    detail:
      "Book our resort for company teams and safety officers running industrial safety briefings, compliance sessions, and awareness meets.",
    features: ["Indoor + Outdoor Space", "AV Presentation Support", "Parking for Team Buses"],
    category: "Safety",
  },
  {
    id: "professional-workshops",
    icon: "👨‍🏫",
    code: "07",
    title: "Professional Training & Workshops",
    detail:
      "Ideal venue for corporate offsites, leadership workshops, team meetings, and interactive training sessions with full catering.",
    features: ["AC Hall Comfort", "Breakout Garden Areas", "High-Speed Wi-Fi"],
    category: "Training",
  },
  {
    id: "seminar-training-halls",
    icon: "🏢",
    code: "08",
    title: "Seminar, Conference & Training Hall Facilities",
    detail:
      "Our fully air-conditioned halls double up as seminar, conference, and training rooms with AV support and 24×7 generator backup.",
    features: ["AC Hall & AV Ready", "24×7 Power Backup", "Catering on Request"],
    category: "Halls",
    image: "/images/services/seminar-hall.jpg",
  },
];

// ==================================================
// ARCHED THEME CATEGORIES (All Inside One Resort)
// ==================================================
export const SERVICE_THEMES = [
  {
    id: "weddings",
    title: "WEDDINGS & RITUALS",
    tagline: "Royal mandaps, receptions, Roka, floral decor & on-site beauty parlour.",
    image: "/images/hero/royal-weddings.jpg",
    badge: "5 Major Services",
    count: 5,
  },
  {
    id: "social",
    title: "POOL & CELEBRATIONS",
    tagline: "Birthdays, anniversaries, swimming pool parties & premium catering.",
    image: "/images/events/twilight-pool-party.jpg",
    badge: "3 Major Services",
    count: 3,
  },
  {
    id: "corporate",
    title: "HALLS & CONFERENCES",
    tagline: "AC & VVIP banquet halls, meeting spaces & high-speed resort Wi-Fi.",
    image: "/images/services/seminar-hall.jpg",
    badge: "3 Major Services",
    count: 3,
  },
  {
    id: "private",
    title: "GARDENS & HOSPITALITY",
    tagline: "Family get-togethers, green parks, cooks, waiters & guest transport.",
    image: "/images/events/mehendi-garden.jpg",
    badge: "3 Major Services",
    count: 3,
  },
  {
    id: "infrastructure",
    title: "SAFETY & INFRASTRUCTURE",
    tagline: "Ample parking, 24×7 generator backup, fire safety & security team.",
    image: "/images/hero/royal-dining.jpg",
    badge: "3 Major Services",
    count: 3,
  },
  {
    id: "education",
    title: "EDUCATION & TRAINING",
    tagline: "Also book our resort for study sessions, workshops & safety training.",
    image: "/images/services/study-library.jpg",
    badge: "8 Additional Services",
    count: 8,
  },
];

// ==================================================
// SPACES INSIDE OUR RESORT
// ==================================================
export const VENUE_SPACES = [
  {
    id: "wedding-lawns",
    anchor: "weddings",
    label: "Wedding Lawns",
    eyebrow: "Inside Kalash Vatika Resort",
    title: "Grand Heritage Wedding Lawn & Mandap",
    description:
      "The centerpiece of our resort — built for unforgettable pheras, baraat welcomes, receptions, and farewell ceremonies beneath starlit skies with floral arches and full hospitality.",
    image: "/images/hero/royal-weddings.jpg",
    stats: [
      { label: "Capacity", value: "800+ Guests" },
      { label: "Setting", value: "Open-Air + Covered" },
      { label: "Backup", value: "24×7 Generator" },
    ],
    perks: [
      "Theme Decoration & Floral Arrangements",
      "On-Site Beauty Parlour Access",
      "Bridal & Family Prep Rooms",
      "Ample Guest Parking",
    ],
    ctaLabel: "Book for a Wedding",
  },
  {
    id: "pool-deck",
    anchor: "pool",
    label: "Swimming Pool",
    eyebrow: "Inside Kalash Vatika Resort",
    title: "Swimming Pool & Twilight Party Deck",
    description:
      "Add our sparkling swimming pool to your booking for electric pool parties, birthdays, family fun, or relaxed evening gatherings flanked by shaded cabanas, lighting, and poolside dining.",
    image: "/images/hero/pool-oasis.jpg",
    stats: [
      { label: "Capacity", value: "200 Guests" },
      { label: "Ambience", value: "Day & Twilight" },
      { label: "Dining", value: "Live Poolside" },
    ],
    perks: [
      "Filtered Azure Swimming Pool",
      "Private Cabana Lounging",
      "DJ, Sound & Lighting Setup",
      "Catering & Refreshment Bar",
    ],
    ctaLabel: "Book a Pool Party",
  },
  {
    id: "vvip-halls",
    anchor: "halls",
    label: "AC & VVIP Halls",
    eyebrow: "Inside Kalash Vatika Resort",
    title: "Fully Air-Conditioned & VVIP Halls",
    description:
      "Host Roka (Bride Viewing) ceremonies, engagements, corporate conferences, meetings, or VIP dinners inside our climate-controlled halls with plush seating and high-speed Wi-Fi.",
    image: "/images/services/seminar-hall.jpg",
    stats: [
      { label: "Climate", value: "Fully AC" },
      { label: "Network", value: "High-Speed Wi-Fi" },
      { label: "Comfort", value: "VVIP Lounge" },
    ],
    perks: [
      "Meeting & Conference Seating",
      "Crystal Lighting & Acoustics",
      "Professional Wait Staff",
      "Fire Safety & Security Ready",
    ],
    ctaLabel: "Reserve Our AC Hall",
  },
  {
    id: "green-gardens",
    anchor: "gardens",
    label: "Green Gardens",
    eyebrow: "Inside Kalash Vatika Resort",
    title: "Lush Green Gardens & Open Parks",
    description:
      "Expansive emerald lawns framed by greenery offer a serene outdoor space inside our resort for sunlit haldi mornings, mehendi gatherings, family parties, and evening tea.",
    image: "/images/events/mehendi-garden.jpg",
    stats: [
      { label: "Terrain", value: "Manicured Lawn" },
      { label: "Ideal For", value: "Family & Rituals" },
      { label: "Access", value: "Easy Transport" },
    ],
    perks: [
      "Daytime & Evening Lighting",
      "Open-Air Photo Corridors",
      "Kids & Family Friendly",
      "Seamless Catering Counters",
    ],
    ctaLabel: "Book Garden Event",
  },
  {
    id: "bridal-suite",
    anchor: "bridal",
    label: "Beauty Parlour",
    eyebrow: "Inside Kalash Vatika Resort",
    title: "On-Site Beauty Parlour & Prep Rooms",
    description:
      "Brides, grooms, and family members enjoy stress-free grooming right inside the resort with well-lit vanity mirrors, styling comfort, and air-conditioned rooms steps from the lawn.",
    image: "/images/services/bridal-parlour.jpg",
    stats: [
      { label: "Location", value: "Inside Resort" },
      { label: "Convenience", value: "Zero Travel" },
      { label: "Comfort", value: "AC Prep Space" },
    ],
    perks: [
      "Bridal Makeup & Draping",
      "Family Grooming Services",
      "Direct Lawn Access",
      "24×7 Power & Water Supply",
    ],
    ctaLabel: "Inquire Bridal Facility",
  },
  {
    id: "training-wing",
    anchor: "training-halls",
    label: "Seminar & Study",
    eyebrow: "Flexible Resort Booking",
    title: "Training, Library & Seminar Arrangements",
    description:
      "Beyond celebrations, the same Kalash Vatika Resort spaces can be booked for academic programs, quiet study sessions, skill workshops, and fire & industrial safety demonstrations.",
    image: "/images/services/study-library.jpg",
    stats: [
      { label: "Options", value: "8 Additional" },
      { label: "Connectivity", value: "High-Speed Wi-Fi" },
      { label: "Backup", value: "24×7 Generator" },
    ],
    perks: [
      "Quiet Library & Study Area",
      "AC Seminar & Training Setup",
      "Open Lawn for Safety Drills",
      "Tea, Snacks & Lunch Option",
    ],
    ctaLabel: "Book for a Program",
  },
];

// ==================================================
// INTERACTIVE QUOTE BUILDER DATA
// ==================================================
export const QUOTE_EVENT_TYPES = [
  { id: "wedding", label: "Wedding & Reception", baseNote: "Lawns, Mandap & AC Hall" },
  { id: "roka", label: "Roka / Engagement", baseNote: "VVIP Hall & Floral Lounge" },
  { id: "pool", label: "Pool Party / Birthday", baseNote: "Pool Deck & Music Setup" },
  { id: "family", label: "Family Get-Together", baseNote: "Green Park & Dining" },
  { id: "corporate", label: "Meeting / Conference", baseNote: "AC Hall, AV & Wi-Fi" },
  { id: "training", label: "Education / Safety Training", baseNote: "Hall & Open Drill Area" },
];

export const QUOTE_ADDONS = [
  { id: "catering", icon: "🍽️", label: "Catering & Premium Food" },
  { id: "decor", icon: "🎀", label: "Theme & Floral Decoration" },
  { id: "parlour", icon: "💄", label: "Beauty Parlour Facilities" },
  { id: "pool-access", icon: "🏊", label: "Swimming Pool Access" },
  { id: "staff-transport", icon: "👨‍🍳", label: "Cooks, Waiters & Transport" },
  { id: "vvip-hall", icon: "❄️", label: "AC & VVIP Hall Upgrade" },
  { id: "wifi-av", icon: "📶", label: "High-Speed Wi-Fi & Live AV" },
  { id: "safety-drill", icon: "🦺", label: "Safety / Training Setup" },
];

// ==================================================
// SIGNATURE BOOKING OPTIONS (One Resort, Any Occasion)
// ==================================================
export const PACKAGES = [
  {
    id: "royal-wedding",
    badge: "Most Booked",
    featured: true,
    icon: "👑",
    name: "Full Resort — Wedding & Reception",
    subtitle: "Reserve the entire resort with all wedding hospitality arranged for you.",
    idealFor: "Up to 800+ Guests • 1–3 Days",
    highlights: [
      "Wedding Ceremonies, Reception & Farewell Venue",
      "Theme Decoration & Fresh Floral Mandap",
      "Fully Air-Conditioned & VVIP Halls",
      "Catering & Premium Multi-Cuisine Food",
      "On-Site Beauty Parlour Facilities",
      "Cooks, Waiters, Parking & 24×7 Generator",
      "Fire Safety & Dedicated Security Team",
    ],
  },
  {
    id: "twilight-celebration",
    badge: "Celebrations",
    featured: false,
    icon: "✨",
    name: "Pool Party, Roka & Family Events",
    subtitle: "Book our pool deck, lawn, or AC hall for birthdays, anniversaries & Roka.",
    idealFor: "50 – 350 Guests • Half / Full Day",
    highlights: [
      "Swimming Pool Deck or Green Garden Lawn",
      "Bride Viewing (Roka) & Engagement Lounge",
      "Custom Backdrop & Floral Styling",
      "Premium Snacks, Dinner & Mocktails",
      "Music, Lighting & High-Speed Wi-Fi",
      "Ample Parking & Full Power Backup",
    ],
  },
  {
    id: "corporate-training",
    badge: "Business & Training",
    featured: false,
    icon: "🏢",
    name: "Meetings, Seminars & Training",
    subtitle: "Book our AC halls & open grounds for corporate meets, study & safety sessions.",
    idealFor: "30 – 350 People • Flexible Days",
    highlights: [
      "Seminar, Conference & Training Hall Setup",
      "High-Speed Internet & AV Projection",
      "Open Grounds for Fire & Industrial Safety Drills",
      "Quiet Library & Study Area Option",
      "Suitable for Workshops & Skill Programs",
      "Tea, Lunch, Parking & 24×7 Backup",
    ],
  },
];

// ==================================================
// ALWAYS-INCLUDED RESORT ESSENTIALS (Trust Strip)
// ==================================================
export const INFRASTRUCTURE_PILLARS = [
  { icon: "🚗", title: "Ample Parking", desc: "Organized on-site bays for cars & buses" },
  { icon: "⚡", title: "24×7 Generator", desc: "Uninterrupted resort power backup" },
  { icon: "📶", title: "High-Speed Wi-Fi", desc: "Live streaming & meeting ready" },
  { icon: "🔥", title: "Fire & Security", desc: "Equipped systems & vigilant staff" },
  { icon: "👨‍🍳", title: "Staff & Transport", desc: "Expert cooks, waiters & guest travel" },
  { icon: "💄", title: "Beauty Parlour", desc: "Convenient on-site bridal grooming" },
];

// ==================================================
// TESTIMONIALS
// ==================================================
export const TESTIMONIALS = [
  {
    name: "Rajesh & Sunita Verma",
    occasion: "Daughter's Royal Wedding",
    rating: 5,
    quote:
      "Every detail — from the marigold mandap and AC VVIP hall to the on-site beauty parlour and parking for 200+ cars — felt effortless. Our guests still talk about the food and royal hospitality.",
  },
  {
    name: "Ankit Srivastava",
    occasion: "Twilight Pool Party & Birthday",
    rating: 5,
    quote:
      "Clean swimming pool, warm fairy lighting, delicious live catering, and zero power cuts thanks to the 24×7 generator backup. Easily the finest resort to book on Hata-Pipraich Road.",
  },
  {
    name: "Priya Pandey",
    occasion: "Roka & Engagement Ceremony",
    rating: 5,
    quote:
      "We booked the resort for our Roka and engagement in the garden courtyard and AC lounge. Both families felt truly welcomed, comfortable, and pampered by the courteous cooks and waiters.",
  },
  {
    name: "Sandeep Mishra",
    occasion: "Fire Safety Workshop Booking",
    rating: 5,
    quote:
      "Booking Kalash Vatika Resort for our team's fire safety drill and seminar was seamless. Great AC hall, fast Wi-Fi, spacious lawn for demonstrations, and spotless safety arrangements.",
  },
  {
    name: "Neha & Gaurav Tiwari",
    occasion: "Reception & Farewell Gala",
    rating: 5,
    quote:
      "The transition from our evening reception to the emotional farewell morning was handled with such warmth and discipline. Er. Swatantra Prakash Singh's team truly delivers perfection.",
  },
  {
    name: "Dr. Akhilesh Rai",
    occasion: "Academic Seminar & Study Event",
    rating: 5,
    quote:
      "A rare single-venue resort in Gorakhpur that handles grand celebrations just as effortlessly as a quiet study session, conference, or professional workshop.",
  },
];

// ==================================================
// FREQUENTLY ASKED QUESTIONS
// ==================================================
export const FAQS = [
  {
    q: "Can we book the entire resort for our wedding or multi-day event?",
    a: "Yes! Kalash Vatika is a single, all-in-one resort that you can book exclusively for weddings, receptions, farewells, Roka & engagements, birthdays, anniversaries, family get-togethers, and pool parties — with all on-site facilities available together.",
  },
  {
    q: "Are catering, decoration, cooks, waiters, and transportation included?",
    a: "Yes. When you book our resort, you can choose end-to-end arrangements including Catering & Premium Food, Theme Decoration & Floral Arrangements, Professional Cooks, Waiters, and guest Transportation coordination.",
  },
  {
    q: "Are the halls air-conditioned and is there uninterrupted power backup?",
    a: "Yes. Our resort features Fully Air-Conditioned & VVIP Halls backed by heavy-duty 24×7 Generator Backup covering halls, lawns, pool lighting, audio systems, and prep rooms.",
  },
  {
    q: "Is there an on-site Beauty Parlour inside the resort?",
    a: "Yes, we provide dedicated Beauty Parlour Facilities right inside the resort so brides, grooms, and family members can prepare comfortably without leaving the venue.",
  },
  {
    q: "How are parking, internet, and safety managed for large bookings?",
    a: "Every booking includes access to Ample Parking Facilities, High-Speed Internet Connectivity, dedicated Fire Safety equipment, and Security arrangements across the resort.",
  },
  {
    q: "Can organizations or schools also book the resort for education or safety training?",
    a: "Yes! Besides celebrations, our resort spaces and halls are available to book for Educational & Academic Programs, Library & Study Centre sessions, Technical & Skill Development Training, Fire & Safety Training, Industrial Safety Awareness Programs, Workshops, and Seminars.",
  },
];
