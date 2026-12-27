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

- Vite génère l’accueil en français (`index.html`) et en anglais (`en.html`) à partir de `src/home.html`.
- `src/catalogue.html` fournit le sommaire et les onze fiches en français (`projets.html`) et en anglais (`projects.html`).
- `src/locales/fr.json` et `src/locales/en.json` contiennent les textes des pages. Les interactions sont traduites dans `src/main.js`.
- `src/projects/` regroupe les fiches partagées et les effectifs agrégés du simulateur DeciChurn.
- `src/verre.html` contient le shader commun aux pages.
- `src/styles.css` : apparence et adaptations aux tailles d’écran.
- `src/main.js` : interactions et animations, avec chargement du portrait adapté à Safari.
- `public/` : portrait transparent, police locale, captures, icônes et CV.

## Publication

Chaque push sur `main` lance `.github/workflows/deploy-pages.yml`, qui compile puis publie `dist/` sur GitHub Pages.
