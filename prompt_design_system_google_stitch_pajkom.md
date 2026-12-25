# Prompt Google Stitch — Direction Artistique & UI System (PAJKOM)

Ce prompt transpose fidèlement l'univers visuel de référence (**Urbanist**, palette **Soft Ice Blue / Electric Lime / Deep Charcoal**, architecture **bento + pill navigation**) vers **Pajkom**, l'annuaire et réseau d'entraide des Comores. Il inclut désormais **l'intégralité des parcours utilisateurs et des écrans** pour un rendu complet et dynamique.

Copiez-collez l'intégralité du bloc ci-dessous dans **Google Stitch**.

---

```text
Design a crisp, high-craft, modern Progressive Web App (PWA) interface for **Pajkom**, the directory ("Pages Jaunes"), local classifieds, and mutual-aid network for the **Comoros** (Ngazidja, Ndzuwani, Mwali) and its diaspora.

Avoid generic "AI slop" aesthetics (no purple gradients, no glassmorphism overload, no generic SaaS stock templates, no clutter). Follow the exact art direction, layout rhythm, and design system below.

### 1. Visual Identity & Aesthetic Direction
- **Vibe:** Ultra-clean utilitarian clarity meets neo-modern editorial freshness (like a refined modern Craigslist/Leboncoin upgraded with a flagship product design system). High contrast, generous breathing room, instant legibility under bright outdoor sunlight on mobile screens.
- **Typography:** **`Urbanist`** (geometric, crisp, friendly, high legibility).
  - Headlines: Medium/SemiBold (`font-weight: 500–600`), tight tracking (`-0.02em`), large airy sizes.
  - Body & UI labels: Regular/Medium (`16px` minimum for mobile accessibility).
  - Big numerical stats/counters: Clean geometric numerals.

### 2. Exact Color Palette
- **App Canvas / Background:** Soft Ice Blue tint (`#EEF4FF` to `#F4F8FF`) with very subtle, airy sky-blue radial ambient washes (`#DCEAFF`) behind the hero header.
- **Elevated Surface Cards (Light):** Pure White (`#FFFFFF`) with ultra-soft border (`#E2E8F0` or none) and generous rounded corners (`rounded-3xl`, `24px–28px`).
- **High-Contrast Dark Surface (Bento Containers & Navigation):** Deep Charcoal (`#232323` / `#1C1C1E`).
- **Secondary Slate Surface (Inside Dark Bento):** Muted Steel Blue (`#6B8499` / `#5E778C`) used for secondary activity feeds or contextual panels inside dark containers.
- **Primary Accent (Electric Lime / Modern "Pages Jaunes"):** `#DEFF2E` (active pills, primary highlights, badges, featured rows, key CTA buttons — ALWAYS paired with Deep Charcoal `#1C1C1E` text for maximum contrast).
- **Text Colors:** Deep Charcoal (`#111111`) on light/lime surfaces, Pure White (`#FFFFFF`) and Soft Gray (`#C4C4C4`) on dark charcoal surfaces.
- **WhatsApp Action Color (used strictly on direct contact buttons):** `#16A34A` or clean dark charcoal/lime pill with a crisp green WhatsApp icon to preserve visual harmony.
- **Offline / Warning Accent:** Warm Amber (`#F59E0B`) used exclusively on subtle offline banners or report warnings.

### 3. Signature UI Components & Geometry
- **Pill Navigation Bar:** A sleek floating **Deep Charcoal (`#232323`) capsule** containing concise navigation links. The active tab sits inside a glowing **Electric Lime (`#DEFF2E`) pill** with black text.
- **Rounded Geometry:**
  - Buttons, badges, filters, search bar, and tabs: `rounded-full` (full pill shape).
  - Main cards & Bento modules: `rounded-[24px]` to `rounded-[32px]`.
  - Icon badges: Perfect circles (`rounded-full`) in Deep Charcoal (`#232323`) with crisp thin white outline icons (`lucide-react` style), or Electric Lime circles with dark icons.
- **Segmented Distribution Bar (signature element):** A horizontal capsule bar showing quick distribution across the islands (**Ngazidja**, **Ndzuwani**, **Mwali**, **Diaspora**) using Electric Lime (`#DEFF2E`), Soft Ice Blue (`#DCEAFF`), Deep Charcoal (`#232323`), and Muted Gray (`#64748B`).
- **Accessible Touch Targets:** Minimum `48px` height (`min-h-12`) for every primary button and action row so users on smartphones (including those with low literacy) can navigate effortlessly.

### 4. Language & Content Constraints
- **ALL visible UI copy MUST be in simple, direct French** (no English placeholder text, no Lorem Ipsum).
- Use authentic Comorian context:
  - Islands: `Ngazidja`, `Ndzuwani`, `Mwali`, `Diaspora`
  - Cities: `Moroni`, `Mutsamudu`, `Fomboni`, `Mitsamiouli`, `Domoni`, `Marseille`
  - Landmarks (repères locaux): *"En face de la mosquée de Volo-Volo"*, *"Près de la station Total"*, *"À côté du lycée"*
  - Phone format: `+269 331 23 45`
  - Currency: `KMF` (ex: `25 000 KMF`)

---

### 5. Complete User Journeys & Scenarios (to reflect across all screens)
Design the interface to smoothly support these **5 core dynamic flows**:
1. **Recherche rapide & Contact (Local / Diaspora):** Land on `/`, pick an island or search *"Plombier"*, compare results on `/explorer`, listen to the pro's audio note on `/fiche/[slug]`, and tap **WhatsApp** or **Appeler** in 1 click.
2. **Publication express sans compte (Artisan / Particulier):** Tap **`+ Publier`** → pick Category/Type → enter info + `+269` phone + landmark → record 30s voice note OR add compressed photo → land on **Success & Viral Share** screen to post directly to WhatsApp status.
3. **Gestion & Mise à jour autonome (Sans mot de passe):** Open personal secret link `/gerer/[edit_token]` → edit phone/landmark, mark an ad as *"Vendu / Indisponible"*, or delete listing.
4. **Confiance & Modération communautaire:** Users tap *"Signaler un problème"* on `/fiche/[slug]` (bottom sheet modal) → Admin reviews reports, toggles **`VÉRIFIÉ`** badges, and approves listings on `/admin`.
5. **Résilience 3G / Hors-ligne & Installation PWA:** Subtle offline amber banner when signal drops, `/offline` fallback screen showing emergency Comoros numbers, and clean bottom **Install PWA Banner** (*"Installer Pajkom sur votre téléphone"*).

---

### 6. Screens & States to Design (Mobile-First PWA + Responsive Desktop)

#### Screen 1: Accueil / Annuaire (`/`)
- **Top Header:** Clean `Pajkom` logo (minimal geometric bold `P` mark in charcoal on an Electric Lime rounded square), floating Charcoal pill nav (`Explorer`, `Pros`, `Annonces`, `Entraide`), and a bold **`+ Publier`** Electric Lime pill button on the right.
- **Hero Area (Soft Ice Blue ambient wash):** Short friendly title in Urbanist (*"Trouvez un pro ou un service aux Comores"*), crisp large pill Search Bar (*"Plombier, taxi, médecin, téléphone..."*) + Island dropdown pill (*"Toutes les îles"*).
- **Quick KPI / Island Bar Row:** Clean white rounded cards with big numbers + circular dark outline icons (e.g., *Pros inscrits*, *Annonces actives*, *Vérifiés*), followed by the **segmented horizontal island bar** (`Ngazidja · Ndzuwani · Mwali · Diaspora`).
- **Category Grid:** Crisp white rounded-2xl tiles with circular dark/lime icons and 1-word French labels (`Artisans`, `Santé`, `Transport`, `Commerces`, `Resto`, `Immo`, `Emploi`, `Entraide`).
- **Main Dark Charcoal Bento Section (`#232323`):**
  - Left/Primary column: *"Derniers ajouts & Besoins du jour"* — clean rows with circular numbers/avatars, title, city/landmark, and crisp white or Electric Lime pill CTA (`WhatsApp` / `Appeler`).
  - Right/Secondary column (Muted Steel Blue `#6B8499` inset card): *"Activité & Entraide"* — compact timeline feed with crisp star/plus icons (e.g., *"Nouveau plombier vérifié à Moroni"*, *"Trajet Moroni → Mitsamiouli dispo"*).
- **Accessibility Help Strip:** Friendly light pill banner at the bottom: *"Besoin d'aide pour publier ? Envoyez un vocal WhatsApp à Pajkom"*.

#### Screen 2: Exploration & Résultats (`/explorer`)
- Clean pill filters row (`Tout`, `Pros vérifiés` active in Electric Lime, `Annonces`, `Par île ▾`, `Catégorie ▾`).
- Crisp white rounded list/table layout where highlighted or verified rows feature a subtle **soft lime tint (`#F2FFAD`)**.
- Each card clearly shows: photo thumbnail, title, verified badge, city + landmark, price in `KMF` (if classified ad), and direct **WhatsApp** & **Appeler** pill buttons.
- **Empty State (if no results):** Clean centered white card with search icon, *"Aucun résultat trouvé pour cette recherche"*, and a bold Electric Lime CTA button **`+ Publier une demande d'entraide`**.

#### Screen 3: Fiche Détaillée (`/fiche/[slug]`)
- Crisp back button + Share pill button.
- Clean photo gallery card, Electric Lime `PRO VÉRIFIÉ` pill badge, large Urbanist title, city & landmark block.
- **Audio Player Card (key accessibility feature):** Deep Charcoal pill player with an Electric Lime Play button (*"Écouter la présentation vocale — 0:24"*) and clean waveform progress bar.
- Short, legible description + metadata pills (date, views count).
- Subtle **`Signaler un problème`** link at the bottom opening a clean **Bottom Sheet Modal** (`Faux numéro`, `Arnaque`, `Déjà vendu`, `Contenu inapproprié` + **`Envoyer le signalement`** button).
- **Sticky Bottom Action Bar:** Two large `min-h-12` pill buttons — **WhatsApp** (Electric Lime or high-contrast green) and **Appeler** (Deep Charcoal with white text).

#### Screen 4: Publication Express 3 Étapes (`/publier`)
- Minimal distraction-free layout on Soft Ice Blue canvas with a 3-step pill progress bar (`1. Catégorie` · `2. Contact` · `3. Vocal/Photo`).
- **Step 1:** Giant tactile selection cards (`Je suis un Professionnel` / `Annonce ou Entraide`) + icon grid of categories.
- **Step 2:** Simple clean inputs — Title, 4 big Island pill buttons, City dropdown, Landmark helper (*"Ex: En face de la station Total"*), and Phone input with `+269` prefix + *"Disponible sur WhatsApp"* toggle.
- **Step 3:** Bold **Deep Charcoal Bento Microphone Card** with a large Electric Lime button (*"Parlez 30 sec pour vous présenter"*) + optional short text field + Photo uploader slot (shows *"Photo compressée WebP"* badge).
- Clear final **`Publier gratuitement`** Electric Lime pill CTA.

#### Screen 5: Confirmation & Viralité Post-Publication (Success State)
- Clean celebratory white bento card with an Electric Lime check icon: *"Bravo, votre fiche est en ligne !"*.
- Big preview mini-card of the newly created listing.
- Primary Electric Lime pill button: **`Partager ma fiche sur WhatsApp`** (for WhatsApp Status & groups).
- Deep Charcoal inset box showing the **secret management link** (`/gerer/[edit_token]`) with a `Copier` button and helper text: *"Gardez ce lien pour modifier ou supprimer votre fiche plus tard"*.

#### Screen 6: Gestion Autonome Sans Compte (`/gerer/[edit_token]`)
- Clean dashboard card displaying the user's listing status pill (`En ligne` in Electric Lime / `Archivé` in Muted Gray).
- Simple editable fields (Title, Phone, Landmark, Price/Description, Audio re-record).
- Three clear action pills: **`Enregistrer les modifications`** (Electric Lime), **`Marquer comme vendu / indisponible`** (White outline), and **`Supprimer la fiche`** (Subtle dark/red warning action).

#### Screen 7: Back-Office Admin & Modération (`/admin`)
- Uses the exact flagship **Dark Charcoal Bento + KPI row** visual language:
  - Top KPI cards: *Fiches à modérer*, *Signalements ouverts*, *Pros vérifiés*, *Clics WhatsApp*.
  - Clean pill tabs: `Signalements` (Electric Lime active pill), `Nouvelles fiches`, `Saisie rapide (Seeding)`.
  - Table rows with crisp inline toggle pills: **`Vérifier ✓`** (Electric Lime), **`Masquer`**, and **`Supprimer`**.

#### Screen 8: Mode Hors-Ligne (`/offline`)
- Soft Ice Blue background with a clean offline icon in a Deep Charcoal circle.
- Friendly headline: *"Pas de connexion internet"*.
- **`Réessayer`** Electric Lime pill button.
- High-contrast **Deep Charcoal Bento Card**: *"Numéros d'urgence Comores (accessibles hors-ligne)"* listing **Police**, **Pompiers**, and **Hôpital / SAMU** with instant **`Appeler`** pill buttons.

#### Screen 9: Overlays & PWA System Components
- **Offline Network Indicator (`OfflineIndicator`):** Slim floating Warm Amber pill banner at the top (*"Mode hors-ligne — certaines fiches récentes restent consultables"*).
- **Install PWA Banner (`InstallPromptBanner`):** Sleek floating Deep Charcoal bottom card with the Electric Lime `P` icon, *"Installer Pajkom sur votre téléphone (rapide & léger)"*, **`Installer`** Electric Lime pill button, and **`Plus tard`** close icon. Also include a subtle Safari iOS tooltip variant (*"Appuyez sur Partager puis 'Sur l'écran d'accueil'"*).
```