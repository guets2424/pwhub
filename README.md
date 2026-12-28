# PWHub — PWA pour iPhone

Regroupe les vidéos des principaux sites de streaming en un seul endroit : recherche par
catégories, onglets par site, lecteur intégré (iframe), favoris et historique.

## Contenu du dossier

```
index.html            interface de l'app
styles.css            thèmes clair/sombre, safe-area iPhone
app.js                logique (catégories, recherche, lecteur, favoris, historique)
sw.js                 service worker : coquille hors-ligne
manifest.webmanifest  nom, icône, start_url, mode standalone
icons/                icon-180.png (écran d'accueil), 192, 512, 512-maskable
.nojekyll             empêche GitHub Pages de traiter le dossier avec Jekyll
```

## Mise en ligne sur GitHub Pages (5 minutes)

1. Crée un dépôt **public** sur github.com (ex. `pwhub`). Le plan gratuit exige un dépôt
   public pour Pages ; le contenu sera visible sur `https://<ton-user>.github.io/pwhub/`.
2. Dans le dépôt : **Add file → Upload files**, glisse tous les fichiers du dossier
   (y compris `.nojekyll` et le dossier `icons/`), puis **Commit changes**.
3. **Settings → Pages** : Source = *Deploy from a branch*, Branch = `main`, dossier = `/ (root)`,
   puis **Save**.
4. Attends 1–2 minutes : l'URL `https://<ton-user>.github.io/pwhub/` est en ligne en HTTPS.
   Le service worker et l'installation n'ont besoin de rien de plus.

> Alternative sans GitHub : glisser le dossier sur Netlify Drop ou Cloudflare Pages —
> même résultat, HTTPS gratuit.

## Installation sur l'iPhone 16 Pro (iOS 27)

1. Ouvre l'URL dans **Safari** (pas Chrome : « Ajouter à l'écran d'accueil » y est moins fiable
   sur iOS).
2. **Partager → Ajouter à l'écran d'accueil**.
3. Vérifie que **« Ouvrir comme app web »** est activé, puis **Ajouter**.
4. L'icône PWHub apparaît ; l'app s'ouvre alors en plein écran, sans la barre Safari.

Depuis iOS 26, un site ajouté à l'écran d'accueil s'ouvre déjà par défaut en mode web app :
le manifest sert surtout pour le nom, l'icône et l'adresse de départ.

## Utilisation

- **Explorer** : tape une recherche ou une catégorie. En mode « Tous », les 5 sites s'ouvrent
  dans des onglets (Pornhub, XVideos, XNXX, YouPorn, RedTube) ; le mode par site n'en ouvre
  qu'un. Les recherches récentes sont mémorisées sur l'appareil.
- **Lire une vidéo** : colle le lien d'une vidéo d'un des 5 sites → le lecteur intégré
  (iframe d'embed du site) s'ouvre. Le bouton **« Ouvrir sur le site ↗ »** reste disponible
  si le site refuse l'iframe ou si la pub/les redirections gênent.
- **Favoris ★ / Historique 🕘** : en bas, avec le lien vers la page d'origine.
- Le thème suit automatiquement le réglage clair/sombre de l'iPhone.

## Tests déjà faits

- Manifest : JSON valide, champs `name`, `short_name`, `start_url`, `display`, `icons` présents.
- Service worker : enregistré sans erreur, 8 fichiers mis en cache, page accessible hors-ligne.
- Chromium headless (iPhone simulé 393×852, thèmes sombre et clair) : 16 catégories affichées,
  0 erreur console ; une catégorie en mode « Tous » ouvre les 5 URL de recherche, le mode
  « Pornhub » n'en ouvre qu'une.
- Non vérifiable ici (pas d'internet) : que chaque site réponde aujourd'hui à l'embed et
  qu'il ne bloque pas l'iframe dans une WebView iOS. Le bouton « Ouvrir sur le site » couvre
  ce cas.

## Limites connues

- Pas d'API publique sur ces sites : chaque catégorie ouvre l'URL de recherche du site, pas une
  liste de vidéos intégrée.
- Les iframes des tubes embarquent leurs propres pubs/redirections.
- Le service worker exige HTTPS : GitHub Pages le fournit, un `file://` ne suffit pas.
