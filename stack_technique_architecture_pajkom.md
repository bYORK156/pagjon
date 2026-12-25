# Architecture & Stack Technique — PAJKOM

Ce document définit les choix techniques optimisés pour trois objectifs :
1. **Facilité de développement avec l'IA** (technologies standards, massivement connues par les LLM).
2. **Coût proche de 0 € au lancement** (Free Tiers généreux et scalables).
3. **Vitesse extrême sur mobile** avec faible connexion internet (Comores).

---

## 1. Stack Technique Recommandée

| Couche | Technologie | Pourquoi ce choix ? |
| :--- | :--- | :--- |
| **Framework Full-Stack** | **Next.js 15+ (App Router)** | Rendu serveur (SSR) ultra-rapide pour les faibles connexions, excellent SEO, génération dynamique de cartes Open Graph pour WhatsApp/Facebook. Standard n°1 pour coder avec l'IA. |
| **Langage** | **TypeScript** | Indispensable avec l'IA : le typage strict attrape instantanément les bugs générés par l'assistant avant même d'exécuter le code. |
| **Styling & UI** | **Tailwind CSS + Lucide Icons** | CSS ultra-léger, design mobile-first rapide à prototyper, icônes SVG nettes et très légères pour l'accessibilité. |
| **Base de données & Auth** | **Supabase (PostgreSQL)** | Base relationnelle solide, recherche plein texte (Full-Text Search) intégrée, authentification prête à l'emploi et stockage de fichiers (photos & audios) dans le même outil. |
| **Compression Média** | `browser-image-compression` | Compresse les photos sur le téléphone de l'utilisateur *avant* l'upload (économise la data 3G et le stockage). |
| **Validation de formulaires** | **Zod** | Validation robuste côté client et serveur, très bien maîtrisée par les IA. |
| **Hébergement** | **Vercel** | Déploiement continu en 1 clic depuis GitHub, CDN mondial (edge caching), gratuit pour démarrer. |

---

## 2. Architecture des Dossiers du Projet

```text
pajkom/
├── docs/                           # Documentation projet (PRD, Architecture, UI, Roadmap)
├── public/                         # Icônes PWA, manifest.json, images statiques légères
├── src/
│   ├── app/                        # Next.js App Router (Pages & Routes API)
│   │   ├── layout.tsx              # Layout global (Header minimal, Footer, polices)
│   │   ├── page.tsx                # Accueil (Recherche + Îles + Grille catégories + Récents)
│   │   ├── explorer/               # Liste filtrable (annuaire & annonces)
│   │   │   └── page.tsx
│   │   ├── fiche/[slug]/           # Détail d'une fiche Pro ou Annonce (SSR + OpenGraph)
│   │   │   └── page.tsx
│   │   ├── publier/                # Formulaire ultra-simple en 3 étapes
│   │   │   └── page.tsx
│   │   ├── admin/                  # Back-office de modération (protégé)
│   │   │   └── page.tsx
│   │   └── api/                    # Route handlers si besoin (webhooks, etc.)
│   ├── components/
│   │   ├── ui/                     # Boutons, Inputs, Cartes, Badges réutilisables
│   │   ├── listing/                # ListingCard, ContactButtons, AudioPlayer, ShareButton
│   │   ├── publish/                # Formulaire multi-étapes, AudioRecorder, PhotoUploader
│   │   └── search/                 # SearchBar, IslandSelector, CategoryGrid
│   ├── lib/
│   │   ├── supabase/               # Client navigateur (client.ts) & serveur (server.ts)
│   │   ├── constants/              # Liste des îles, villes, catégories avec icônes
│   │   ├── validations/            # Schémas Zod (création fiche, signalement)
│   │   └── utils.ts                # Formatage téléphone Comores (+269), liens WhatsApp, slugs
│   └── types/
│       └── database.ts             # Types TypeScript générés depuis Supabase
├── CLAUDE.md                       # Instructions permanentes pour les assistants IA
└── .env.local                      # Variables d'environnement (non commité)
```

---

## 3. Modèle de Base de Données (PostgreSQL / Supabase)

### 3.1 Schéma SQL Initial

```sql
-- Extension pour la recherche insensible aux accents et fautes légères
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 1. Table des Catégories
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_fr TEXT NOT NULL,
  name_km TEXT, -- Prévu pour le Shikomor (V2)
  listing_type TEXT NOT NULL CHECK (listing_type IN ('pro', 'annonce', 'entraide')),
  icon_name TEXT NOT NULL, -- Nom de l'icône Lucide (ex: 'wrench', 'stethoscope')
  color_hex TEXT DEFAULT '#16A34A',
  display_order INT DEFAULT 0
);

-- 2. Table des Localités (Îles & Villes)
CREATE TABLE locations (
  id SERIAL PRIMARY KEY,
  island TEXT NOT NULL CHECK (island IN ('ngazidja', 'ndzuwani', 'mwali', 'diaspora')),
  island_label TEXT NOT NULL, -- ex: 'Grande Comore (Ngazidja)'
  city TEXT NOT NULL,         -- ex: 'Moroni', 'Mutsamudu', 'Fomboni', 'Marseille'
  slug TEXT UNIQUE NOT NULL
);

-- 3. Table Principale : Fiches & Annonces (Listings)
CREATE TABLE listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  
  -- Type & Catégorisation
  listing_type TEXT NOT NULL CHECK (listing_type IN ('pro', 'annonce', 'entraide')),
  category_id INT REFERENCES categories(id) NOT NULL,
  
  -- Contenu principal
  title TEXT NOT NULL,                 -- Nom du pro ou titre de l'annonce
  description TEXT,                    -- Optionnel si une note vocale est fournie
  price_kmf INT,                       -- Optionnel (en Francs Comoriens, utile pour annonces)
  
  -- Localisation adaptée aux Comores
  location_id INT REFERENCES locations(id) NOT NULL,
  landmark TEXT,                       -- Repère visuel (ex: "Près du marché Volo-Volo")
  
  -- Contact (Cœur du système)
  phone_number TEXT NOT NULL,          -- Format nettoyé ex: +2693312345
  has_whatsapp BOOLEAN DEFAULT true,
  contact_name TEXT,
  
  -- Médias légers (URLs Supabase Storage)
  image_urls TEXT[] DEFAULT '{}',      -- Max 3 photos compressées WebP
  audio_url TEXT,                      -- Note vocale de 30s max (WebM/MP3)
  
  -- Confiance, Statut & Gestion
  user_id UUID REFERENCES auth.users(id), -- Optionnel (permet publication sans compte)
  edit_token TEXT NOT NULL,               -- Token secret pour modifier/supprimer sans compte
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('pending', 'published', 'archived', 'rejected')),
  is_verified BOOLEAN DEFAULT false,      -- Badge "Vérifié par Pajkom"
  
  -- Métriques simples
  views_count INT DEFAULT 0,
  contact_clicks_count INT DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Table des Signalements (Modération communautaire)
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID REFERENCES listings(id) ON DELETE CASCADE NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('faux_numero', 'arnaque', 'contenu_inapproprie', 'deja_vendu', 'autre')),
  details TEXT,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour accélérer les recherches (très important sur mobile)
CREATE INDEX idx_listings_status_created ON listings(status, created_at DESC);
CREATE INDEX idx_listings_category ON listings(category_id);
CREATE INDEX idx_listings_location ON listings(location_id);
CREATE INDEX idx_listings_title_trgm ON listings USING gin (title gin_trgm_ops);
```

### 3.2 Stockage de Fichiers (Supabase Storage)
* Bucket public `listing-images` :
  * Limite de taille : `500 Ko` par fichier.
  * Formats autorisés : `image/webp`, `image/jpeg`, `image/png`.
* Bucket public `listing-audio` :
  * Limite de taille : `1 Mo` par fichier (~30 à 45 secondes d'audio compressé).
  * Formats autorisés : `audio/webm`, `audio/mp4`, `audio/mpeg`, `audio/ogg`.

---

## 4. Sécurité & Anti-Spam (Row Level Security — RLS)

Même pour un MVP simple, la sécurité doit être verrouillée dès le jour 1 :
1. **Lecture publique (`SELECT`) :** Tout le monde peut lire uniquement les fiches ayant `status = 'published'`. Le champ `edit_token` ne doit **jamais** être renvoyé dans les requêtes publiques.
2. **Création (`INSERT`) :** Ouverte aux visiteurs via une *Server Action* Next.js protégée par un champ invisible anti-bot (*honeypot*) et un rate-limiting simple (ex: max 5 fiches/heure par IP) pour empêcher le spam automatisé.
3. **Modification / Suppression (`UPDATE` / `DELETE`) :** Réservée aux administrateurs authentifiés (`role = 'admin'`) ou via validation serveur du `edit_token` envoyé à l'utilisateur lors de la publication.
4. **Validation des numéros :** Nettoyage strict des numéros comoriens (`+269` suivi de 7 chiffres) ou français/mahorais (`+33`, `+262`) avant stockage pour éviter les liens WhatsApp cassés.

---

## 5. Variables d'Environnement Nécessaires (`.env.local`)

```env
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-cle-publique-anon
SUPABASE_SERVICE_ROLE_KEY=votre-cle-secrete-serveur-uniquement
NEXT_PUBLIC_SITE_URL=https://pajkom.com
NEXT_PUBLIC_ADMIN_WHATSAPP=+269XXXXXXXX # Pour le bouton "Inscrire via WhatsApp"
```