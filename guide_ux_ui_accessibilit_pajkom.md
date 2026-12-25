# Guide UX/UI & Accessibilité — PAJKOM

L'interface de Pajkom doit respecter une règle d'or : **"Si un utilisateur met plus de 5 secondes à comprendre quoi cliquer, c'est trop compliqué."**

Le design combine :
* **L'efficacité brute de Craigslist :** Tout est visible dès la page d'accueil, temps de chargement instantané, pas de pop-ups agressifs.
* **La clarté visuelle de Leboncoin :** Cartes propres, gros boutons d'action, filtres évidents.
* **L'accessibilité "Faible Littératie" :** Icônes parlantes, couleurs distinctes, audio intégré, bouton WhatsApp omniprésent.

---

## 1. Identité Visuelle & Palette (Simple et Lisible)

Contraste élevé (lisible en plein soleil sur un écran de smartphone d'entrée de gamme) :

* **Fond principal :** Blanc pur (`#FFFFFF`) et Gris très clair (`#F8FAFC`) pour la légèreté.
* **Texte principal :** Noir charbon (`#0F172A`) — jamais de gris trop pâle illisible.
* **Couleur Primaire (Marque / Action principale) :** Vert Comores / Confiance (`#15803D` - Tailwind `green-700`) ou Jaune Pages Jaunes foncé/Ambre (`#D97706` - Tailwind `amber-600`) pour les éléments "Publier".
  * *Recommandation :* **Jaune/Ambre chaud** pour le bouton **"+ Publier"** (rappel Pages Jaunes + ultra visible) et **Vert WhatsApp (`#16A34A`)** exclusivement réservé aux boutons de contact WhatsApp.
* **Couleur Appel Téléphonique :** Bleu franc (`#1D4ED8` - Tailwind `blue-700`).
* **Typographie :** Police système sans-serif (`Inter` ou police native du téléphone pour 0 Ko de téléchargement). Taille minimale du corps de texte : `16px`.

---

## 2. Wireframes Mobile-First (85%+ du trafic)

### 2.1 Page d'Accueil (`/`)

```text
+------------------------------------------+
| [Logo PAJKOM]          [ + PUBLIER ]     |  <- Header fixe, 2 éléments max
+------------------------------------------+
|  [ 🔍 Que cherchez-vous ? (Plombier...) ]|  <- Barre de recherche large
|  [ 📍 Toutes les îles ▼ ]                |  <- Filtre île rapide
+------------------------------------------+
|  [ 🏢 Pros & Services ] [ 📢 Annonces ]  |  <- Onglets simples
+------------------------------------------+
|  Catégories (Grille d'icônes 3 colonnes) |
|  +-------+  +-------+  +-------+         |
|  |  🔧   |  |  🏥   |  |  🚗   |         |
|  |Artisan|  | Santé |  | Trans.|         |
|  +-------+  +-------+  +-------+         |
|  +-------+  +-------+  +-------+         |
|  |  🏠   |  |  🍽️   |  |  🤝   |         |
|  | Immo  |  | Resto |  |Entraide|        |
|  +-------+  +-------+  +-------+         |
+------------------------------------------+
|  Derniers ajouts (Style liste compacte)  |
|  +------------------------------------+  |
|  | [Photo] Ali Plomberie ✅           |  |
|  |         📍 Moroni (Volo-Volo)      |  |
|  |         [💬 WhatsApp]  [📞 Appeler]|  |
|  +------------------------------------+  |
+------------------------------------------+
|  Besoin d'aide pour publier ?            |
|  [ 💬 Envoyer un vocal WhatsApp à Pajkom]|  <- Filet de sécurité analphabétisme
+------------------------------------------+
```

### 2.2 Page Fiche Détaillée (`/fiche/[slug]`)

```text
+------------------------------------------+
|  < Retour                       [🔗 Partager]
+------------------------------------------+
|  [     Photo principale (WebP)      ]    |
|  (Carrousel simple si 2-3 photos)        |
+------------------------------------------+
|  [Badge: PRO] [✅ Vérifié]               |
|  ALI PLOMBERIE & DÉPANNAGE               |
|  📍 Grande Comore — Moroni               |
|  🧭 Repère : En face de la station Total |
+------------------------------------------+
|  🔊 Écouter la présentation (0:24)       |  <- Si note vocale présente
|  [ ▶  ━━━━━━━━━━━━●━━━━━━━  0:24 ]       |
+------------------------------------------+
|  Description :                           |
|  Intervention rapide fuite d'eau,        |
|  installation chauffe-eau, 7j/7.         |
+------------------------------------------+
|  ⚠️ Signaler un problème / faux numéro   |
+------------------------------------------+
| ===== BARRE FIXE EN BAS D'ÉCRAN =====    |
| [   💬 WHATSAPP   ] [   📞 APPELER   ]   |  <- Toujours accessible au pouce
+------------------------------------------+
```

### 2.3 Parcours de Publication Ultra-Simple (`/publier`)

Pour maximiser la conversion, **aucune création de compte n'est demandée avant le formulaire**. Le formulaire est découpé en **3 écrans très courts** avec barre de progression (`1/3`, `2/3`, `3/3`) :

* **Étape 1 — C'est quoi ? (Uniquement des gros boutons visuels)**
  * Choix 1 : *Je suis un Professionnel / Artisan* vs *Je poste une Annonce / Entraide*.
  * Choix 2 : Grille d'icônes des catégories (1 tap pour passer à la suite).
* **Étape 2 — Où et Qui ? (4 champs max)**
  * Titre / Nom (ex: *"Moussa Électricien"* ou *"Vends scooter"*).
  * Île (4 gros boutons : Ngazidja / Ndzuwani / Mwali / Diaspora) + Ville.
  * Repère local (ex: *"À côté du lycée..."*).
  * Numéro de téléphone (préfixe `+269` pré-rempli par défaut, modifiable) + case cochée par défaut *"Disponible sur WhatsApp"*.
* **Étape 3 — Présentez-vous (Écrit OU Vocal + Photo)**
  * **Bouton Micro géant :** *"Parlez pendant 30 secondes pour vous présenter"* (idéal pour ceux qui n'aiment pas écrire).
  * Champ texte court (optionnel si audio enregistré).
  * Bouton **"Ajouter une photo"** (caméra ou galerie, compressée automatiquement).
  * Gros bouton vert : **"PUBLIER GRATUITEMENT"**.

* **Écran de Confirmation (Crucial pour le bouche-à-oreille) :**
  * *"Bravo, votre fiche est en ligne !"*
  * Gros bouton **"Partager ma fiche sur WhatsApp"** (pour que le pro la mette immédiatement dans son statut ou ses groupes).
  * Affichage d'un lien/code secret à copier (ou s'envoyer sur WhatsApp) pour pouvoir modifier ou supprimer la fiche plus tard.

---

## 3. Liste des Catégories MVP (Avec Icônes Lucide)

Pour garder un esprit Craigslist/Leboncoin clair sans noyer l'utilisateur, limiter le lancement à **10-12 catégories principales** :

1. **Artisans & Bâtiment** (`Wrench`) — Plombier, électricien, maçon, menuisier, soudeur.
2. **Santé & Pharmacies** (`Stethoscope`) — Médecins, cliniques, pharmacies, infirmiers.
3. **Transports & Taxi** (`Car`) — Taxis, location voiture, déménagement, fret maritime/aérien.
4. **Commerces & Boutiques** (`Store`) — Alimentation, quincaillerie, téléphonie, vêtements.
5. **Restauration & Hôtels** (`Utensils`) — Restaurants, traiteurs, hôtels, chambres d'hôtes.
6. **Services & Administratif** (`Briefcase`) — Avocats, comptables, transfert d'argent, imprimerie, informatique.
7. **Éducation & Cours** (`GraduationCap`) — Soutien scolaire, écoles, formations.
8. **Immobilier** (`Home`) — Maisons à louer/vendre, terrains, colocations.
9. **Véhicules** (`Bike`) — Voitures et motos d'occasion, pièces détachées.
10. **À vendre (Occasion/Neuf)** (`Tag`) — Téléphones, électroménager, meubles.
11. **Emploi** (`Users`) — Offres et demandes d'emploi.
12. **Entraide & Coups de main** (`HeartHandshake`) — Colis diaspora (GP/valises), covoiturage, bénévolat, demandes d'aide.