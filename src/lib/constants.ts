// ─── Care Categories ────────────────────────────────────
import {
  calculateFee as calculateDomainFee,
  MAXIMUM_AMOUNT_CENTS,
  MINIMUM_AMOUNT_CENTS,
  PLATFORM_FEE_RATE,
} from "@/lib/domain/pricing";

export {
  MAXIMUM_AMOUNT_CENTS,
  MINIMUM_AMOUNT_CENTS,
  PLATFORM_FEE_RATE,
};

export type CareCategory =
  | "school"
  | "medical"
  | "grocery"
  | "topup"
  | "bundle"
  | "gift";

export interface CategoryMeta {
  id: CareCategory;
  label: string;
  description: string;
  color: string;
  bgClass: string;
  subcategories: string[];
}

export const CARE_CATEGORIES: CategoryMeta[] = [
  {
    id: "school",
    label: "Tuition",
    description: "Pay school fees, uniforms, and supplies",
    color: "var(--cat-tuition)",
    bgClass: "bg-indigo-50 dark:bg-indigo-950/30",
    subcategories: ["University (Public)", "University (Private)", "High School (Private)", "High School (International)", "High School (Public)"]
  },
  {
    id: "medical",
    label: "Medical",
    description: "Cover clinic visits, medication, and lab work",
    color: "var(--cat-medical)",
    bgClass: "bg-red-50 dark:bg-red-950/30",
    subcategories: ["24/7 Pharmacy", "Pharmacy (Multi-branch)", "Pharmacy Franchise", "In-store Pharmacy", "Local Pharmacy", "Public Hospital", "Private Hospital", "Pediatric Hospital", "Trauma / ICU Hospital"]
  },
  {
    id: "grocery",
    label: "Grocery",
    description: "Fund fresh food and household essentials",
    color: "var(--cat-grocery)",
    bgClass: "bg-green-50 dark:bg-green-950/30",
    subcategories: ["Supermarket", "Local Market", "Local Products Marché", "Regional Food Market", "Nationwide Retail Network", "Dépôt / Wholesaler"]
  },
  {
    id: "topup",
    label: "Internet",
    description: "Top up phone credit and data plans",
    color: "var(--cat-mobile)",
    bgClass: "bg-blue-50 dark:bg-blue-950/30",
    subcategories: ["Digicel Top-up Planes", "Natcom Bundle Packages"]
  },
  {
    id: "bundle",
    label: "Care",
    description: "Send a curated package of essential items",
    color: "var(--cat-bundle)",
    bgClass: "bg-amber-50 dark:bg-amber-950/30",
    subcategories: ["Household Pickup Centers", "Building Hardware Stores", "Water & Solar Providers", "Infant Baby Care Providers"]
  },
  {
    id: "gift",
    label: "Gifts",
    description: "Celebrate birthdays, holidays, and milestones",
    color: "var(--cat-gifts)",
    bgClass: "bg-pink-50 dark:bg-pink-950/30",
    subcategories: ["Custom Cakes & Flowers", "Tech Electronics & Gadgets", "Boutique Apparels & Wearables", "Handmade Local Artisan Art & Toys", "Luxury Jewelry & Watches"]
  },
];

export const CARE_BUNDLE_TYPES = [
  "Home Emergency Repair",
  "Household Restock",
  "Baby Care Package",
  "Clean Water Access",
  "Solar Light & Charge",
  "Back-to-School",
  "Groceries"
];

export const GIFT_CATEGORIES = [
  { id: "FlowersCakes", label: "Flowers & Cakes" },
  { id: "Electronics", label: "Smartphones & Electronics" },
  { id: "FashionBeauty", label: "Fashion, Beauty & Perfumes" },
  { id: "ToysBaby", label: "Toys & Baby Maternity Needs" },
  { id: "HomeFurniture", label: "Home Decoration & Utilities" },
  { id: "BooksArt", label: "Books, Handcrafts & Artistry" },
  { id: "Sports", label: "Sports Gear & Active Wear" },
  { id: "Jewelry", label: "Gold, Silver & Designer Jewelry" },
  { id: "Pets", label: "Pets Food & Grooming Supplies" }
];

export const GIFT_OCCASIONS = [
  "BirthdayChild",
  "BirthdayAdult",
  "Valentine",
  "Mother",
  "Father",
  "Graduation",
  "Christmas",
  "ThinkingOfYou",
  "Anniversary",
  "NewBaby",
  "Sympathy"
];

export interface CareBundle {
  id: string;
  title: string;
  shortDescription: string;
  icon: string;
  contents: string[];
  fulfillmentPartners: string[];
  supportedRegions: string[];
  tags: string[];
  estimatedFulfillmentDays?: number;
  supportsDelivery?: boolean;
  supportsPickup?: boolean;
  inventoryStatus?: 'available' | 'limited' | 'out_of_stock';
}

export const CARE_BUNDLES: CareBundle[] = [
  {
    id: "bundle_repair",
    title: "Home Emergency Repair",
    shortDescription: "Emergency post-storm shelter and structural repair support.",
    icon: "Home",
    contents: [
      "corrugated roofing sheets (tôle)",
      "treated wood framing (madrier)",
      "utility nails",
      "heavy-duty tarps",
      "repair hammer kit",
      "reinforcement rope",
      "waterproof sealant"
    ],
    fulfillmentPartners: ["p_care_bundle_8", "p_care_bundle_9", "p_care_bundle_10"],
    supportedRegions: ["Sud", "Grand'Anse", "Nippes", "Artibonite", "Ouest"],
    tags: ["repair", "shelter", "storm", "construction"],
    estimatedFulfillmentDays: 3,
    supportsDelivery: true,
    supportsPickup: true,
    inventoryStatus: "available"
  },
  {
    id: "bundle_restock",
    title: "Household Restock",
    shortDescription: "Essential household food and domestic restocking.",
    icon: "Utensils",
    contents: [
      "rice bags (25kg)",
      "dry beans",
      "cooking oil",
      "tomato paste",
      "canned sardines",
      "dry pasta",
      "powdered milk",
      "savon l'éclair soap",
      "sugar",
      "salt"
    ],
    fulfillmentPartners: ["p_care_bundle_11", "p_care_bundle_12", "p_grocery_49"],
    supportedRegions: ["Nationwide"],
    tags: ["food", "household", "survival", "family"],
    estimatedFulfillmentDays: 2,
    supportsDelivery: true,
    supportsPickup: true,
    inventoryStatus: "available"
  },
  {
    id: "bundle_baby",
    title: "Baby Care Package",
    shortDescription: "Newborn nutrition and hygiene assistance.",
    icon: "Baby",
    contents: [
      "baby formula tins",
      "diaper boxes",
      "baby wipes",
      "zinc cream",
      "baby soap",
      "baby towel kit",
      "feeding bottles",
      "infant hygiene supplies"
    ],
    fulfillmentPartners: ["p_care_bundle_13"],
    supportedRegions: ["Port-au-Prince", "Delmas", "Pétion-Ville", "Cap-Haïtien", "Les Cayes"],
    tags: ["baby", "newborn", "mother", "health"],
    estimatedFulfillmentDays: 1,
    supportsDelivery: false,
    supportsPickup: true,
    inventoryStatus: "available"
  },
  {
    id: "bundle_water",
    title: "Clean Water Access",
    shortDescription: "Water purification and sanitation protection.",
    icon: "Droplet",
    contents: [
      "gravity water filter",
      "chlorine purification tablets",
      "5-gallon water containers",
      "emergency sanitation kit",
      "portable filtration accessories"
    ],
    fulfillmentPartners: ["p_care_bundle_14", "p_care_bundle_15"],
    supportedRegions: ["Nationwide"],
    tags: ["water", "sanitation", "cholera", "health"],
    estimatedFulfillmentDays: 2,
    supportsDelivery: true,
    supportsPickup: true,
    inventoryStatus: "available"
  },
  {
    id: "bundle_solar",
    title: "Solar Light & Charge",
    shortDescription: "Off-grid lighting and mobile charging support.",
    icon: "Sun",
    contents: [
      "solar lantern",
      "USB charging ports",
      "backup battery pack",
      "compact solar panel wiring",
      "emergency lighting cables"
    ],
    fulfillmentPartners: ["p_care_bundle_14", "p_care_bundle_15"],
    supportedRegions: ["Sud", "Nord-Ouest", "Grand'Anse", "Artibonite", "Rural Centre"],
    tags: ["solar", "electricity", "lighting", "offgrid"],
    estimatedFulfillmentDays: 2,
    supportsDelivery: true,
    supportsPickup: true,
    inventoryStatus: "available"
  },
  {
    id: "bundle_school",
    title: "Back-to-School",
    shortDescription: "Student educational supply support.",
    icon: "GraduationCap",
    contents: [
      "notebooks",
      "school bags",
      "pens",
      "geometry sets",
      "French textbooks",
      "Creole textbooks",
      "pencils",
      "ruler kits"
    ],
    fulfillmentPartners: ["p_care_bundle_1", "p_care_bundle_2"],
    supportedRegions: ["Nationwide"],
    tags: ["education", "student", "school", "literacy"],
    estimatedFulfillmentDays: 2,
    supportsDelivery: true,
    supportsPickup: true,
    inventoryStatus: "available"
  },
  {
    id: "bundle_grocery",
    title: "Grocery Essentials",
    shortDescription: "Basic food security package.",
    icon: "ShoppingCart",
    contents: [
      "flour",
      "sugar",
      "milk powder",
      "cornmeal",
      "rice",
      "cooking oil",
      "dry beans"
    ],
    fulfillmentPartners: ["p_care_bundle_3", "p_care_bundle_6", "p_care_bundle_7"],
    supportedRegions: ["Nationwide"],
    tags: ["food", "essentials", "family", "nutrition"],
    estimatedFulfillmentDays: 1,
    supportsDelivery: true,
    supportsPickup: true,
    inventoryStatus: "available"
  }
];

export const TRANSACTION_STATUSES = [
  { status: "pending_escrow", label: "Funds Held in Escrow", description: "Sender payment is locked securely. The beneficiary can redeem their items at the designated partner, but funds are not yet released to the vendor." },
  { status: "verified", label: "Funds Released to Partner", description: "Partner has successfully delivered the category items, captured/provided verification proof of service, and settled escrow funds." }
];

// ─── Mock Partners ──────────────────────────────────────

export interface MockPartner {
  id: string;
  name: string;
  branch?: string | null;
  chain?: string | null;
  typeDesc: string;
  description: string;
  category: CareCategory;
  department?: string;
  arrondissement?: string;
  commune?: string;
  location: string;
  region?: string;
  area?: string;
  address?: string;
  nationwide?: boolean;
  rating: number;
  totalCompleted: number;
  commissionRate: number;
  verified: boolean;
  tags?: string[];
  aliases?: string[];
  primaryCategories?: string[];
  secondaryCategories?: string[];
  supportsDelivery?: boolean;
  supportsPickup?: boolean;
}

export const MOCK_PARTNERS: MockPartner[] = [
  {
    "id": "p_tuition_1",
    "name": "Université d'Etat d'Haiti",
    "typeDesc": "University",
    "description": "University (Public)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.8,
    "totalCompleted": 22,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_2",
    "name": "Université Quisqueya",
    "typeDesc": "University",
    "description": "University (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.5,
    "totalCompleted": 333,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_3",
    "name": "Université Notre Dame d'Haïti",
    "typeDesc": "University",
    "description": "University (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 5,
    "totalCompleted": 74,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_4",
    "name": "Université Lumière MEBSH",
    "typeDesc": "University",
    "description": "University (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.7,
    "totalCompleted": 227,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_5",
    "name": "Université Caraibe",
    "typeDesc": "University",
    "description": "University (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.7,
    "totalCompleted": 313,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_6",
    "name": "Université Épiscopale d'Haiti",
    "typeDesc": "University",
    "description": "University (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.3,
    "totalCompleted": 110,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_7",
    "name": "Université Adventiste d'Haïti",
    "typeDesc": "University",
    "description": "University (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Diquini",
    "rating": 4.4,
    "totalCompleted": 126,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_8",
    "name": "American University of the Caribbean",
    "typeDesc": "University",
    "description": "University (Private)",
    "category": "school",
    "department": "Sud",
    "location": "Les Cayes",
    "rating": 4.7,
    "totalCompleted": 103,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_9",
    "name": "Université Chrétienne du Nord d'Haïti",
    "typeDesc": "University",
    "description": "University (Private)",
    "category": "school",
    "department": "Nord",
    "location": "Limbé",
    "rating": 4.2,
    "totalCompleted": 144,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_10",
    "name": "Université Franco-Haïtienne du Cap-Haïtien",
    "typeDesc": "University",
    "description": "University (Private)",
    "category": "school",
    "department": "Nord",
    "location": "Cap-Haïtien",
    "rating": 4.8,
    "totalCompleted": 269,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_11",
    "name": "Centre de Formation et d'Encadrement Technique (CFET)",
    "typeDesc": "University",
    "description": "University (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.6,
    "totalCompleted": 359,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_12",
    "name": "IPES Business School",
    "typeDesc": "University",
    "description": "University (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.4,
    "totalCompleted": 182,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_13",
    "name": "Theophany University",
    "typeDesc": "University",
    "description": "University (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Delmas",
    "rating": 4.3,
    "totalCompleted": 53,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_14",
    "name": "Université INUKA",
    "typeDesc": "University",
    "description": "University (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.3,
    "totalCompleted": 303,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_15",
    "name": "Université Joseph Lafortune",
    "typeDesc": "University",
    "description": "University (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Delmas",
    "rating": 4.3,
    "totalCompleted": 289,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_16",
    "name": "Collège Canado-Haïtien",
    "typeDesc": "High",
    "description": "High School (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince (Turgeau)",
    "rating": 4.5,
    "totalCompleted": 69,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_17",
    "name": "Union School Haiti",
    "typeDesc": "High",
    "description": "High School (International)",
    "category": "school",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.6,
    "totalCompleted": 424,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_18",
    "name": "Collège Mixte Philadelphie – Dantès Bellegarde",
    "typeDesc": "High",
    "description": "High School (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince (Turgeau)",
    "rating": 4.2,
    "totalCompleted": 453,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_19",
    "name": "Institution Saint-Louis de Gonzague",
    "typeDesc": "High",
    "description": "High School (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.5,
    "totalCompleted": 132,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_20",
    "name": "Lycée Français Alexandre-Dumas",
    "typeDesc": "High",
    "description": "High School (Public)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.5,
    "totalCompleted": 163,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_21",
    "name": "Lycée Jacques Prevert",
    "typeDesc": "High",
    "description": "High School (Public)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.5,
    "totalCompleted": 34,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_22",
    "name": "Lycée du Cent-cinquantenaire",
    "typeDesc": "High",
    "description": "High School (Public)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.9,
    "totalCompleted": 214,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_23",
    "name": "Lycée Antoine Simon",
    "typeDesc": "High",
    "description": "High School (Public)",
    "category": "school",
    "department": "Sud",
    "location": "Les Cayes",
    "rating": 4.8,
    "totalCompleted": 39,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_24",
    "name": "Lycée Jean Claudy Museau",
    "typeDesc": "High",
    "description": "High School (Public)",
    "category": "school",
    "department": "Sud",
    "location": "Bergeaud Cayes",
    "rating": 4.8,
    "totalCompleted": 88,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_25",
    "name": "Lycée Philippe Guerrier",
    "typeDesc": "High",
    "description": "High School (Public)",
    "category": "school",
    "department": "Sud",
    "location": "Les Cayes",
    "rating": 4.7,
    "totalCompleted": 236,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_26",
    "name": "Lycée Pierre Sully",
    "typeDesc": "High",
    "description": "High School (Public)",
    "category": "school",
    "department": "Sud",
    "location": "Aquin",
    "rating": 4.3,
    "totalCompleted": 324,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_27",
    "name": "Lycée de Ferme-Leblanc",
    "typeDesc": "High",
    "description": "High School (Public)",
    "category": "school",
    "department": "Sud",
    "location": "Camp-Perrin",
    "rating": 4.3,
    "totalCompleted": 380,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_28",
    "name": "Lycée de Petit-Goâve",
    "typeDesc": "High",
    "description": "High School (Public)",
    "category": "school",
    "department": "Ouest",
    "location": "Petit-Goâve",
    "rating": 4.3,
    "totalCompleted": 371,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_29",
    "name": "Lycée de Jacmel",
    "typeDesc": "High",
    "description": "High School (Public)",
    "category": "school",
    "department": "Sud-Est",
    "location": "Jacmel",
    "rating": 4.3,
    "totalCompleted": 172,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_30",
    "name": "Lycée de Gonaïves",
    "typeDesc": "High",
    "description": "High School (Public)",
    "category": "school",
    "department": "Artibonite",
    "location": "Gonaïves",
    "rating": 4.7,
    "totalCompleted": 134,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_31",
    "name": "Lycée de Fort-Liberté",
    "typeDesc": "High",
    "description": "High School (Public)",
    "category": "school",
    "department": "Nord-Est",
    "location": "Fort-Liberté",
    "rating": 4.6,
    "totalCompleted": 372,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_32",
    "name": "Institution Mixte Fondation Solides",
    "typeDesc": "High",
    "description": "High School (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.8,
    "totalCompleted": 425,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_33",
    "name": "College Franco-Haitien",
    "typeDesc": "High",
    "description": "High School (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.6,
    "totalCompleted": 425,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_tuition_34",
    "name": "Eden's School",
    "typeDesc": "High",
    "description": "High School (Private)",
    "category": "school",
    "department": "Ouest",
    "location": "Port-au-Prince (Martissant)",
    "rating": 4.2,
    "totalCompleted": 485,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_1",
    "name": "Pharma Prix",
    "typeDesc": "24/7",
    "description": "24/7 Pharmacy",
    "category": "medical",
    "department": "Ouest",
    "location": "Pétion-Ville (Laboule 11)",
    "rating": 4.9,
    "totalCompleted": 132,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_2",
    "name": "Pharma Mélia",
    "typeDesc": "24/7",
    "description": "24/7 Pharmacy",
    "category": "medical",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.7,
    "totalCompleted": 396,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_3",
    "name": "Orkid Pharmacie",
    "typeDesc": "Pharmacy",
    "description": "Pharmacy (Multi-branch)",
    "category": "medical",
    "department": "Ouest",
    "location": "Pétion-Ville / Port-au-Prince",
    "rating": 4.7,
    "totalCompleted": 418,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_4",
    "name": "PALMA PHARMA",
    "typeDesc": "Pharmacy",
    "description": "Pharmacy Franchise",
    "category": "medical",
    "department": "Ouest",
    "location": "Port-au-Prince Metro",
    "rating": 4.6,
    "totalCompleted": 195,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_5",
    "name": "Caribbean Supermarket Pharmacy",
    "typeDesc": "In-store",
    "description": "In-store Pharmacy",
    "category": "medical",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.5,
    "totalCompleted": 232,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_6",
    "name": "Supermax Supermarket Pharmacy",
    "typeDesc": "In-store",
    "description": "In-store Pharmacy",
    "category": "medical",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.9,
    "totalCompleted": 175,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_7",
    "name": "Bésa Phama",
    "typeDesc": "Local",
    "description": "Local Pharmacy",
    "category": "medical",
    "department": "Ouest",
    "location": "Croix-des-Bouquets",
    "rating": 4.4,
    "totalCompleted": 374,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_8",
    "name": "Line's Store",
    "typeDesc": "Local",
    "description": "Local Pharmacy",
    "category": "medical",
    "department": "Ouest",
    "location": "Arcahaie",
    "rating": 4.4,
    "totalCompleted": 146,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_9",
    "name": "Pharmacie Killick",
    "typeDesc": "Pharmacy",
    "description": "Pharmacy",
    "category": "medical",
    "department": "Nord-Ouest",
    "location": "Port-de-Paix",
    "rating": 4.7,
    "totalCompleted": 114,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_10",
    "name": "Labomed CLinic",
    "typeDesc": "Pharmacy",
    "description": "Pharmacy / Clinic",
    "category": "medical",
    "department": "Ouest",
    "location": "Croix-des-Bouquets",
    "rating": 4.9,
    "totalCompleted": 97,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_11",
    "name": "Pharmacie Dépôt Killick",
    "typeDesc": "Pharmacy",
    "description": "Pharmacy Depot",
    "category": "medical",
    "department": "Nord-Ouest",
    "location": "Port-de-Paix",
    "rating": 4.8,
    "totalCompleted": 119,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_12",
    "name": "Hôpital de l'Université d'État d'Haïti (HUEH)",
    "typeDesc": "Public",
    "description": "Public Hospital",
    "category": "medical",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.3,
    "totalCompleted": 15,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_13",
    "name": "Hôpital Adventiste d'Haïti",
    "typeDesc": "Private",
    "description": "Private Hospital",
    "category": "medical",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.2,
    "totalCompleted": 248,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_14",
    "name": "Hôpital du Canapé Vert",
    "typeDesc": "Private",
    "description": "Private Hospital",
    "category": "medical",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 5,
    "totalCompleted": 302,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_15",
    "name": "Hôpital Saint-Damien",
    "typeDesc": "Pediatric",
    "description": "Pediatric Hospital",
    "category": "medical",
    "department": "Ouest",
    "location": "Tabarre",
    "rating": 4.6,
    "totalCompleted": 369,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_16",
    "name": "Hôpital de la Communauté Haïtienne",
    "typeDesc": "Private",
    "description": "Private Hospital",
    "category": "medical",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.5,
    "totalCompleted": 15,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_17",
    "name": "Hôpital Notre Dame S.A.",
    "typeDesc": "Private",
    "description": "Private Hospital",
    "category": "medical",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.7,
    "totalCompleted": 76,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_18",
    "name": "Hospital Bernard Mevs Project Medishare",
    "typeDesc": "Trauma",
    "description": "Trauma / ICU Hospital",
    "category": "medical",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.7,
    "totalCompleted": 83,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_19",
    "name": "Hôpital Albert Schweitzer",
    "typeDesc": "Private",
    "description": "Private Hospital",
    "category": "medical",
    "department": "Artibonite",
    "location": "Artibonite (Deschapelles)",
    "rating": 4.7,
    "totalCompleted": 405,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_20",
    "name": "Hôpital Universitaire Justinien",
    "typeDesc": "University",
    "description": "University Hospital",
    "category": "medical",
    "department": "Nord",
    "location": "Cap-Haïtien",
    "rating": 4.4,
    "totalCompleted": 504,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_21",
    "name": "Hôpital Sacré Coeur",
    "typeDesc": "Private",
    "description": "Private Hospital",
    "category": "medical",
    "department": "Ouest",
    "location": "Milot",
    "rating": 4.5,
    "totalCompleted": 354,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_22",
    "name": "Hôpital Bon Samaritain",
    "typeDesc": "Hospital",
    "description": "Hospital",
    "category": "medical",
    "department": "Nord",
    "location": "Limbé",
    "rating": 4.3,
    "totalCompleted": 143,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_23",
    "name": "Hôpital Sainte-Croix",
    "typeDesc": "Hospital",
    "description": "Hospital",
    "category": "medical",
    "department": "Ouest",
    "location": "Léogâne",
    "rating": 4.6,
    "totalCompleted": 433,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_24",
    "name": "Clinique de Pétion-Ville",
    "typeDesc": "Private",
    "description": "Private Clinic",
    "category": "medical",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.4,
    "totalCompleted": 455,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_25",
    "name": "Unité Chirurgicale",
    "typeDesc": "Surgical",
    "description": "Surgical Center",
    "category": "medical",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.6,
    "totalCompleted": 169,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_26",
    "name": "Hôpital Saint-François de Sales",
    "typeDesc": "Hospital",
    "description": "Hospital",
    "category": "medical",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.4,
    "totalCompleted": 422,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_27",
    "name": "Hôpital Espoir",
    "typeDesc": "Hospital",
    "description": "Hospital",
    "category": "medical",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.3,
    "totalCompleted": 345,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_28",
    "name": "Centre Hospitalier Sainte Marie",
    "typeDesc": "Hospital",
    "description": "Hospital",
    "category": "medical",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.4,
    "totalCompleted": 323,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_medical_29",
    "name": "MSF Trauma Hospital",
    "typeDesc": "Emergency/Trauma",
    "description": "Emergency/Trauma Hospital",
    "category": "medical",
    "department": "Ouest",
    "location": "Tabarre",
    "rating": 4.8,
    "totalCompleted": 193,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_1",
    "name": "Delimart (Delmas 32, Turgeau, Clercine, Diquini)",
    "typeDesc": "Supermarket",
    "description": "Supermarket chain with multiple branches",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince, Tabarre, Carrefour",
    "rating": 4.9,
    "totalCompleted": 24,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_2",
    "name": "BelMart Supermarket (Delmas, Tabarre)",
    "typeDesc": "Major",
    "description": "Major supermarket chain",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince, Tabarre",
    "rating": 4.4,
    "totalCompleted": 505,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_3",
    "name": "Olympic Market",
    "typeDesc": "Supermarket",
    "description": "Supermarket at Angle Ruelle Berne",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince (Lalue)",
    "rating": 4.9,
    "totalCompleted": 15,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_4",
    "name": "Piyay Nasyonal",
    "typeDesc": "Supermarket",
    "description": "Supermarket at Champs-de-Mars",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.6,
    "totalCompleted": 390,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_5",
    "name": "Valerio Canez",
    "typeDesc": "Supermarket",
    "description": "Supermarket on Route de Delmas",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.2,
    "totalCompleted": 511,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_6",
    "name": "Carifood S.A.",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Delmas 34",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.6,
    "totalCompleted": 309,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_7",
    "name": "Cassandra Supermarché",
    "typeDesc": "Supermarket",
    "description": "Supermarket on RN 1",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince (Bon Repos)",
    "rating": 4.4,
    "totalCompleted": 509,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_8",
    "name": "Caleb Supermarché",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Croix-des-Missions",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.9,
    "totalCompleted": 260,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_9",
    "name": "City Market",
    "typeDesc": "Supermarket",
    "description": "Supermarket on Route Nationale #1",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.4,
    "totalCompleted": 206,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_10",
    "name": "BonJean Market",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Delmas 69",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.3,
    "totalCompleted": 424,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_11",
    "name": "ObonPrix Supermarché",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Delmas 83",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.8,
    "totalCompleted": 141,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_12",
    "name": "Avani Marché de Produits Locaux",
    "typeDesc": "Local",
    "description": "Local products market, Route de Frères",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.7,
    "totalCompleted": 428,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_13",
    "name": "Kay Georges Market",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Delmas 75",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 5,
    "totalCompleted": 15,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_14",
    "name": "Roi Des Rois Supermarket",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Rue Capois",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 5,
    "totalCompleted": 162,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_15",
    "name": "LivMart",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Maïs-Gâté",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.9,
    "totalCompleted": 391,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_16",
    "name": "Huit à Huit Market",
    "typeDesc": "Center-Ville",
    "description": "Center-Ville grocery",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.8,
    "totalCompleted": 433,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_17",
    "name": "KAY DJO",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Rue Grégoire",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.5,
    "totalCompleted": 98,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_18",
    "name": "Caribbean Supermarket",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Rue Métellus",
    "category": "grocery",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.7,
    "totalCompleted": 266,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_19",
    "name": "Big Star Market",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Angle Rue Chavannes",
    "category": "grocery",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.2,
    "totalCompleted": 194,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_20",
    "name": "Supermax Supermarket",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Plaza 41",
    "category": "grocery",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.6,
    "totalCompleted": 394,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_21",
    "name": "Berthé Mart",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Rue Chavannes",
    "category": "grocery",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.8,
    "totalCompleted": 341,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_22",
    "name": "Emile Market",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Rue Métellus",
    "category": "grocery",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.6,
    "totalCompleted": 451,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_23",
    "name": "EconoMax Dépôt",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Angle Rue Rigaud",
    "category": "grocery",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.8,
    "totalCompleted": 512,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_24",
    "name": "Compas Market",
    "typeDesc": "Center",
    "description": "Center superstore",
    "category": "grocery",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.6,
    "totalCompleted": 233,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_25",
    "name": "One Stop Supermarket",
    "typeDesc": "Center",
    "description": "Center superstore",
    "category": "grocery",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.5,
    "totalCompleted": 409,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_26",
    "name": "Fresh Mart",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Rue Louverture",
    "category": "grocery",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.4,
    "totalCompleted": 198,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_27",
    "name": "Xtra Supermarché",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Rue Villate",
    "category": "grocery",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.5,
    "totalCompleted": 419,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_28",
    "name": "Levita Supermarché",
    "typeDesc": "Local",
    "description": "Local food store",
    "category": "grocery",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 5,
    "totalCompleted": 476,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_29",
    "name": "Market Lakay",
    "typeDesc": "Local",
    "description": "Local grocery provider",
    "category": "grocery",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.6,
    "totalCompleted": 378,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_30",
    "name": "Giant Supermarket (Tabarre, Pétion-Ville)",
    "typeDesc": "Major",
    "description": "Major grocery chains",
    "category": "grocery",
    "department": "Ouest",
    "location": "Tabarre, Pétion-Ville",
    "rating": 4.3,
    "totalCompleted": 247,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_31",
    "name": "Star 2000",
    "typeDesc": "Grocery",
    "description": "Grocery store in Delmas 19",
    "category": "grocery",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.4,
    "totalCompleted": 410,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_32",
    "name": "Marché de Cabaret",
    "typeDesc": "Regional",
    "description": "Regional local food market",
    "category": "grocery",
    "department": "Ouest",
    "location": "Cabaret",
    "rating": 4.9,
    "totalCompleted": 109,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_33",
    "name": "Précision Keisha Market",
    "typeDesc": "Regional",
    "description": "Regional grocery provider",
    "category": "grocery",
    "department": "Ouest",
    "location": "Croix-des-Bouquets",
    "rating": 4.4,
    "totalCompleted": 231,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_34",
    "name": "SCD Supermarket",
    "typeDesc": "Grocery",
    "description": "Grocery provider in Rue Surprit Laurent",
    "category": "grocery",
    "department": "Artibonite",
    "location": "Saint-Marc (Artibonite)",
    "rating": 4.9,
    "totalCompleted": 284,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_35",
    "name": "Ginou Super Market",
    "typeDesc": "Regional",
    "description": "Regional local grocery store",
    "category": "grocery",
    "department": "Artibonite",
    "location": "Saint-Marc",
    "rating": 5,
    "totalCompleted": 399,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_36",
    "name": "Stop Ma Super Market",
    "typeDesc": "Regional",
    "description": "Regional food market",
    "category": "grocery",
    "department": "Artibonite",
    "location": "Saint-Marc",
    "rating": 4.9,
    "totalCompleted": 135,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_37",
    "name": "Léa Market",
    "typeDesc": "Regional",
    "description": "Regional food provider",
    "category": "grocery",
    "department": "Nord",
    "location": "Cap-Haïtien (Nord)",
    "rating": 4.4,
    "totalCompleted": 405,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_38",
    "name": "Cluny Market",
    "typeDesc": "Regional",
    "description": "Regional market in Rue L.M.",
    "category": "grocery",
    "department": "Nord",
    "location": "Cap-Haïtien",
    "rating": 4.8,
    "totalCompleted": 509,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_39",
    "name": "Jiji Bazar",
    "typeDesc": "Regional",
    "description": "Regional market",
    "category": "grocery",
    "department": "Nord",
    "location": "Cap-Haïtien",
    "rating": 4.4,
    "totalCompleted": 49,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_40",
    "name": "Guernie Supermarché",
    "typeDesc": "Supermarket",
    "description": "Supermarket outlet",
    "category": "grocery",
    "department": "Nord-Ouest",
    "location": "Port-de-Paix (Nord-Ouest)",
    "rating": 4.9,
    "totalCompleted": 418,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_41",
    "name": "Au Bon Prix Supermarché",
    "typeDesc": "Regional",
    "description": "Regional grocery checkout",
    "category": "grocery",
    "department": "Sud",
    "location": "Les Cayes (Sud)",
    "rating": 5,
    "totalCompleted": 93,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_42",
    "name": "K-Oriol Supermarket",
    "typeDesc": "Supermarket",
    "description": "Supermarket in Ave Cartagena",
    "category": "grocery",
    "department": "Sud",
    "location": "Les Cayes",
    "rating": 4.4,
    "totalCompleted": 136,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_43",
    "name": "Alex Store",
    "typeDesc": "Local",
    "description": "Local food provider",
    "category": "grocery",
    "department": "Sud",
    "location": "Les Cayes",
    "rating": 4.5,
    "totalCompleted": 69,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_44",
    "name": "Moodyolo Store",
    "typeDesc": "Supermarket",
    "description": "Supermarket on Boulevard des 4 Chemins",
    "category": "grocery",
    "department": "Sud",
    "location": "Les Cayes",
    "rating": 4.6,
    "totalCompleted": 19,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_45",
    "name": "Philipe Supermarket",
    "typeDesc": "Regional",
    "description": "Regional local food market",
    "category": "grocery",
    "department": "Sud-Est",
    "location": "Jacmel (Sud-Est)",
    "rating": 4.2,
    "totalCompleted": 177,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_46",
    "name": "Abodab Épicerie",
    "typeDesc": "Regional",
    "description": "Regional organic/local food store",
    "category": "grocery",
    "department": "Sud-Est",
    "location": "Jacmel",
    "rating": 4.7,
    "totalCompleted": 31,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_47",
    "name": "Notre Dame Dépôt",
    "typeDesc": "Regional",
    "description": "Regional market in Rue Brice Ainé",
    "category": "grocery",
    "department": "Grand'Anse",
    "location": "Jérémie (Grand'Anse)",
    "rating": 4.9,
    "totalCompleted": 360,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_48",
    "name": "Toto Kinder",
    "typeDesc": "Regional",
    "description": "Regional market in Rue Eugène Margron",
    "category": "grocery",
    "department": "Grand'Anse",
    "location": "Jérémie",
    "rating": 4.9,
    "totalCompleted": 342,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_grocery_49",
    "name": "Magasin Frère",
    "typeDesc": "Domestic",
    "description": "Domestic grocery retail network",
    "category": "grocery",
    "department": "Nationwide",
    "location": "Nationwide",
    "rating": 4.3,
    "totalCompleted": 328,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_grocery_50",
    "name": "Boutique Lakay",
    "typeDesc": "Domestic",
    "description": "Domestic food provider network",
    "category": "grocery",
    "department": "Nationwide",
    "location": "Nationwide",
    "rating": 4.7,
    "totalCompleted": 409,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_mobile_internet_1",
    "name": "Digicel Haiti",
    "typeDesc": "1GB,",
    "description": "1GB, 5GB, 10GB Plans & Bundle Minutes",
    "category": "topup",
    "department": "Nationwide",
    "location": "Nationwide (4G/4.5G)",
    "rating": 4.3,
    "totalCompleted": 368,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_mobile_internet_2",
    "name": "Natcom Haiti",
    "typeDesc": "Internet",
    "description": "Internet Plan top-ups & Rural coverage Packages",
    "category": "topup",
    "department": "Nationwide",
    "location": "Nationwide",
    "rating": 4.6,
    "totalCompleted": 470,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_care_bundle_1",
    "name": "Cimex (MSC & Seaborne)",
    "typeDesc": "Primary",
    "description": "Primary Care Pickup Business Center",
    "category": "bundle",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 5,
    "totalCompleted": 468,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_care_bundle_2",
    "name": "Trois 27 Centre d'Affaires",
    "typeDesc": "Care",
    "description": "Care Pickup Hub",
    "category": "bundle",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.2,
    "totalCompleted": 108,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_care_bundle_3",
    "name": "Kay Normil Multi-Services",
    "typeDesc": "Business",
    "description": "Business Delivery Partner",
    "category": "bundle",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.9,
    "totalCompleted": 43,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_care_bundle_4",
    "name": "St Yves BRIC-A-BRAC",
    "typeDesc": "Local",
    "description": "Local Pickup Center",
    "category": "bundle",
    "department": "Sud-Est",
    "location": "Jacmel (Sud-Est)",
    "rating": 4.8,
    "totalCompleted": 259,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_care_bundle_5",
    "name": "Center for Creative",
    "typeDesc": "Regional",
    "description": "Regional Material Fulfillment Point",
    "category": "bundle",
    "department": "Nord",
    "location": "Cap-Haïtien (Nord)",
    "rating": 4.4,
    "totalCompleted": 513,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_care_bundle_6",
    "name": "Les Cayes Hub",
    "typeDesc": "Southern",
    "description": "Southern Care Hub Partner",
    "category": "bundle",
    "department": "Sud",
    "location": "Les Cayes (Sud)",
    "rating": 4.4,
    "totalCompleted": 93,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_care_bundle_7",
    "name": "Klifa Multiservices",
    "typeDesc": "Ocean/Coast",
    "description": "Ocean/Coast Delivery Depot",
    "category": "bundle",
    "department": "Grand'Anse",
    "location": "Jérémie (Grand'Anse)",
    "rating": 4.2,
    "totalCompleted": 478,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_care_bundle_8",
    "name": "EKO Depot",
    "typeDesc": "Industrial",
    "description": "Industrial Materials Depot",
    "category": "bundle",
    "department": "Ouest",
    "location": "Delmas, Pétion-Ville",
    "rating": 4.8,
    "totalCompleted": 219,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_care_bundle_9",
    "name": "CK Hardware Haiti",
    "typeDesc": "Hardware",
    "description": "Hardware & Fix-It Inventory Partner",
    "category": "bundle",
    "department": "Ouest",
    "location": "Fleuriot, Pétion-Ville",
    "rating": 4.2,
    "totalCompleted": 113,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_care_bundle_10",
    "name": "Devico Hardware",
    "typeDesc": "Regional",
    "description": "Regional Hardware Restock Partner",
    "category": "bundle",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.8,
    "totalCompleted": 174,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_care_bundle_11",
    "name": "Mica S.A. Haiti",
    "typeDesc": "Maternity",
    "description": "Maternity and House Restock Retailer",
    "category": "bundle",
    "department": "Ouest",
    "location": "Delmas 31",
    "rating": 5,
    "totalCompleted": 247,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_care_bundle_12",
    "name": "Kay Djo Market Haiti",
    "typeDesc": "Family",
    "description": "Family Care Bag Fulfillments",
    "category": "bundle",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.9,
    "totalCompleted": 163,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_care_bundle_13",
    "name": "9 Mois Haiti",
    "typeDesc": "Pregnancy",
    "description": "Pregnancy & Infancy Pack Suppliers",
    "category": "bundle",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.4,
    "totalCompleted": 334,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_care_bundle_14",
    "name": "Providence Trade and Development",
    "typeDesc": "Solar",
    "description": "Solar Power kits & Clean Water Filtration systems",
    "category": "bundle",
    "department": "Nationwide",
    "location": "Nationwide",
    "rating": 4.8,
    "totalCompleted": 38,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_care_bundle_15",
    "name": "WorldWater Solar",
    "typeDesc": "Eco",
    "description": "Eco Water Generators & Panel Kits Provider",
    "category": "bundle",
    "department": "Grand'Anse",
    "location": "Jérémie / Nationwide",
    "rating": 5,
    "totalCompleted": 98,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_gifts_1",
    "name": "Pucecake Haiti",
    "typeDesc": "Custom",
    "description": "Custom Cakes, Floral & Pastry",
    "category": "gift",
    "department": "Ouest",
    "location": "Haiti (online)",
    "rating": 4.3,
    "totalCompleted": 168,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_gifts_2",
    "name": "GoodChoiceFlowers.com",
    "typeDesc": "Bouquets,",
    "description": "Bouquets, Flowers & Toys",
    "category": "gift",
    "department": "Nationwide",
    "location": "Ships to Haiti",
    "rating": 4.7,
    "totalCompleted": 72,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_gifts_3",
    "name": "Zonaflor",
    "typeDesc": "Floral,",
    "description": "Floral, Chocolate & Gift Baskets",
    "category": "gift",
    "department": "Ouest",
    "location": "Haiti",
    "rating": 4.6,
    "totalCompleted": 151,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_gifts_4",
    "name": "FTD (via Ubuy Haiti)",
    "typeDesc": "Spa",
    "description": "Spa & Floral Gift Arrangements",
    "category": "gift",
    "department": "Ouest",
    "location": "Haiti",
    "rating": 4.8,
    "totalCompleted": 83,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_gifts_5",
    "name": "Haiti Bon Deal",
    "typeDesc": "Mobile",
    "description": "Mobile Devices & Electronics",
    "category": "gift",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.3,
    "totalCompleted": 343,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_6",
    "name": "Technozi Haiti",
    "typeDesc": "Laptops,",
    "description": "Laptops, Tablets & Tech",
    "category": "gift",
    "department": "Nationwide",
    "location": "Haiti-wide",
    "rating": 4.9,
    "totalCompleted": 294,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_gifts_7",
    "name": "Recharge Telephone",
    "typeDesc": "Mobile",
    "description": "Mobile Phones & Electronic Accessories",
    "category": "gift",
    "department": "Ouest",
    "location": "Croix-des-Bouquets",
    "rating": 4.6,
    "totalCompleted": 421,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_8",
    "name": "Boutik Zile",
    "typeDesc": "Beauty,",
    "description": "Beauty, Fashion, Jewelry & Clothing",
    "category": "gift",
    "department": "Ouest",
    "location": "Haiti & Diaspora",
    "rating": 4.6,
    "totalCompleted": 306,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_gifts_9",
    "name": "Cyber Florist Haiti",
    "typeDesc": "Premium",
    "description": "Premium Floristry & Gifts",
    "category": "gift",
    "department": "Nationwide",
    "location": "Nationwide",
    "rating": 4.3,
    "totalCompleted": 136,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_gifts_10",
    "name": "Wineflowers",
    "typeDesc": "Wine,",
    "description": "Wine, Bouquets & Celebrant Gifts",
    "category": "gift",
    "department": "Nationwide",
    "location": "Nationwide",
    "rating": 4.9,
    "totalCompleted": 217,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_gifts_11",
    "name": "Thompson Electronics S.A.",
    "typeDesc": "Smartphones",
    "description": "Smartphones & Media Equipment",
    "category": "gift",
    "department": "Nord",
    "location": "Pétion-Ville, Cap-Haïtien",
    "rating": 4.8,
    "totalCompleted": 228,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_12",
    "name": "Haiti Solutions & Network",
    "typeDesc": "Laptops",
    "description": "Laptops & Hardware Solutions",
    "category": "gift",
    "department": "Sud-Est",
    "location": "Port-au-Prince, Jacmel",
    "rating": 4.9,
    "totalCompleted": 51,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_13",
    "name": "eBaylakay",
    "typeDesc": "Apparel,",
    "description": "Apparel, Wearables & Style Accessories",
    "category": "gift",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.4,
    "totalCompleted": 181,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_14",
    "name": "Jenny Polanco Boutique Haiti",
    "typeDesc": "Signature",
    "description": "Signature Designer Women's Wear",
    "category": "gift",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.8,
    "totalCompleted": 494,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_15",
    "name": "Goxip Haiti",
    "typeDesc": "Cosmetics",
    "description": "Cosmetics & Beauty Gear",
    "category": "gift",
    "department": "Nationwide",
    "location": "Haiti-wide",
    "rating": 4.7,
    "totalCompleted": 269,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_gifts_16",
    "name": "Kibagay Toy Sellers",
    "typeDesc": "Toys",
    "description": "Toys & Kids Baby Items",
    "category": "gift",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.7,
    "totalCompleted": 387,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_17",
    "name": "Nova Home Haiti",
    "typeDesc": "Furniture,",
    "description": "Furniture, Mattresses & Living Decor",
    "category": "gift",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 5,
    "totalCompleted": 53,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_18",
    "name": "Mica S.A. Haiti",
    "typeDesc": "Household",
    "description": "Household Materials & Utilities",
    "category": "gift",
    "department": "Ouest",
    "location": "Delmas 31",
    "rating": 4.5,
    "totalCompleted": 380,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_19",
    "name": "Kay Djo Market Haiti",
    "typeDesc": "Special",
    "description": "Special Food Boxes & Self Care Essentials",
    "category": "gift",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.3,
    "totalCompleted": 277,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_20",
    "name": "9 Mois Haiti",
    "typeDesc": "Maternity",
    "description": "Maternity Needs & Nursery Gear",
    "category": "gift",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.6,
    "totalCompleted": 434,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_21",
    "name": "Scandal Beauty Haiti",
    "typeDesc": "Cosmetics",
    "description": "Cosmetics & Personal Fragrances",
    "category": "gift",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.4,
    "totalCompleted": 37,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_22",
    "name": "Etsy Haitian Artisan Shops",
    "typeDesc": "Artisan",
    "description": "Artisan Handmade Artifacts",
    "category": "gift",
    "department": "Nationwide",
    "location": "Haiti-wide",
    "rating": 4.7,
    "totalCompleted": 23,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_gifts_23",
    "name": "Haiti Made (Faire Wholesale)",
    "typeDesc": "Handmade",
    "description": "Handmade General Gifts",
    "category": "gift",
    "department": "Nationwide",
    "location": "Haiti-wide",
    "rating": 4.9,
    "totalCompleted": 241,
    "commissionRate": 0.05,
    "verified": true,
    "nationwide": true
  },
  {
    "id": "p_gifts_24",
    "name": "Local Papeterie Shops",
    "typeDesc": "Fine",
    "description": "Fine Stationery & Educational Gifting",
    "category": "gift",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.3,
    "totalCompleted": 347,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_25",
    "name": "Liteson O16 Mack e-store",
    "typeDesc": "Sporting",
    "description": "Sporting Apparel & Active Wear",
    "category": "gift",
    "department": "Ouest",
    "location": "Carrefour",
    "rating": 4.2,
    "totalCompleted": 287,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_26",
    "name": "Outdoor & Sporting Goods Retailers",
    "typeDesc": "Fitness",
    "description": "Fitness Equipment & Sports Goods",
    "category": "gift",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 4.5,
    "totalCompleted": 501,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_27",
    "name": "Authorized Chopard Retailers",
    "typeDesc": "Luxury",
    "description": "Luxury Watches & Chronometers",
    "category": "gift",
    "department": "Ouest",
    "location": "Port-au-Prince",
    "rating": 5,
    "totalCompleted": 27,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_28",
    "name": "Local Jewelry Shops",
    "typeDesc": "Metals,",
    "description": "Metals, Gold & Silver Fine Chains",
    "category": "gift",
    "department": "Ouest",
    "location": "Pétion-Ville, Delmas",
    "rating": 4.7,
    "totalCompleted": 212,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_29",
    "name": "Pet Supply Sellers",
    "typeDesc": "Pet",
    "description": "Pet Food & Care Kits",
    "category": "gift",
    "department": "Ouest",
    "location": "Arcahaie",
    "rating": 5,
    "totalCompleted": 493,
    "commissionRate": 0.05,
    "verified": true
  },
  {
    "id": "p_gifts_30",
    "name": "Independent Pet Shops",
    "typeDesc": "Grooming",
    "description": "Grooming & Small Animal Needs",
    "category": "gift",
    "department": "Ouest",
    "location": "Pétion-Ville",
    "rating": 4.4,
    "totalCompleted": 482,
    "commissionRate": 0.05,
    "verified": true
  }
];

// ─── Helpers ────────────────────────────────────────────

export function getCategoryMeta(id: CareCategory): CategoryMeta {
  return CARE_CATEGORIES.find((c) => c.id === id)!;
}

export function getPartnersByCategory(category: CareCategory): MockPartner[] {
  return MOCK_PARTNERS.filter((p) => p.category === category);
}

export function formatUSD(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export function calculateFee(amountCents: number): {
  subtotal: number;
  fee: number;
  total: number;
} {
  return calculateDomainFee(amountCents);
}

// ─── Haiti Administrative Hierarchy ─────────────────────
// Official: 10 Departments → 42 Arrondissements → ~146 Communes → 571 Communal Sections

export interface HaitiCommune {
  name: string;
}

export interface HaitiArrondissement {
  name: string;
  communes: HaitiCommune[];
}

export interface HaitiDepartment {
  name: string;
  capital: string;
  description: string;
  arrondissements: HaitiArrondissement[];
}

export const HAITI_DEPARTMENTS: HaitiDepartment[] = [
  {
    name: "Artibonite",
    capital: "Gonaïves",
    description: "Largest agricultural department, known for rice production",
    arrondissements: [
      { name: "Dessalines", communes: [{ name: "Desdunes" }, { name: "Dessalines" }, { name: "Grande-Saline" }, { name: "Petite-Rivière-de-l'Artibonite" }] },
      { name: "Gonaïves", communes: [{ name: "Ennery" }, { name: "Estère" }, { name: "Gonaïves" }] },
      { name: "Gros-Morne", communes: [{ name: "Anse-Rouge" }, { name: "Gros-Morne" }, { name: "Terre-Neuve" }] },
      { name: "Marmelade", communes: [{ name: "Marmelade" }] },
      { name: "Saint-Marc", communes: [{ name: "La Chapelle" }, { name: "Liancourt" }, { name: "Montrouis" }, { name: "Saint-Marc" }, { name: "Verrettes" }, { name: "Marchand-Dessalines" }] },
    ],
  },
  {
    name: "Centre",
    capital: "Hinche",
    description: "Borders Dominican Republic, major plateau and agricultural region",
    arrondissements: [
      { name: "Cerca-la-Source", communes: [{ name: "Cerca-la-Source" }, { name: "Thomassique" }] },
      { name: "Hinche", communes: [{ name: "Cerca-Carvajal" }, { name: "Hinche" }, { name: "Maïssade" }, { name: "Thomonde" }] },
      { name: "Lascahobas", communes: [{ name: "Belladère" }, { name: "Lascahobas" }, { name: "Savanette" }] },
      { name: "Mirebalais", communes: [{ name: "Boucan-Carré" }, { name: "Mirebalais" }, { name: "Saut-d'Eau" }] },
    ],
  },
  {
    name: "Grand'Anse",
    capital: "Jérémie",
    description: "Coastal and mountainous, known for cacao and fishing",
    arrondissements: [
      { name: "Anse-d'Hainault", communes: [{ name: "Anse-d'Hainault" }, { name: "Dame-Marie" }, { name: "Les Irois" }] },
      { name: "Corail", communes: [{ name: "Beaumont" }, { name: "Corail" }, { name: "Pestel" }, { name: "Roseaux" }] },
      { name: "Jérémie", communes: [{ name: "Abricots" }, { name: "Bonbon" }, { name: "Chambellan" }, { name: "Jérémie" }, { name: "Moron" }] },
    ],
  },
  {
    name: "Nippes",
    capital: "Miragoâne",
    description: "Haiti's newest department (created 2003)",
    arrondissements: [
      { name: "Anse-à-Veau", communes: [{ name: "Anse-à-Veau" }, { name: "Arnaud" }, { name: "L'Asile" }, { name: "Petit-Trou-de-Nippes" }] },
      { name: "Baradères", communes: [{ name: "Baradères" }, { name: "Grand-Boucan" }] },
      { name: "Miragoâne", communes: [{ name: "Fonds-des-Nègres" }, { name: "Miragoâne" }, { name: "Paillant" }, { name: "Petite-Rivière-de-Nippes" }] },
    ],
  },
  {
    name: "Nord",
    capital: "Cap-Haïtien",
    description: "Historical center of the Haitian Revolution",
    arrondissements: [
      { name: "Acul-du-Nord", communes: [{ name: "Acul-du-Nord" }, { name: "Plaine-du-Nord" }, { name: "Milot" }] },
      { name: "Borgne", communes: [{ name: "Borgne" }, { name: "Port-Margot" }] },
      { name: "Cap-Haïtien", communes: [{ name: "Cap-Haïtien" }, { name: "Limonade" }, { name: "Quartier-Morin" }] },
      { name: "Grande-Rivière-du-Nord", communes: [{ name: "Bahon" }, { name: "Grande-Rivière-du-Nord" }] },
      { name: "Limbé", communes: [{ name: "Bas-Limbé" }, { name: "Limbé" }] },
      { name: "Plaisance", communes: [{ name: "Plaisance" }, { name: "Pilate" }] },
      { name: "Saint-Raphaël", communes: [{ name: "Dondon" }, { name: "Ranquitte" }, { name: "Saint-Raphaël" }] },
    ],
  },
  {
    name: "Nord-Est",
    capital: "Fort-Liberté",
    description: "Strong border trade with the Dominican Republic",
    arrondissements: [
      { name: "Fort-Liberté", communes: [{ name: "Ferrier" }, { name: "Fort-Liberté" }, { name: "Perches" }] },
      { name: "Ouanaminthe", communes: [{ name: "Capotille" }, { name: "Mont-Organisé" }, { name: "Ouanaminthe" }] },
      { name: "Trou-du-Nord", communes: [{ name: "Caracol" }, { name: "Sainte-Suzanne" }, { name: "Terrier-Rouge" }, { name: "Trou-du-Nord" }] },
      { name: "Vallières", communes: [{ name: "Carice" }, { name: "Mombin-Crochu" }, { name: "Vallières" }] },
    ],
  },
  {
    name: "Nord-Ouest",
    capital: "Port-de-Paix",
    description: "Dry climate region, major migration zone",
    arrondissements: [
      { name: "Môle-Saint-Nicolas", communes: [{ name: "Bombardopolis" }, { name: "Baie-de-Henne" }, { name: "Môle-Saint-Nicolas" }] },
      { name: "Port-de-Paix", communes: [{ name: "Bassin-Bleu" }, { name: "Chansolme" }, { name: "Port-de-Paix" }] },
      { name: "Saint-Louis-du-Nord", communes: [{ name: "Anse-à-Foleur" }, { name: "Jean-Rabel" }, { name: "La Tortue" }, { name: "Saint-Louis-du-Nord" }] },
    ],
  },
  {
    name: "Ouest",
    capital: "Port-au-Prince",
    description: "Economic and political center of Haiti",
    arrondissements: [
      { name: "Arcahaie", communes: [{ name: "Arcahaie" }, { name: "Cabaret" }] },
      { name: "Croix-des-Bouquets", communes: [{ name: "Cornillon-Grand-Bois" }, { name: "Croix-des-Bouquets" }, { name: "Fonds-Verrettes" }, { name: "Ganthier" }, { name: "Thomazeau" }] },
      { name: "Gonâve", communes: [{ name: "Anse-à-Galets" }, { name: "Pointe-à-Raquette" }] },
      { name: "Léogâne", communes: [{ name: "Grand-Goâve" }, { name: "Léogâne" }, { name: "Petit-Goâve" }] },
      { name: "Port-au-Prince", communes: [{ name: "Carrefour" }, { name: "Cité Soleil" }, { name: "Delmas" }, { name: "Gressier" }, { name: "Kenscoff" }, { name: "Pétion-Ville" }, { name: "Port-au-Prince" }, { name: "Tabarre" }] },
    ],
  },
  {
    name: "Sud",
    capital: "Les Cayes",
    description: "Major coastal and agricultural region",
    arrondissements: [
      { name: "Aquin", communes: [{ name: "Aquin" }, { name: "Cavaillon" }, { name: "Saint-Louis-du-Sud" }] },
      { name: "Chantal", communes: [{ name: "Chantal" }, { name: "Maniche" }] },
      { name: "Côteaux", communes: [{ name: "Camp-Perrin" }, { name: "Côteaux" }, { name: "Port-à-Piment" }, { name: "Roche-à-Bateau" }] },
      { name: "Les Cayes", communes: [{ name: "Les Anglais" }, { name: "Les Cayes" }, { name: "Torbeck" }] },
      { name: "Port-Salut", communes: [{ name: "Arniquet" }, { name: "Port-Salut" }, { name: "Saint-Jean-du-Sud" }] },
    ],
  },
  {
    name: "Sud-Est",
    capital: "Jacmel",
    description: "Tourism and arts center",
    arrondissements: [
      { name: "Bainet", communes: [{ name: "Bainet" }, { name: "Côtes-de-Fer" }] },
      { name: "Jacmel", communes: [{ name: "Cayes-Jacmel" }, { name: "Jacmel" }, { name: "La Vallée-de-Jacmel" }, { name: "Marigot" }] },
      { name: "Belle-Anse", communes: [{ name: "Anse-à-Pitres" }, { name: "Belle-Anse" }, { name: "Grand-Gosier" }, { name: "Thiotte" }] },
    ],
  },
];

// Flat list of department names for quick tab rendering
export const HAITI_DEPARTMENT_NAMES = HAITI_DEPARTMENTS.map((d) => d.name);

// Legacy compat + "All" and "Nationwide" for filtering
export const HAITI_REGIONS = [
  "All",
  ...HAITI_DEPARTMENT_NAMES,
  "Nationwide",
] as const;

export type HaitiRegion = (typeof HAITI_REGIONS)[number];

/** Get all commune names for a given department */
export function getCommunesForDepartment(deptName: string): string[] {
  const dept = HAITI_DEPARTMENTS.find((d) => d.name === deptName);
  if (!dept) return [];
  return dept.arrondissements.flatMap((a) => a.communes.map((c) => c.name));
}

/** Get the department a commune belongs to */
export function getDepartmentForCommune(communeName: string): string | null {
  const norm = normalizeSearch(communeName);
  for (const dept of HAITI_DEPARTMENTS) {
    for (const arr of dept.arrondissements) {
      for (const commune of arr.communes) {
        if (normalizeSearch(commune.name) === norm) return dept.name;
      }
    }
  }
  return null;
}

// ─── Search & Filter Utilities ──────────────────────────

export const SEARCH_ALIASES: Record<string, string> = {
  "pap": "port-au-prince",
  "pv": "petion-ville",
  "cap": "cap-haitien",
  "cap haitien": "cap-haitien",
  "okap": "cap-haitien",
  "gwomon": "gros-morne",
  "gonayiv": "gonaives",
};

/** Normalize a query: lowercase, strip accents, replace aliases */
export function normalizeSearch(query: string): string {
  let norm = query
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // strip diacritics
    .trim();

  // Check for exact alias match
  if (SEARCH_ALIASES[norm]) {
    norm = SEARCH_ALIASES[norm];
  }

  // Also replace aliases within a longer string (word boundaries)
  for (const [alias, replacement] of Object.entries(SEARCH_ALIASES)) {
    const regex = new RegExp(`\\b${alias}\\b`, "g");
    norm = norm.replace(regex, replacement);
  }

  // Finally strip punctuation
  return norm.replace(/[^a-z0-9\s]/g, "").trim();
}

/** Filter partners by department (matches city or department field) */
export function getPartnersByRegion(region: HaitiRegion): MockPartner[] {
  if (region === "All") return MOCK_PARTNERS;
  if (region === "Nationwide") {
    return MOCK_PARTNERS.filter((p) => p.nationwide);
  }

  const norm = normalizeSearch(region);
  // Get all communes in this department for deeper matching
  const communes = getCommunesForDepartment(region).map(normalizeSearch);

  return MOCK_PARTNERS.filter((p) => {
    if (p.nationwide) return true; // Nationwide partners appear everywhere

    const locationNorm = normalizeSearch(p.location || "");
    const deptNorm = normalizeSearch(p.department || "");
    const arrNorm = normalizeSearch(p.arrondissement || "");
    const commNorm = normalizeSearch(p.commune || "");

    // Direct department match
    if (deptNorm.includes(norm)) return true;
    // Location matches department name
    if (locationNorm.includes(norm)) return true;
    // Arrondissement or commune match
    if (arrNorm.includes(norm) || commNorm.includes(norm)) return true;
    // Location matches any commune in the department
    if (communes.some((c) => locationNorm.includes(c) || commNorm.includes(c))) return true;

    return false;
  });
}

/** Filter partners by a specific commune */
export function getPartnersByCommune(commune: string): MockPartner[] {
  const norm = normalizeSearch(commune);
  return MOCK_PARTNERS.filter((p) => {
    if (p.nationwide) return true;
    return normalizeSearch(p.location || "").includes(norm) || normalizeSearch(p.commune || "").includes(norm);
  });
}

/** Search partners by name, city, type, description, tags, aliases */
export function searchPartners(query: string, region?: HaitiRegion): MockPartner[] {
  const base = region && region !== "All" ? getPartnersByRegion(region) : MOCK_PARTNERS;
  if (!query.trim()) return base;

  const norm = normalizeSearch(query);
  return base.filter((p) => {
    const fields = [
      p.name,
      p.branch,
      p.chain,
      p.typeDesc,
      p.description,
      p.department,
      p.arrondissement,
      p.commune,
      p.location,
      p.area,
      p.address,
      ...(p.tags || []),
      ...(p.aliases || [])
    ].filter(Boolean) as string[];

    return fields.some((f) => normalizeSearch(f).includes(norm));
  });
}

export interface VendorMatch {
  partner: MockPartner;
  matchType: "primary" | "secondary" | "fallback";
  score: number;
}

/** Smart routing: rank partners by relevance to occasion or search query */
export function searchPartnersRanked(query: string, region?: HaitiRegion): VendorMatch[] {
  const base = region && region !== "All" ? getPartnersByRegion(region) : MOCK_PARTNERS;
  if (!query.trim()) return base.map(p => ({ partner: p, matchType: "primary", score: 100 }));

  const norm = normalizeSearch(query);

  const matches = base.map(p => {
    let score = 0;
    const nameNorm = normalizeSearch(p.name);

    // Exact name match
    if (nameNorm === norm) score += 100;
    // Name contains
    else if (nameNorm.includes(norm)) score += 50;

    // Tag match
    if (p.tags && p.tags.some(t => normalizeSearch(t) === norm)) score += 80;
    else if (p.tags && p.tags.some(t => normalizeSearch(t).includes(norm))) score += 40;

    // Alias match
    if (p.aliases && p.aliases.some(a => normalizeSearch(a) === norm)) score += 90;

    // Location match
    if (normalizeSearch(p.location).includes(norm) || normalizeSearch(p.area || "").includes(norm)) score += 30;

    // Type description
    if (normalizeSearch(p.typeDesc).includes(norm)) score += 20;

    let matchType: "primary" | "secondary" | "fallback" = "fallback";
    if (score >= 80) matchType = "primary";
    else if (score >= 40) matchType = "secondary";

    return { partner: p, matchType, score };
  }).filter(m => m.score > 0);

  return matches.sort((a, b) => b.score - a.score);
}

/** Group partners by chain name (e.g., "Delimart" clusters all Delimart branches) */
export interface ChainGroup {
  chainName: string;
  partners: MockPartner[];
  isChain: boolean;
}

export function groupPartnersByChain(partners: MockPartner[]): ChainGroup[] {
  // Known chain prefixes
  const chainPrefixes = ["Delimart", "BelMart", "Giant Supermarket", "Pharma Prix"];

  const chains = new Map<string, MockPartner[]>();
  const standalone: MockPartner[] = [];

  for (const partner of partners) {
    let matched = false;

    // First try the new chain field
    if (partner.chain) {
      const existing = chains.get(partner.chain) || [];
      existing.push(partner);
      chains.set(partner.chain, existing);
      matched = true;
    } else {
      for (const prefix of chainPrefixes) {
        if (normalizeSearch(partner.name).startsWith(normalizeSearch(prefix))) {
          const existing = chains.get(prefix) || [];
          existing.push(partner);
          chains.set(prefix, existing);
          matched = true;
          break;
        }
      }
    }
    if (!matched) {
      standalone.push(partner);
    }
  }

  const groups: ChainGroup[] = [];

  // Add chain groups first
  for (const [chainName, members] of chains.entries()) {
    groups.push({ chainName, partners: members, isChain: true });
  }

  // Add standalone partners
  for (const p of standalone) {
    groups.push({ chainName: p.name, partners: [p], isChain: false });
  }

  return groups;
}
