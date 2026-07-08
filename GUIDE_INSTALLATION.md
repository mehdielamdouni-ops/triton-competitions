# 📘 Guide d'installation — Triton Compétitions

Ce guide vous mène de zéro jusqu'à une application en ligne, installable sur les téléphones de tous vos joueurs. **Aucune connaissance en informatique n'est nécessaire.** Comptez environ 30 à 45 minutes, une seule fois.

**Bon à savoir avant de commencer :** l'application fonctionne déjà toute seule en « mode démo » dès qu'elle est en ligne (étapes 1, 3 et 4). L'étape 2 (Firebase) sert uniquement à ce que **tous les joueurs voient les mêmes classements en temps réel**. Vous pouvez donc faire les étapes dans cet ordre : 1 → 3 → 4 → tester → 2 → 5 → 6.

---

## ÉTAPE 1 — Créer un compte GitHub et y déposer le code

GitHub est un site qui stocke le code de l'application (comme un Google Drive pour les programmes).

1. Ouvrez **github.com** dans votre navigateur.
2. Cliquez sur le bouton **Sign up** en haut à droite.
3. Entrez votre e-mail, choisissez un mot de passe et un nom d'utilisateur (par exemple `mehdi-triton`). Validez le code reçu par e-mail.
4. Une fois connecté, cliquez sur le bouton vert **New** (ou le **+** en haut à droite → **New repository**).
   - *Ce que vous voyez à l'écran :* un formulaire « Create a new repository ».
5. Dans **Repository name**, tapez : `triton-competitions`
6. Laissez **Public** coché (nécessaire pour l'hébergement gratuit). Le code ne contient aucun mot de passe, c'est sans risque.
7. Cliquez sur le bouton vert **Create repository** en bas.
8. Sur la page suivante, cliquez sur le lien **uploading an existing file** (petite phrase bleue au milieu de la page).
   - *Ce que vous voyez :* une grande zone grise « Drag files here ».
9. Sur votre ordinateur, **décompressez** le fichier `triton-competitions.zip` que je vous ai fourni (clic droit → Extraire tout).
10. Ouvrez le dossier décompressé, **sélectionnez tout son contenu** (Ctrl+A) et **glissez-déposez** le tout dans la zone grise de GitHub. ⚠️ Glissez le *contenu* du dossier, pas le dossier lui-même : vous devez voir apparaître `package.json`, `app`, `components`, etc. dans la liste.
11. Attendez la fin du chargement, puis cliquez sur le bouton vert **Commit changes** en bas.

✅ Votre code est maintenant sur GitHub.

---

## ÉTAPE 2 — Créer un projet Firebase (base de données temps réel)

Firebase est un service gratuit de Google qui stocke les résultats et les diffuse en direct à tous les téléphones.

### 2a. Créer le projet

1. Ouvrez **console.firebase.google.com** et connectez-vous avec un compte Google (Gmail).
2. Cliquez sur **Créer un projet** (ou « Add project »).
3. Nom du projet : `triton-competitions` → **Continuer**.
4. Google Analytics : **désactivez-le** (bouton bascule) — inutile ici → **Créer le projet**. Patientez, puis **Continuer**.

### 2b. Activer la base de données Firestore

1. Dans le menu de gauche, cliquez sur **Build** → **Firestore Database**.
2. Cliquez sur **Créer une base de données**.
3. Choisissez l'emplacement **eur3 (Europe)** → **Suivant**.
4. Choisissez **Démarrer en mode production** → **Créer**.
5. Une fois créée, cliquez sur l'onglet **Règles** (Rules) en haut.
6. **Effacez tout** le texte affiché et remplacez-le par le contenu du fichier `firestore.rules` fourni avec le code (ouvrez-le avec le Bloc-notes, copiez tout, collez). Cliquez sur **Publier**.
   - *À quoi ça sert :* tout le monde connecté peut lire les classements, mais seuls l'Admin et les Éditeurs peuvent modifier les résultats.

### 2c. Activer la connexion par mot de passe

1. Menu de gauche : **Build** → **Authentication** → **Commencer**.
2. Cliquez sur **E-mail/Mot de passe** → activez le premier bouton → **Enregistrer**.
3. Onglet **Users** → **Ajouter un utilisateur** :
   - E-mail : `admin@triton.app` — Mot de passe : celui de votre choix (8 caractères minimum). ⚠️ Sur Internet, n'utilisez **pas** `triton2024` (ce mot de passe figure dans ce document) : choisissez-en un nouveau, connu de vous seul.
   - *L'astuce :* dans l'application, on tape juste `admin` ; le `@triton.app` est ajouté automatiquement.
4. Créez de la même façon vos autres comptes, par exemple `editeur1@triton.app` (saisie des résultats) et `joueur@triton.app` (lecture seule, un compte commun pour tous les joueurs suffit).
5. Pour chaque utilisateur créé, copiez son **UID** (colonne « UID utilisateur » — une longue suite de lettres).

### 2d. Attribuer les rôles

1. Retournez dans **Firestore Database** → onglet **Données**.
2. Cliquez sur **+ Démarrer une collection**. ID de la collection : `roles` → **Suivant**.
3. ID du document : **collez l'UID** de l'utilisateur admin.
4. Ajoutez deux champs :
   - Champ `role`, type `string`, valeur `admin`
   - Champ `nom`, type `string`, valeur `Mehdi` (ou le prénom voulu)
5. **Enregistrer**. Répétez pour chaque utilisateur (valeurs possibles de `role` : `admin`, `editeur`, `viewer`).

### 2e. Récupérer la configuration

1. Cliquez sur la **roue dentée** ⚙️ en haut à gauche → **Paramètres du projet**.
2. Descendez jusqu'à **Vos applications** → cliquez sur l'icône **</>** (Web).
3. Surnom : `triton-web` → **Enregistrer l'application**.
4. Firebase affiche un bloc de code contenant `apiKey: "AIza..."`, `authDomain: "..."`, etc. **Gardez cette page ouverte.**
5. Sur GitHub, ouvrez votre dépôt `triton-competitions` → dossier `lib` → fichier `firebaseConfig.js` → cliquez sur le **crayon** ✏️ (Edit).
6. Recopiez les 6 valeurs de Firebase entre les guillemets correspondants (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).
7. Cliquez sur **Commit changes** (bouton vert). Vercel remettra le site à jour tout seul en 1 à 2 minutes.

✅ La synchronisation temps réel est prête. (Cette clé « apiKey » est publique par conception chez Firebase : ce sont les règles de l'étape 2b qui protègent vos données.)

---

## ÉTAPE 3 — Créer un compte Vercel et le connecter à GitHub

Vercel est l'hébergeur gratuit qui met votre application en ligne.

1. Ouvrez **vercel.com** → cliquez sur **Sign Up**.
2. Choisissez **Continue with GitHub** → autorisez la connexion (bouton vert **Authorize**).
3. Si on vous demande un type de compte, choisissez **Hobby** (gratuit) et votre nom.

✅ Vercel et GitHub sont liés.

---

## ÉTAPE 4 — Déployer l'application

1. Sur Vercel, cliquez sur **Add New…** → **Project**.
2. Vous voyez la liste de vos dépôts GitHub : en face de `triton-competitions`, cliquez sur **Import**.
3. Ne changez **aucun réglage** (Vercel détecte Next.js tout seul) → cliquez sur **Deploy**.
4. Patientez 1 à 2 minutes. Des confettis apparaissent 🎉 avec un aperçu de l'application.
5. Cliquez sur l'aperçu : votre application est en ligne à une adresse du type **https://triton-competitions.vercel.app**

C'est **cette adresse** que vous partagerez. À chaque fois que vous modifierez un fichier sur GitHub, Vercel republiera automatiquement le site.

✅ Testez : ouvrez l'adresse sur votre téléphone, connectez-vous (en mode démo : `admin` / `triton2024` — après l'étape 2 : `admin` / votre mot de passe Firebase) et ouvrez la compétition de démonstration « Inter-clubs Hammamet ».

---

## ÉTAPE 5 — Partager le lien avec les joueurs

1. Copiez l'adresse `https://triton-competitions.vercel.app` (la vôtre exactement).
2. Envoyez-la dans le groupe WhatsApp / Messenger du club avec le compte de lecture, par exemple :

> 🎣 Nouveau ! Les classements du club en direct :
> https://triton-competitions.vercel.app
> Connexion : identifiant **joueur** — mot de passe **……**
> Ajoutez l'app à votre écran d'accueil (voir ci-dessous) 👇

3. Les joueurs avec le rôle `viewer` voient tout et peuvent télécharger les exports, mais ne peuvent rien modifier.

---

## ÉTAPE 6 — Installer l'application sur les téléphones

L'application s'installe **sans App Store ni Play Store**, directement depuis le navigateur.

### Sur iPhone (iOS)

1. Ouvrez le lien dans **Safari** (obligatoirement Safari).
2. Touchez le bouton **Partager** (le carré avec une flèche vers le haut, en bas de l'écran).
3. Faites défiler et touchez **« Sur l'écran d'accueil »**.
4. Touchez **Ajouter** en haut à droite.
5. L'icône dorée « Triton » apparaît sur l'écran d'accueil, comme une vraie application.

### Sur Android

1. Ouvrez le lien dans **Chrome**.
2. Soit une bulle **« Installer l'application »** apparaît en bas : touchez-la.
3. Soit touchez les **trois points ⋮** en haut à droite → **« Ajouter à l'écran d'accueil »** (ou « Installer l'application ») → **Installer**.
4. L'icône « Triton » apparaît sur l'écran d'accueil.

---

## 🆘 En cas de problème

| Problème | Solution |
|---|---|
| « Mode démo local » reste affiché | Le fichier `lib/firebaseConfig.js` n'est pas rempli, ou Vercel n'a pas fini de redéployer (attendez 2 min, puis rechargez). |
| Connexion refusée après l'étape 2 | Vérifiez que l'utilisateur existe dans Firebase → Authentication, et tapez juste l'identifiant (`admin`), pas l'e-mail complet. |
| Un joueur ne voit pas les mises à jour | Il utilise l'ancienne version en cache : fermer complètement l'app et la rouvrir. |
| Le déploiement Vercel échoue | Vérifiez à l'étape 1 que `package.json` est bien à la **racine** du dépôt GitHub (pas dans un sous-dossier). |
| Remplacer le logo Ψ par le vrai logo du club | Remplacez `public/icon-192.png` et `public/icon-512.png` par votre logo (mêmes noms, mêmes tailles) via GitHub → Add file → Upload files. |

## 💰 Coût

Tout est gratuit et le reste pour un club : Vercel Hobby (largement suffisant), Firebase plan Spark (50 000 lectures/jour — une compétition de 60 joueurs en consomme une petite fraction).
