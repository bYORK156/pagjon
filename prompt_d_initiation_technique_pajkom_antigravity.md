# Prompt d'Initiation Technique — PAJKOM (PWA)

Copiez-collez l'intégralité du bloc ci-dessous dans **Antigravity** pour lancer la création de l'architecture technique complète du projet.

---

```text
Tu es un architecte logiciel senior spécialisé en Next.js (App Router), TypeScript, Tailwind CSS, Supabase et Progressive Web Apps (PWA).

Nous allons initialiser le projet **Pajkom** : une **PWA (Progressive Web App)** ultra-légère faisant office de Pages Jaunes, réseau d'entraide et site de petites annonces (esprit Craigslist / Leboncoin) pour les **Comores** (Ngazidja, Ndzuwani, Mwali) et sa diaspora.

### 1. Règles & Contexte (à respecter strictement)
- **Référence documentaire :** Si les fichiers `CLAUDE.md` et `/docs/*` sont présents dans le workspace, lis-les en priorité et respecte toutes leurs contraintes.
- **Performance 3G :** Privilégie les React Server Components (RSC), limite `'use client'` au strict minimum, et n'ajoute aucune librairie lourde superflue.
- **Accessibilité (faible littératie) :** UI en français simple et direct, gros boutons tactiles (`min-h-12`), icônes explicites (`lucide-react`).
- **Qualité :** TypeScript strict (zéro `any`), validation avec `zod`. Code/variables en anglais, textes UI en français.

### 2. Stack Technique & Dépendances à installer
Initialise (ou configure) un projet **Next.js (App Router, TypeScript, Tailwind CSS, dossier `src/`)** avec les dépendances suivantes :
- `lucide-react` (icônes)
- `@supabase/supabase-js` et `@supabase/ssr` (base de données, auth, storage)
- `zod` (validation)
- `browser-image-compression` (compression client WebP avant upload)
- `@serwist/next` et `serwist` (ou configuration Service Worker native Next.js ultra-légère) pour la PWA et le cache hors-ligne.

### 3. Architecture des Dossiers à créer
Mets en place cette arborescence propre :
- `public/icons/` (prévoir les emplacements/SVG de base pour `icon-192x192.png`, `icon-512x512.png`, `apple-touch-icon.png`)
- `src/app/manifest.ts` (génération dynamique du Web App Manifest Next.js)
- `src/app/offline/page.tsx` (page de secours hors-ligne)
- `src/app/layout.tsx` (avec métadonnées PWA, thème couleur et intégration de la bannière d'installation)
- `src/app/page.tsx` (skeleton d'accueil mobile-first : header `PAJKOM` + `+ Publier`)
- `src/app/explorer/page.tsx` (placeholder)
- `src/app/fiche/[slug]/page.tsx` (placeholder)
- `src/app/publier/page.tsx` (placeholder)
- `src/app/admin/page.tsx` (placeholder)
- `src/components/pwa/InstallPromptBanner.tsx` (bannière d'installation PWA)
- `src/components/pwa/OfflineIndicator.tsx` (bandeau discret quand la connexion est coupée)
- `src/lib/supabase/client.ts` et `src/lib/supabase/server.ts`
- `src/lib/utils.ts` (fonctions utilitaires : formatage téléphone Comores `+269`, générateur de lien `https://wa.me/...` avec message pré-rempli, générateur de slug)
- `src/types/database.ts` (types TypeScript alignés sur le schéma SQL)
- `supabase/schema.sql` et `supabase/seed.sql` (12 catégories + villes clés de Grande Comore, Anjouan, Mohéli et Diaspora)
- `.env.example` (avec `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ADMIN_WHATSAPP`)

### 4. Spécifications détaillées de la PWA (PRIORITÉ)
Configure Pajkom comme une **vraie PWA optimisée pour les connexions instables (3G/coupures)** :

1. **Web App Manifest (`src/app/manifest.ts`) :**
   - `name`: `"Pajkom — Annuaire & Entraide des Comores"`
   - `short_name`: `"Pajkom"`
   - `display`: `"standalone"`
   - `orientation`: `"portrait"`
   - `start_url`: `"/"`
   - `theme_color`: `"#15803D"` (vert confiance)
   - `background_color`: `"#FFFFFF"`
   - Icônes `192x192` et `512x512` (dont `maskable`).

2. **Service Worker & Mode Hors-Ligne :**
   - Met en cache les assets statiques (CSS, JS, icônes, logo) en stratégie *CacheFirst*.
   - Met en cache les pages de consultation récentes (`/`, `/explorer`, `/fiche/*`) en stratégie *NetworkFirst* avec fallback sur le cache si le réseau est coupé.
   - Si une page n'est pas en cache et qu'il n'y a pas de réseau, redirige proprement vers `/offline`.
   - **`src/app/offline/page.tsx`** : Page ultra-légère en français simple (*"Pas de connexion internet"*), icône parlante, bouton *"Réessayer"*, et rappel des **numéros d'urgence de base aux Comores** (Police, Pompiers, Hôpital/SAMU) accessibles même hors-ligne.

3. **Bannière d'Installation Personnalisée (`InstallPromptBanner.tsx`) :**
   - Intercepte l'événement `beforeinstallprompt` sur Android/Chrome et affiche une bannière discrète mais claire en bas d'écran : *"Installer Pajkom sur votre téléphone (rapide & sans téléchargement)"* avec un bouton **"Installer"** (`min-h-12`) et une croix **"Plus tard"** (mémorisée dans `localStorage` pour ne pas harceler l'utilisateur).
   - Détecte **iOS (Safari)** (où `beforeinstallprompt` n'existe pas) et affiche une petite aide visuelle : *"Sur iPhone : appuyez sur Partager puis 'Sur l'écran d'accueil'"*.
   - Se masque automatiquement si l'application est déjà lancée en mode `standalone`.

4. **Indicateur Réseau (`OfflineIndicator.tsx`) :**
   - Écoute `online` / `offline` et affiche un petit bandeau ambre discret en haut de l'écran lorsque l'utilisateur perd sa connexion (*"Mode hors-ligne — certaines fiches récentes restent consultables"*).

### 5. Protocole d'Exécution
Procède étape par étape :
1. Présente d'abord un plan synthétique de ce que tu vas créer/installer.
2. Génère l'ensemble des fichiers d'architecture, de configuration PWA, de connexion Supabase et les scripts SQL (`schema.sql` + `seed.sql`).
3. Vérifie la compilation en exécutant `npm run lint` et `npm run build` et corrige toute erreur TypeScript éventuelle.
4. Termine par un court récapitulatif des prochaines étapes pour moi (créer le projet Supabase, copier `.env.local` et lancer la Phase 2).
```