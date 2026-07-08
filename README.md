# 🎣 Triton Compétitions — Surfcasting FTPS

Application PWA (installable iOS/Android) de gestion des compétitions de
surfcasting pour Team Triton Surfcasters (Tunisie, affilié FTPS).

- **Règlement FTPS 2024** : T = (N × 50) + Poids − Pénalités, coefficient X,
  bredouille/absent/DQ, secteur technique, points-places, départages officiels.
- **Types** : Championnat FTPS, Inter-clubs (avec jumelage), Intra-club
  championnat / coupe / doublette.
- **Temps réel** : Firebase Firestore (plan Spark gratuit) — mode démo local
  tant que `lib/firebaseConfig.js` n'est pas rempli.
- **Rôles** : admin / éditeur / viewer.
- **Exports** : Excel multi-feuilles (xlsx) + affiches 1080×1080 et 1080×1920
  avec partage natif.

👉 Installation complète pas à pas : voir **GUIDE_INSTALLATION.md**

## Démarrage local (optionnel, pour développeurs)
```
npm install
npm run dev
```
Connexion démo : admin / triton2024
