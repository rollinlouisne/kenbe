import type { CareCategory } from "./constants";

// ─── Transaction Types ─────────────────────────────────

export type TransactionStatus =
  | "pending_escrow"
  | "awaiting_fulfillment"
  | "proof_uploaded"
  | "verified"
  | "settled"
  | "delivered";

export interface MockTransaction {
  id: string;
  category: CareCategory;
  partnerId: string;
  partnerName: string;
  partnerType: string;
  beneficiaryName: string;
  beneficiaryPhone: string;
  amount: number; // in USD cents
  status: TransactionStatus;
  createdAt: string; // ISO date
  verifiedAt: string | null;
  proofUrl: string | null;
  notes: string;
  senderName: string;
  receiverClaimCode: string;
  referenceId?: string;
  partnerCity: string;
  bundleId?: string;
  bundleTitle?: string;
  selectedItems?: string[];
  fulfillmentMethod?: "pickup" | "delivery";
  deliveryInstructions?: string;
  giftOccasion?: string;
  giftCategory?: string;
}

// ─── Mock Transactions ─────────────────────────────────

export const MOCK_TRANSACTIONS: MockTransaction[] = [
  {
    id: "txn_001",
    category: "school",
    partnerId: "p_tuition_1",
    partnerName: "Université d'Etat d'Haiti",
    partnerType: "University (Public)",
    beneficiaryName: "Jean-Pierre Duval",
    beneficiaryPhone: "+50937221045",
    amount: 45000,
    status: "pending_escrow",
    createdAt: "2026-05-28T14:30:00Z",
    verifiedAt: null,
    proofUrl: null,
    notes: "Spring semester tuition — Computer Science program",
    senderName: "Marie Duval",
    receiverClaimCode: "KNB-TUI-7823",
    partnerCity: "Port-au-Prince",
  },
  {
    id: "txn_002",
    category: "medical",
    partnerId: "p_medical_12",
    partnerName: "Hôpital de l'Université d'État d'Haïti (HUEH)",
    partnerType: "Public Hospital",
    beneficiaryName: "Rose-Marie Jean",
    beneficiaryPhone: "+50934558821",
    amount: 12500,
    status: "verified",
    createdAt: "2026-05-20T09:15:00Z",
    verifiedAt: "2026-05-21T16:40:00Z",
    proofUrl: "/mock/proof-medical.jpg",
    notes: "Emergency room visit and lab work",
    senderName: "Patrick Jean",
    receiverClaimCode: "KNB-MED-4491",
    partnerCity: "Port-au-Prince",
  },
  {
    id: "txn_003",
    category: "grocery",
    partnerId: "p_grocery_delimart_turgeau",
    partnerName: "Delimart (Turgeau)",
    partnerType: "Supermarket",
    beneficiaryName: "Claudette François",
    beneficiaryPhone: "+50938774210",
    amount: 8500,
    status: "pending_escrow",
    createdAt: "2026-06-01T11:00:00Z",
    verifiedAt: null,
    proofUrl: null,
    notes: "Weekly groceries — rice, beans, oil, vegetables",
    senderName: "Michel François",
    receiverClaimCode: "KNB-GRO-9012",
    partnerCity: "Port-au-Prince",
  },
  {
    id: "txn_004",
    category: "topup",
    partnerId: "p_topup_1",
    partnerName: "Digicel Haiti",
    partnerType: "Mobile Provider",
    beneficiaryName: "Fabienne Toussaint",
    beneficiaryPhone: "+50936112298",
    amount: 1500,
    status: "verified",
    createdAt: "2026-05-25T08:30:00Z",
    verifiedAt: "2026-05-25T08:45:00Z",
    proofUrl: "/mock/proof-topup.jpg",
    notes: "5GB data + 100 minutes bundle",
    senderName: "Jacques Toussaint",
    receiverClaimCode: "KNB-MOB-3356",
    partnerCity: "Nationwide",
  },
  {
    id: "txn_005",
    category: "bundle",
    partnerId: "p_bundle_13",
    partnerName: "9 Mois Haiti",
    partnerType: "Baby Care Package Center",
    beneficiaryName: "Esther Bellevue",
    beneficiaryPhone: "+50934889102",
    amount: 7500,
    status: "pending_escrow",
    createdAt: "2026-06-02T15:20:00Z",
    verifiedAt: null,
    proofUrl: null,
    notes: "Baby Care Essentials Pack — newborn supplies",
    senderName: "Frantz Bellevue",
    receiverClaimCode: "KNB-BDL-6647",
    partnerCity: "Pétion-Ville",
  },
  {
    id: "txn_006",
    category: "gift",
    partnerId: "p_gift_1",
    partnerName: "Pucecake Haiti",
    partnerType: "Cakes & Flowers",
    beneficiaryName: "Sophie Moreau",
    beneficiaryPhone: "+50937665543",
    amount: 5000,
    status: "verified",
    createdAt: "2026-05-18T10:00:00Z",
    verifiedAt: "2026-05-19T14:30:00Z",
    proofUrl: "/mock/proof-gift.jpg",
    notes: "Birthday cake — chocolate with custom message",
    senderName: "Alain Moreau",
    receiverClaimCode: "KNB-GFT-1178",
    partnerCity: "Port-au-Prince",
  },
  {
    id: "txn_007",
    category: "school",
    partnerId: "p_tuition_16",
    partnerName: "Collège Canado-Haïtien",
    partnerType: "High School (Private)",
    beneficiaryName: "Luc-André Desrosiers",
    beneficiaryPhone: "+50938001122",
    amount: 22000,
    status: "verified",
    createdAt: "2026-05-10T13:45:00Z",
    verifiedAt: "2026-05-12T09:30:00Z",
    proofUrl: "/mock/proof-tuition.jpg",
    notes: "Term 2 fees + uniform deposit",
    senderName: "Nadine Desrosiers",
    receiverClaimCode: "KNB-TUI-2290",
    partnerCity: "Port-au-Prince",
  },
  {
    id: "txn_008",
    category: "grocery",
    partnerId: "p_grocery_star2000",
    partnerName: "Star 2000",
    partnerType: "Supermarket",
    beneficiaryName: "Yolande Pierre",
    beneficiaryPhone: "+50936229874",
    amount: 6000,
    status: "pending_escrow",
    createdAt: "2026-06-03T09:00:00Z",
    verifiedAt: null,
    proofUrl: null,
    notes: "Monthly essentials — cooking oil, flour, sugar, soap",
    senderName: "Ricardo Pierre",
    receiverClaimCode: "KNB-GRO-5583",
    partnerCity: "Port-au-Prince",
  },
  {
    id: "txn_009",
    category: "medical",
    partnerId: "p_medical_1",
    partnerName: "Pharma Prix",
    partnerType: "24/7 Pharmacy",
    beneficiaryName: "Gérard Étienne",
    beneficiaryPhone: "+50937441123",
    amount: 3200,
    status: "verified",
    createdAt: "2026-05-30T16:00:00Z",
    verifiedAt: "2026-05-30T17:20:00Z",
    proofUrl: "/mock/proof-pharmacy.jpg",
    notes: "Blood pressure medication — 3 month supply",
    senderName: "Carole Étienne",
    receiverClaimCode: "KNB-MED-8874",
    partnerCity: "Pétion-Ville",
  },
  {
    id: "txn_010",
    category: "bundle",
    partnerId: "p_bundle_8",
    partnerName: "EKO Depot",
    partnerType: "Home Emergency Repair",
    beneficiaryName: "Antoine Mercier",
    beneficiaryPhone: "+50934002211",
    amount: 11000,
    status: "pending_escrow",
    createdAt: "2026-06-04T07:30:00Z",
    verifiedAt: null,
    proofUrl: null,
    notes: "Home Emergency Repair Pack — roof tarp, nails, plywood",
    senderName: "Viviane Mercier",
    receiverClaimCode: "KNB-BDL-3321",
    partnerCity: "Delmas",
  },
  {
    id: "txn_011",
    category: "gift",
    partnerId: "p_gift_5",
    partnerName: "Haiti Bon Deal",
    partnerType: "Smartphones & Electronics",
    beneficiaryName: "Emmanuel Baptiste",
    beneficiaryPhone: "+50938557799",
    amount: 25000,
    status: "verified",
    createdAt: "2026-05-15T12:00:00Z",
    verifiedAt: "2026-05-17T10:15:00Z",
    proofUrl: "/mock/proof-electronics.jpg",
    notes: "Graduation gift — Samsung Galaxy A54",
    senderName: "Clara Baptiste",
    receiverClaimCode: "KNB-GFT-4420",
    partnerCity: "Port-au-Prince",
  },
  {
    id: "txn_012",
    category: "topup",
    partnerId: "p_topup_2",
    partnerName: "Natcom Haiti",
    partnerType: "Mobile Provider",
    beneficiaryName: "Daniel Augustin",
    beneficiaryPhone: "+50934667788",
    amount: 2000,
    status: "pending_escrow",
    createdAt: "2026-06-04T14:00:00Z",
    verifiedAt: null,
    proofUrl: null,
    notes: "10GB internet package — work from home",
    senderName: "Magalie Augustin",
    receiverClaimCode: "KNB-MOB-7710",
    partnerCity: "Nationwide",
  },
  {
    id: "txn_013",
    category: "grocery",
    partnerId: "p_grocery_caribbean",
    partnerName: "Caribbean Supermarket",
    partnerType: "Supermarket",
    beneficiaryName: "Marguerite Dumas",
    beneficiaryPhone: "+50937889944",
    amount: 9500,
    status: "verified",
    createdAt: "2026-05-22T10:30:00Z",
    verifiedAt: "2026-05-23T11:00:00Z",
    proofUrl: "/mock/proof-grocery.jpg",
    notes: "Bi-weekly family groceries — produce, protein, cleaning",
    senderName: "Henri Dumas",
    receiverClaimCode: "KNB-GRO-1198",
    partnerCity: "Pétion-Ville",
  },
  {
    id: "txn_014",
    category: "school",
    partnerId: "p_tuition_2",
    partnerName: "Université Quisqueya",
    partnerType: "University (Private)",
    beneficiaryName: "Stéphanie Célestin",
    beneficiaryPhone: "+50936773321",
    amount: 55000,
    status: "pending_escrow",
    createdAt: "2026-06-04T18:00:00Z",
    verifiedAt: null,
    proofUrl: null,
    notes: "Full semester — Business Administration",
    senderName: "Robert Célestin",
    receiverClaimCode: "KNB-TUI-9904",
    partnerCity: "Port-au-Prince",
  },
  {
    id: "txn_015",
    category: "medical",
    partnerId: "p_medical_14",
    partnerName: "Hôpital Saint-Damien",
    partnerType: "Pediatric Hospital",
    beneficiaryName: "Ti-Jean Larose",
    beneficiaryPhone: "+50938114466",
    amount: 18000,
    status: "verified",
    createdAt: "2026-05-26T07:00:00Z",
    verifiedAt: "2026-05-28T15:00:00Z",
    proofUrl: "/mock/proof-hospital.jpg",
    notes: "Pediatric checkup + vaccination series",
    senderName: "Jocelyne Larose",
    receiverClaimCode: "KNB-MED-5532",
    partnerCity: "Tabarre",
  },
];

// ─── Helper Functions ──────────────────────────────────

export function getTransactionsByStatus(status: TransactionStatus): MockTransaction[] {
  return MOCK_TRANSACTIONS.filter((t) => t.status === status);
}

export function getTransactionsByCategory(category: CareCategory): MockTransaction[] {
  return MOCK_TRANSACTIONS.filter((t) => t.category === category);
}

export function getRecentTransactions(limit: number = 5): MockTransaction[] {
  return [...MOCK_TRANSACTIONS]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}

export function getTransactionById(id: string): MockTransaction | undefined {
  return MOCK_TRANSACTIONS.find((t) => t.id === id);
}

// ─── Aggregate Stats ───────────────────────────────────

export function getSenderStats() {
  const all = MOCK_TRANSACTIONS;
  const pending = all.filter((t) => t.status === "pending_escrow");
  const verified = all.filter((t) => t.status === "verified");

  return {
    totalSent: all.reduce((sum, t) => sum + t.amount, 0),
    totalTransactions: all.length,
    openEscrow: pending.reduce((sum, t) => sum + t.amount, 0),
    openEscrowCount: pending.length,
    completedAmount: verified.reduce((sum, t) => sum + t.amount, 0),
    completedCount: verified.length,
    categoriesUsed: new Set(all.map((t) => t.category)).size,
  };
}

export function getPartnerStats() {
  const all = MOCK_TRANSACTIONS;
  const pending = all.filter((t) => t.status === "pending_escrow");
  const verified = all.filter((t) => t.status === "verified");

  return {
    totalVerifiedPayouts: verified.reduce((sum, t) => sum + t.amount, 0),
    verifiedCount: verified.length,
    pendingEscrowBalance: pending.reduce((sum, t) => sum + t.amount, 0),
    pendingCount: pending.length,
    inboundTickets: pending.length,
  };
}

// ─── Mock Messages for Receiver ────────────────────────

export interface ReceiverMessage {
  id: string;
  transactionId: string;
  senderName: string;
  message: string;
  locationAddress: string;
  workingHours: string;
  pickupId: string;
  timestamp: string;
  read: boolean;
}

export const MOCK_MESSAGES: ReceiverMessage[] = [
  {
    id: "msg_001",
    transactionId: "txn_003",
    senderName: "Michel François",
    message: "Mwen voye manje pou ou nan Delimart Turgeau. Ale nan counter 3 ak kòd ou a.",
    locationAddress: "148 Ave Jean-Paul II, Port-au-Prince",
    workingHours: "Mon–Sat 8:00 AM – 8:00 PM",
    pickupId: "KNB-GRO-9012",
    timestamp: "2026-06-01T11:05:00Z",
    read: false,
  },
  {
    id: "msg_002",
    transactionId: "txn_001",
    senderName: "Marie Duval",
    message: "Mwen peye frè lekòl ou pou semès prentan an. Al wè biwo enskripsyon an ak kòd sa a.",
    locationAddress: "Université d'Etat d'Haiti, Port-au-Prince",
    workingHours: "Mon–Fri 8:00 AM – 4:00 PM",
    pickupId: "KNB-TUI-7823",
    timestamp: "2026-05-28T14:35:00Z",
    read: true,
  },
  {
    id: "msg_003",
    transactionId: "txn_005",
    senderName: "Frantz Bellevue",
    message: "Mwen kòmande yon pakè Baby Care pou ti bebe a nan 9 Mois Haiti. Ale nan magazen an ak kòd la.",
    locationAddress: "9 Mois Haiti, Pétion-Ville",
    workingHours: "Mon–Sat 9:00 AM – 6:00 PM",
    pickupId: "KNB-BDL-6647",
    timestamp: "2026-06-02T15:25:00Z",
    read: false,
  },
  {
    id: "msg_004",
    transactionId: "txn_010",
    senderName: "Viviane Mercier",
    message: "Mwen achte yon kit reparasyon ijans pou kay la. Al nan EKO Depot ak kòd sa a.",
    locationAddress: "EKO Depot, Delmas",
    workingHours: "Mon–Sat 7:00 AM – 5:00 PM",
    pickupId: "KNB-BDL-3321",
    timestamp: "2026-06-04T07:35:00Z",
    read: false,
  },
  {
    id: "msg_005",
    transactionId: "txn_008",
    senderName: "Ricardo Pierre",
    message: "Mwen peye manje pou ou nan Star 2000. Pote kat idantite ou ak kòd la.",
    locationAddress: "Star 2000, Delmas 19, Port-au-Prince",
    workingHours: "Mon–Sat 8:00 AM – 9:00 PM",
    pickupId: "KNB-GRO-5583",
    timestamp: "2026-06-03T09:05:00Z",
    read: true,
  },
];

// ─── Format Helpers ────────────────────────────────────

export function formatAmountUSD(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function getCategoryLabel(category: CareCategory): string {
  const map: Record<CareCategory, string> = {
    school: "Tuition",
    medical: "Medical",
    grocery: "Grocery",
    topup: "Internet",
    bundle: "Care",
    gift: "Gifts",
  };
  return map[category];
}

export function getCategoryIconName(category: CareCategory): string {
  const map: Record<CareCategory, string> = {
    school: "GraduationCap",
    medical: "HeartPulse",
    grocery: "ShoppingCart",
    topup: "Smartphone",
    bundle: "Package",
    gift: "Gift",
  };
  return map[category];
}

export function getStatusBadgeColor(status: TransactionStatus): {
  bg: string;
  text: string;
  dot: string;
} {
  if (status === "pending_escrow") {
    return {
      bg: "bg-amber-50 dark:bg-amber-950/30",
      text: "text-amber-700 dark:text-amber-400",
      dot: "bg-amber-500",
    };
  }
  return {
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    text: "text-emerald-700 dark:text-emerald-400",
    dot: "bg-emerald-500",
  };
}

export function getStatusLabel(status: TransactionStatus): string {
  return status === "pending_escrow" ? "In Escrow" : "Verified";
}
