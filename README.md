# Portfolio de Paul Yvan Seka

Portfolio personnel basé sur la version complète fournie par Yann : présentation, projets, compétences, parcours et contact, avec thème clair/sombre et animations de verre liquide en WebGL.

## Développement local

```bash
npm ci
npm run dev
```

Ouvrir l’adresse affichée par Vite dans le terminal.

## Vérifications et compilation

```bash
npm run lint
npm run build
npm run preview
```

Le résultat de la compilation se trouve dans `dist/`.

## Organisation

- `index.html` contient la présentation, trois projets, le parcours et les coordonnées.
- `projets.html` propose le sommaire et les onze fiches détaillées.
- `src/projects/` regroupe les fiches partagées, incluses dans les deux pages par Vite, et les effectifs agrégés du simulateur DeciChurn.
- `src/verre.html` contient le shader commun aux deux pages.
- `src/styles.css` : apparence et adaptations aux tailles d’écran.
- `src/main.js` : interactions et animations, avec chargement du portrait adapté à Safari.
- `public/` : portrait transparent, police locale, captures, icônes et CV.

## Publication

Chaque push sur `main` lance `.github/workflows/deploy-pages.yml`, qui compile puis publie `dist/` sur GitHub Pages.
