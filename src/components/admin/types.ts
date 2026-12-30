import type {
  AdminDocumentRow,
  AdminNoteRow,
  IslandCode,
  ListingStatus,
  ListingType,
  PriceCurrency,
  ReportReason,
} from "@/types/database";

export interface AdminListingItem {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  listing_type: ListingType;
  category_id: number;
  categoryName: string;
  location_id: number;
  island: IslandCode;
  islandShort: string;
  city: string;
  landmark: string | null;
  phone_number: string;
  has_whatsapp: boolean;
  contact_name: string | null;
  price_kmf: number | null;
  price_eur: number | null;
  price_currency: PriceCurrency;
  accepts_eur: boolean;
  image_urls: string[];
  audio_url: string | null;
  status: ListingStatus;
  is_verified: boolean;
  is_featured: boolean;
  featured_until: string | null;
  is_claimed: boolean;
  expires_at: string | null;
  views_count: number;
  contact_clicks_count: number;
  created_at: string;
  updated_at: string;
}

export interface AdminReportItem {
  id: string;
  listing_id: string;
  listingSlug: string;
  listingTitle: string;
  listingPhone: string;
  islandShort: string;
  reason: ReportReason;
  details: string | null;
  created_at: string;
}

export type AdminTab =
  | "overview"
  | "pending"
  | "reports"
  | "listings"
  | "banners"
  | "print-directory"
  | "documents"
  | "presentations"
  | "spreadsheet"
  | "gallery"
  | "collaboration"
  | "seed";

export type { AdminDocumentRow, AdminNoteRow };
