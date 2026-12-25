# CLAUDE.md — Instructions & Règles Projet PAJKOM

Ce fichier sert de contexte permanent pour tout assistant IA travaillant sur le dépôt **Pajkom**. Lis-le attentivement avant de générer ou modifier du code.

---

## 1. Contexte du Projet
**Pajkom** est un annuaire des professionnels et site de petites annonces/entraide pour les Comores et la diaspora comorienne (hybride Pages Jaunes + Craigslist/Leboncoin).
Les documents de référence se trouvent dans `/docs` :
- `docs/01_PRD_PAJKOM.md` : Spécifications fonctionnelles et vision.
- `docs/02_ARCHITECTURE_TECH_STACK.md` : Stack, structure des dossiers et schéma SQL.
- `docs/03_UI_UX_DESIGN_SYSTEM.md` : Wireframes et règles d'accessibilité.
- `docs/05_ROADMAP_IMPLEMENTATION.md` : Ordre des tâches à réaliser.

---

## 2. Contraintes Absolues (Ne jamais enfreindre)

1. **Performance Réseau Faible (3G Comores) :**
   - Privilégier les **React Server Components (RSC)** par défaut. N'utiliser `'use client'` que pour les composants strictement interactifs (formulaires, lecteur audio, filtres dynamiques).
   - Ne jamais installer de librairies lourdes inutiles (ex: pas de Moment.js, pas de Lodash entier, pas d'animations Framer Motion lourdes).
   - Toujours compresser les images côté client avant l'upload vers Supabase Storage.
2. **Simplicité & Accessibilité (Faible Littératie) :**
   - Tous les textes de l'interface sont en **français simple, direct et court**.
   - Les boutons d'action critiques (`WhatsApp`, `Appeler`, `Publier`) doivent avoir une hauteur minimale de `48px` (`min-h-12`) pour être faciles à cliquer au pouce sur mobile.
   - Chaque catégorie doit afficher son icône Lucide à côté de son libellé.
3. **Zéro Sur-Ingénierie (KISS / YAGNI) :**
   - Implémenter uniquement ce qui est demandé dans la tâche en cours. Ne pas ajouter de fonctionnalités V2 (paiements, messagerie interne, notifications push complexes) sans demande explicite.

---

## 3. Conventions de Code & Standards

- **Langage :** TypeScript en mode strict (`strict: true`). Interdiction d'utiliser `any`.
- **Framework :** Next.js App Router (`src/app/`). Utiliser les **Server Actions** pour les mutations (création de fiche, signalement, actions admin) plutôt que de multiplier les routes `/api`.
- **Validation :** Valider systématiquement les entrées utilisateur avec **Zod** côté client ET côté serveur dans chaque Server Action.
- **Styling :** Tailwind CSS uniquement. Design **Mobile-First** (écrire d'abord les classes mobiles, puis `md:` / `lg:`).
- **Nommage :**
  - Composants React : `PascalCase` (ex: `ListingCard.tsx`).
  - Fonctions utilitaires / hooks : `camelCase` (ex: `formatComorosPhone.ts`).
  - Tables et colonnes SQL : `snake_case` (ex: `phone_number`, `created_at`).
  - Code (variables, fonctions, commentaires techniques) en **anglais** ; textes affichés à l'utilisateur (UI) en **français**.

---

## 4. Règles Métier Spécifiques (Comores)

- **Formatage des numéros de téléphone :**
  - Si l'utilisateur saisit un numéro local comorien à 7 chiffres (ex: `331 23 45` ou `3312345`), préfixer automatiquement avec `+269`.
  - Pour les liens WhatsApp, utiliser le format officiel sans `+` ni espaces : `https://wa.me/2693312345?text=...` avec un message pré-rempli encodé en URL (ex: *"Bonjour, j'ai vu votre fiche sur Pajkom..."*).
- **Sécurité des données :**
  - Ne jamais exposer la colonne `edit_token` ni `SUPABASE_SERVICE_ROLE_KEY` côté client.
  - Nettoyer/échapper toute entrée texte et valider les types MIME des fichiers uploadés (images et audio uniquement).
- **SEO & Partage Social :**
  - Toute page `/fiche/[slug]` doit implémenter `generateMetadata()` avec `openGraph` (`title`, `description`, `images`) pour un affichage propre dans les groupes WhatsApp et Facebook.

---

## 5. Protocole de Travail de l'IA

Avant de coder une fonctionnalité importante :
1. Explique brièvement ton plan en 3-5 points (fichiers à créer/modifier).
2. Vérifie que les types TypeScript correspondent au schéma `docs/02_ARCHITECTURE_TECH_STACK.md`.
3. Gère toujours les états d'interface : **Chargement** (skeleton léger), **Vide** (message encourageant + bouton "Publier"), et **Erreur** (message clair en français).
4. Après modification, indique les commandes à lancer pour vérifier (ex: `npm run build`, `npm run lint`).