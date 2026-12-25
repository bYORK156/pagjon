# Product Requirements Document (PRD) & Cahier des Charges — PAJKOM

**Nom du projet :** Pajkom (Pages Jaunes & Petites Annonces des Comores)  
**Version :** 1.0 (MVP)  
**Statut :** Prêt pour développement  
**Positionnement :** L'annuaire et réseau d'entraide ultra-simple des Comores et de sa diaspora, à mi-chemin entre *Pages Jaunes*, *Craigslist* et *Leboncoin*.

---

## 1. Vision & Problématique

### 1.1 Le Constat
Aux Comores et au sein de la diaspora comorienne (France, Mayotte, La Réunion), la recherche d'un professionnel fiable, d'un service ou d'un objet repose presque exclusivement sur le bouche-à-oreille et des groupes WhatsApp/Facebook saturés où l'information disparaît en quelques heures.

### 1.2 La Solution : Pajkom
Créer une plateforme web **ultra-légère, visuelle et sans friction** permettant :
1. **De recenser** tous les professionnels, artisans, commerces et services essentiels des Comores.
2. **De publier** des offres d'entraide ou petites annonces (particuliers & pros) dans l'esprit direct de Craigslist/Leboncoin.
3. **De mettre en relation instantanément** via téléphone et WhatsApp, y compris pour un public peu alphabétisé.

---

## 2. Personas Cibles

| Persona | Profil | Besoin principal | Contraintes majeures |
| :--- | :--- | :--- | :--- |
| **L'Artisan / Pro local** | Plombier, mécanicien, couturier, taxi à Moroni ou Mutsamudu. | Trouver plus de clients sans payer de pub ni gérer un site web. | Utilise uniquement son smartphone, parfois peu à l'aise avec la lecture/écriture en français, connexion 3G/4G limitée. |
| **Le Particulier local** | Habitant d'une des 3 îles. | Trouver un numéro utile, un service ou acheter/vendre un bien rapidement. | Veut une réponse immédiate (appel/WhatsApp), pas de création de compte obligatoire pour consulter. |
| **Le Membre de la Diaspora** | Comorien résidant en France, à Mayotte ou La Réunion. | Trouver un prestataire de confiance au pays (travaux, démarches, événements) ou aider la famille. | Cherche de la fiabilité (repères clairs, avis/recommandations, contact WhatsApp fonctionnel). |
| **L'Aidant / Ambassadeur** | Jeune étudiant ou proche aidant un artisan à s'inscrire. | Créer la fiche de son oncle/voisin en moins de 2 minutes. | Besoin d'un formulaire express permettant d'inscrire un tiers facilement. |

---

## 3. Périmètre Fonctionnel (MVP vs V2)

### 3.1 Fonctionnalités MVP (V1 — Lancement rapide)

#### A. Consultation & Recherche (Sans compte requis)
* **Page d'accueil "Craigslist moderne" :** Accès immédiat à une barre de recherche, un sélecteur de zone géographique et une grille visuelle de catégories avec grandes icônes.
* **Filtres géographiques natifs :**
  * Grande Comore (Ngazidja) + villes/villages clés
  * Anjouan (Ndzuwani) + villes/villages clés
  * Mohéli (Mwali) + villes/villages clés
  * Diaspora (France, Mayotte, La Réunion, Autre)
* **Deux grands univers unifiés :**
  1. **Annuaire Pro & Services** (Fiches permanentes : Artisans, Santé, Transports, Commerces, Administrations).
  2. **Petites Annonces & Entraide** (Annonces datées : Emploi, Immobilier, Véhicules, À vendre, Coups de main / Covoiturage).
* **Fiche détaillée orientée action :**
  * Bouton géant **"Contacter sur WhatsApp"** (pré-rempli avec le titre de la fiche).
  * Bouton géant **"Appeler"** (`tel:+269...`).
  * **Champ "Repère local"** (ex: *"En face de la mosquée de Volo-Volo"*) indispensable en l'absence d'adresses postales standardisées.
  * **Note vocale de présentation (optionnelle mais clé) :** Possibilité d'écouter un audio de 30 sec (en shikomor ou français) où le pro explique ce qu'il fait.
  * **Partage WhatsApp / Facebook en 1 clic** avec aperçu enrichi (Open Graph : photo, titre, ville).

#### B. Inscription & Dépôt de fiche/annonce (Conversion maximale)
* **Flux ultra-simplifié (3 étapes max) :**
  1. Je choisis une grande icône (Catégorie + Type : Pro ou Annonce/Entraide).
  2. Je saisis le strict minimum : Nom/Titre, Numéro WhatsApp/Tél, Île/Ville, Repère, et au choix une courte description écrite **OU** un enregistrement vocal (30s) + 1 à 3 photos.
  3. Validation rapide.
* **Authentification sans friction :**
  * Pas de formulaire de 15 champs ni de mot de passe complexe obligatoire.
  * Option A (Recommandée MVP) : Publication avec numéro de téléphone + code de gestion secret ou validation par email/lien magique, avec passage en file de modération rapide (anti-spam) ou publication immédiate avec signalement.
  * Option B : Bouton **"Inscrire via WhatsApp"** (ouvre un message pré-formaté vers l'administrateur Pajkom qui publie la fiche pour les personnes ne sachant pas lire/écrire).

#### C. Modération & Administration (Back-office minimal)
* Tableau de bord admin sécurisé pour :
  * Ajouter massivement des fiches (seeding initial : hôpitaux, pharmacies, taxis, hôtels).
  * Valider, modifier ou supprimer une fiche/annonce.
  * Attribuer un badge **"Vérifié"** aux pros fiables.
  * Gérer les signalements (bouton "Signaler un faux numéro / arnaque" sur chaque fiche).

### 3.2 Hors-périmètre MVP (Prévu pour V2)
* Paiements en ligne (Huri Money, MVola, Stripe) pour les fiches sponsorisées.
* Messagerie interne (inutile au début : WhatsApp fait déjà le travail).
* Système de notation complexe avec commentaires publics (remplacé au MVP par un simple compteur "Recommandé par X personnes" ou signalement, pour éviter les règlements de comptes non modérés).
* Application mobile native iOS/Android (le site sera une **PWA — Progressive Web App** installable sur l'écran d'accueil).

---

## 4. Contraintes Non-Fonctionnelles Critiques

1. **Performance Réseau Faible (3G / Connexion instable) :**
   * Poids d'une page chargée : **< 300 Ko** (hors photos).
   * Compression automatique des images côté client avant l'envoi (format WebP, max 800px de large, < 150 Ko par image).
   * Zéro framework lourd côté client, pas d'animations superflues.
2. **Accessibilité & Faible Littératie :**
   * Chaque catégorie et action majeure est accompagnée d'une **icône explicite** et d'un code couleur cohérent.
   * Langage extrêmement simple (phrases courtes, verbes d'action : *"Appeler"*, *"Publier"*, *"Chercher"*).
   * Architecture prête pour un basculement multilingue futur (**Français / Shikomor**).
3. **SEO & Viralité Sociale :**
   * URLs propres et lisibles (ex: `/ngazidja/moroni/plombier-ali-123`).
   * Balises Open Graph dynamiques (`og:title`, `og:description`, `og:image`) pour que chaque lien partagé dans un groupe WhatsApp ou Facebook donne envie de cliquer.

---

## 5. Stratégie de Lancement & Acquisition

1. **Phase 0 — Seeding (Avant ouverture publique) :**
   * Pré-remplir Pajkom avec **100 à 200 fiches utiles** (urgences, pharmacies, compagnies aériennes/maritimes, hôtels, quelques artisans de l'entourage). Un annuaire vide fait fuir les premiers visiteurs.
2. **Phase 1 — Bouche-à-oreille & Groupes WhatsApp / Facebook :**
   * Partager non pas le site en général, mais des **listes utiles** (*"Voici la liste à jour des numéros d'urgence et artisans à Moroni sur Pajkom"*).
   * Proposer aux pros déjà présents sur Facebook de leur créer leur fiche gratuitement et leur envoyer leur lien personnel à mettre en statut WhatsApp.
3. **Phase 2 — Salons de la Diaspora (Africaine / Comorienne) :**
   * Flyers et kakémonos avec **QR Code géant** : *"Trouvez un pro aux Comores ou inscrivez votre activité gratuitement en 1 minute"*.
   * Recrutement d'ambassadeurs locaux pour inscrire les artisans directement sur le terrain.

---

## 6. Indicateurs de Succès (KPIs du MVP)
* **Nombre de fiches actives** (Objectif 3 mois : 500 fiches réparties sur les 3 îles).
* **Taux de conversion du formulaire d'ajout** (% de personnes qui commencent et terminent une inscription).
* **Nombre de clics sur "WhatsApp" / "Appeler"** (la vraie mesure de valeur rendue aux utilisateurs).
* **Nombre de partages de fiches** via le bouton de partage.