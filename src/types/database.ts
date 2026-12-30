export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ListingType = "pro" | "annonce" | "entraide";

export type ListingStatus = "pending" | "published" | "archived" | "rejected";

export type IslandCode = "ngazidja" | "ndzuwani" | "mwali" | "diaspora";

export type PriceCurrency = "KMF" | "EUR";

export type ReportReason =
  | "faux_numero"
  | "arnaque"
  | "contenu_inapproprie"
  | "deja_vendu"
  | "autre";

export type ReportStatus = "open" | "resolved" | "dismissed";

export type BannerPlacement = "home_top" | "category_top";

export type AdminDocType =
  | "document"
  | "word"
  | "markdown"
  | "presentation"
  | "spreadsheet"
  | "contract"
  | "report";
export type AdminDocStatus = "draft" | "review" | "signed" | "archived";
export type AdminAssetKind = "logo" | "photo" | "template" | "other";
export type PrintIslandCode =
  | "ngazidja"
  | "ndzuwani"
  | "mwali"
  | "maore"
  | "diaspora";
export type PrintFormatTier =
  | "standard"
  | "encadre"
  | "quart_page"
  | "demi_page"
  | "pleine_page";
export type PrintEntryStatus =
  | "a_verifier"
  | "pret_impression"
  | "bon_a_tirer"
  | "exclu";
export type PrintPaymentStatus = "gratuit" | "devis" | "paye";
export type AdminNoteCategory = "decision" | "task" | "note" | "alert";
export type AdminNotePriority = "high" | "normal" | "low";
export type AdminNoteStatus = "open" | "in_progress" | "done";

export type CategoryRow = {
  id: number;
  slug: string;
  name_fr: string;
  name_km: string | null;
  listing_type: ListingType;
  icon_name: string;
  color_hex: string;
  display_order: number;
};

export type LocationRow = {
  id: number;
  island: IslandCode;
  island_label: string;
  city: string;
  slug: string;
};

/**
 * Full row stored in PostgreSQL `listings` table.
 * NEVER expose `edit_token` in client responses.
 */
export type ListingRow = {
  id: string;
  slug: string;
  listing_type: ListingType;
  category_id: number;
  title: string;
  description: string | null;
  price_kmf: number | null;
  price_currency: PriceCurrency;
  price_eur: number | null;
  accepts_eur: boolean;
  location_id: number;
  landmark: string | null;
  phone_number: string;
  has_whatsapp: boolean;
  contact_name: string | null;
  image_urls: string[];
  audio_url: string | null;
  user_id: string | null;
  edit_token: string;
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
};

/**
 * Safe public projection of a listing (excludes `phone_number`, `edit_token` and `user_id`).
 * Phone numbers are revealed strictly on user action via a rate-limited server endpoint.
 */
export type PublicListing = Omit<
  ListingRow,
  "edit_token" | "user_id" | "phone_number"
>;

export interface PublicListingWithRelations extends PublicListing {
  category: Pick<CategoryRow, "id" | "slug" | "name_fr" | "icon_name" | "color_hex">;
  location: Pick<LocationRow, "id" | "island" | "island_label" | "city" | "slug">;
}

export type ReportRow = {
  id: string;
  listing_id: string;
  reason: ReportReason;
  details: string | null;
  status: ReportStatus;
  created_at: string;
};

export type AdBannerRow = {
  id: string;
  title: string;
  image_url: string;
  target_url: string;
  placement: BannerPlacement;
  category_id: number | null;
  clicks_count: number;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminDocumentRow = {
  id: string;
  title: string;
  doc_type: AdminDocType;
  status: AdminDocStatus;
  content: string;
  sheet_data: Json | null;
  amount_kmf: number | null;
  currency: PriceCurrency;
  header_logo_url: string | null;
  signature_data_url: string | null;
  signed_by: string | null;
  signed_at: string | null;
  shared_with: string | null;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
};

export type AdminAssetRow = {
  id: string;
  name: string;
  asset_kind: AdminAssetKind;
  mime_type: string;
  file_size_bytes: number;
  storage_path: string;
  public_url: string;
  description: string | null;
  tags: string | null;
  uploaded_by: string;
  created_at: string;
};

export type PrintDirectoryEntryRow = {
  id: string;
  source_listing_id: string | null;
  edition_year: number;
  company_name: string;
  contact_person: string | null;
  category_name: string;
  specialty: string | null;
  island: PrintIslandCode;
  city: string;
  neighborhood: string | null;
  address_landmark: string | null;
  po_box: string | null;
  phone_primary: string;
  phone_secondary: string | null;
  whatsapp_number: string | null;
  email: string | null;
  website: string | null;
  social_handle: string | null;
  opening_hours: string | null;
  short_description: string | null;
  services_tags: string | null;
  format_tier: PrintFormatTier;
  print_status: PrintEntryStatus;
  payment_status: PrintPaymentStatus;
  amount_kmf: number | null;
  logo_url: string | null;
  internal_notes: string | null;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
};

export type AdminNoteRow = {
  id: string;
  document_id: string | null;
  author_email: string;
  category: AdminNoteCategory;
  priority: AdminNotePriority;
  status: AdminNoteStatus;
  content: string;
  created_at: string;
};

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: CategoryRow;
        Insert: Omit<CategoryRow, "id"> & { id?: number };
        Update: Partial<Omit<CategoryRow, "id">>;
        Relationships: [];
      };
      locations: {
        Row: LocationRow;
        Insert: Omit<LocationRow, "id"> & { id?: number };
        Update: Partial<Omit<LocationRow, "id">>;
        Relationships: [];
      };
      listings: {
        Row: ListingRow;
        Insert: {
          id?: string;
          slug: string;
          listing_type: ListingType;
          category_id: number;
          title: string;
          description?: string | null;
          price_kmf?: number | null;
          price_currency?: PriceCurrency;
          price_eur?: number | null;
          accepts_eur?: boolean;
          location_id: number;
          landmark?: string | null;
          phone_number: string;
          has_whatsapp?: boolean;
          contact_name?: string | null;
          image_urls?: string[];
          audio_url?: string | null;
          user_id?: string | null;
          edit_token: string;
          status?: ListingStatus;
          is_verified?: boolean;
          is_featured?: boolean;
          featured_until?: string | null;
          is_claimed?: boolean;
          expires_at?: string | null;
          views_count?: number;
          contact_clicks_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<
          Omit<ListingRow, "id" | "created_at">
        >;
        Relationships: [
          {
            foreignKeyName: "listings_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "listings_location_id_fkey";
            columns: ["location_id"];
            isOneToOne: false;
            referencedRelation: "locations";
            referencedColumns: ["id"];
          },
        ];
      };
      reports: {
        Row: ReportRow;
        Insert: {
          id?: string;
          listing_id: string;
          reason: ReportReason;
          details?: string | null;
          status?: ReportStatus;
          created_at?: string;
        };
        Update: Partial<Omit<ReportRow, "id" | "created_at">>;
        Relationships: [
          {
            foreignKeyName: "reports_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
        ];
      };
      ad_banners: {
        Row: AdBannerRow;
        Insert: {
          id?: string;
          title: string;
          image_url: string;
          target_url: string;
          placement: BannerPlacement;
          category_id?: number | null;
          clicks_count?: number;
          is_active?: boolean;
          starts_at?: string | null;
          ends_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<AdBannerRow, "id" | "created_at">>;
        Relationships: [
          {
            foreignKeyName: "ad_banners_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      admin_documents: {
        Row: AdminDocumentRow;
        Insert: {
          id?: string;
          title: string;
          doc_type?: AdminDocType;
          status?: AdminDocStatus;
          content?: string;
          sheet_data?: Json | null;
          amount_kmf?: number | null;
          currency?: PriceCurrency;
          header_logo_url?: string | null;
          signature_data_url?: string | null;
          signed_by?: string | null;
          signed_at?: string | null;
          shared_with?: string | null;
          created_by: string;
          updated_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<AdminDocumentRow, "id" | "created_at">>;
        Relationships: [];
      };
      admin_assets: {
        Row: AdminAssetRow;
        Insert: {
          id?: string;
          name: string;
          asset_kind?: AdminAssetKind;
          mime_type?: string;
          file_size_bytes?: number;
          storage_path: string;
          public_url: string;
          description?: string | null;
          tags?: string | null;
          uploaded_by: string;
          created_at?: string;
        };
        Update: Partial<Omit<AdminAssetRow, "id" | "created_at">>;
        Relationships: [];
      };
      print_directory_entries: {
        Row: PrintDirectoryEntryRow;
        Insert: {
          id?: string;
          source_listing_id?: string | null;
          edition_year?: number;
          company_name: string;
          contact_person?: string | null;
          category_name: string;
          specialty?: string | null;
          island?: PrintIslandCode;
          city: string;
          neighborhood?: string | null;
          address_landmark?: string | null;
          po_box?: string | null;
          phone_primary: string;
          phone_secondary?: string | null;
          whatsapp_number?: string | null;
          email?: string | null;
          website?: string | null;
          social_handle?: string | null;
          opening_hours?: string | null;
          short_description?: string | null;
          services_tags?: string | null;
          format_tier?: PrintFormatTier;
          print_status?: PrintEntryStatus;
          payment_status?: PrintPaymentStatus;
          amount_kmf?: number | null;
          logo_url?: string | null;
          internal_notes?: string | null;
          created_by: string;
          updated_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<PrintDirectoryEntryRow, "id" | "created_at">>;
        Relationships: [];
      };
      admin_notes: {
        Row: AdminNoteRow;
        Insert: {
          id?: string;
          document_id?: string | null;
          author_email: string;
          category?: AdminNoteCategory;
          priority?: AdminNotePriority;
          status?: AdminNoteStatus;
          content: string;
          created_at?: string;
        };
        Update: Partial<Omit<AdminNoteRow, "id" | "created_at">>;
        Relationships: [
          {
            foreignKeyName: "admin_notes_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "admin_documents";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      public_listings: {
        Row: PublicListing;
        Relationships: [
          {
            foreignKeyName: "listings_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "listings_location_id_fkey";
            columns: ["location_id"];
            isOneToOne: false;
            referencedRelation: "locations";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      increment_contact_click: {
        Args: { p_listing_id: string };
        Returns: undefined;
      };
      increment_listing_view: {
        Args: { p_listing_id: string };
        Returns: undefined;
      };
      get_home_stats: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      increment_banner_click: {
        Args: { p_banner_id: string };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
