# Roadmap d'Implémentation — PAJKOM

Ce plan découpe la construction du MVP en **5 phases courtes**. Chaque tâche est conçue pour être donnée directement à votre assistant IA (Cursor, Claude, Copilot) en référençant vos fichiers `/docs`.

---

## Phase 1 : Fondations & Base de Données (Jours 1-2)

### Tâches
- [ ] **1.1 Initialisation Next.js :** Créer le projet Next.js (App Router, TypeScript, Tailwind CSS) et installer `lucide-react`, `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `browser-image-compression`.
- [ ] **1.2 Setup Supabase :** Créer le projet gratuit sur Supabase, exécuter le schéma SQL (`docs/02_ARCHITECTURE_TECH_STACK.md`), créer les buckets `listing-images` et `listing-audio`.
- [ ] **1.3 Données initiales (Seed) :** Écrire un script SQL pour insérer les 12 catégories et les principales villes des 3 îles (Ngazidja, Ndzuwani, Mwali) + Diaspora.
- [ ] **1.4 Configuration client/serveur :** Mettre en place `src/lib/supabase/client.ts` et `server.ts` ainsi que les utilitaires de formatage téléphone Comores (`+269`) et liens WhatsApp.

> **Exemple de prompt pour démarrer la Phase 1 avec l'IA :**
> *"Lis `CLAUDE.md` et `docs/02_ARCHITECTURE_TECH_STACK.md`. Génère le fichier `supabase/seed.sql` contenant les 12 catégories décrites dans `docs/03_UI_UX_DESIGN_SYSTEM.md` et une liste réaliste des villes/villages principaux de Grande Comore, Anjouan, Mohéli et de la Diaspora (France, Mayotte, La Réunion)."*

---

## Phase 2 : Consultation & Recherche "Esprit Craigslist" (Jours 3-5)

### Tâches
- [ ] **2.1 Layout Mobile-First :** Header minimaliste (`Logo Pajkom` + bouton `+ Publier`), Footer léger avec lien *"Aide WhatsApp"*.
- [ ] **2.2 Page d'accueil (`/`) :** Barre de recherche + sélecteur d'île + grille d'icônes des catégories + liste des 15 dernières fiches publiées.
- [ ] **2.3 Page Explorer (`/explorer`) :** Filtrage dynamique via paramètres d'URL (`?q=plombier&island=ngazidja&category=artisans&type=pro`) pour que chaque recherche soit partageable en lien sur WhatsApp.
- [ ] **2.4 Page Fiche (`/fiche/[slug]`) :** Affichage complet, lecteur audio simple (si note vocale), barre fixe en bas avec boutons géants **WhatsApp** et **Appeler**, bouton **Partager**, et `generateMetadata()` pour les aperçus WhatsApp/Facebook.

> **Exemple de prompt pour la Phase 2 :**
> *"En suivant le wireframe de `docs/03_UI_UX_DESIGN_SYSTEM.md` et les règles de `CLAUDE.md`, crée la page `/fiche/[slug]/page.tsx` en Server Component. Inclus les balises Open Graph dynamiques, le repère visuel, un lecteur audio HTML5 stylisé si `audio_url` existe, et la barre sticky mobile WhatsApp + Appeler."*

---

## Phase 3 : Dépôt d'Annonce / Inscription Ultra-Simple (Jours 6-8)

### Tâches
- [ ] **3.1 Formulaire en 3 étapes (`/publier`) :**
  - Étape 1 : Choix visuel Type + Catégorie (gros boutons).
  - Étape 2 : Titre, Île/Ville, Repère, Téléphone (+269 par défaut).
  - Étape 3 : Enregistreur vocal intégré (`MediaRecorder API`, limite 30s) OU texte + upload 1 à 3 photos avec compression automatique WebP.
- [ ] **3.2 Server Action de publication :** Validation Zod, anti-spam honeypot, génération d'un slug unique et d'un `edit_token`, insertion en base.
- [ ] **3.3 Page de succès & viralité :** Affichage du lien de la fiche + bouton **"Partager ma fiche sur WhatsApp"** + lien d'édition secret (`/gerer/[edit_token]`) pour modifier ou supprimer l'annonce plus tard.
- [ ] **3.4 Filet de sécurité analphabétisme :** Bouton discret mais accessible *"Vous préférez envoyer un vocal WhatsApp ? Nous créons votre fiche pour vous"*.

---

## Phase 4 : Confiance, Modération & Back-office (Jours 9-10)

### Tâches
- [ ] **4.1 Signalement :** Bouton *"Signaler un problème"* sur chaque fiche (faux numéro, déjà vendu, arnaque) enregistré dans la table `reports`.
- [ ] **4.2 Back-office Admin (`/admin`) :** Protégé par Supabase Auth (votre compte admin unique). Permet de :
  - Voir les nouvelles fiches et les signalements.
  - Cocher/décocher le badge **"Vérifié"**.
  - Archiver/supprimer un spam en 1 clic.
  - Ajouter rapidement des fiches en série (mode "Saisie rapide" pour votre pré-remplissage).
- [ ] **4.3 Compteurs d'usage :** Incrémenter `contact_clicks_count` lors du clic sur WhatsApp/Appeler (pour mesurer l'utilité réelle de Pajkom).

---

## Phase 5 : Finitions, PWA & Lancement Terrain (Jours 11-14)

### Tâches
- [ ] **5.1 PWA (Progressive Web App) :** Ajouter `manifest.json` et icônes pour que les utilisateurs puissent installer Pajkom sur leur écran d'accueil Android/iOS comme une appli.
- [ ] **5.2 Audit Performance 3G :** Tester dans Chrome DevTools en mode *"Slow 3G"* et vérifier que chaque page charge rapidement (< 2-3 sec).
- [ ] **5.3 Déploiement Vercel + Nom de domaine :** Acheter `pajkom.com` (ou `.km`) et configurer le HTTPS.
- [ ] **5.4 Seeding initial :** Saisir les 100 premières fiches utiles (pharmacies, urgences, taxis, artisans connus) avant d'envoyer les premiers messages dans les groupes WhatsApp et Facebook.
- [ ] **5.5 Préparation Salons Diaspora :** Générer un QR Code haute définition pointant vers `https://pajkom.com/publier` pour vos flyers et cartes de visite.

---

## Conseil d'or pour coder avec l'IA
Ne demandez jamais à l'IA de *"coder tout le site d'un coup"*. Travaillez **tâche par tâche** (ex: `1.4`, puis `2.1`, puis `2.2`), testez dans votre navigateur à chaque étape, faites un `git commit` dès que ça fonctionne, puis passez à la tâche suivante.