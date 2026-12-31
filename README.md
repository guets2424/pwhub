# PWHub — v2.0.0-alpha

Refonte générique et autonome de l'interface et de l'infrastructure PWA. La branche de développement `refonte-v2` est indépendante de `main`.

## Démarrage local

Aucun backend, token, compte ni dépendance applicative.

```sh
python3 -m http.server 8000
```

Ouvrir http://localhost:8000. Le service worker nécessite HTTPS ou localhost. Pour contrôler le sous-chemin de déploiement, lancer le serveur depuis le répertoire parent et ouvrir le dossier du projet.

## Fonctionnalités

- Navigation à trois vues responsive, liens de navigation natifs et historique du navigateur.
- Apparence automatique, claire, sombre ou OLED ; densité confortable ou compacte.
- Libellés de catégories locaux : ajout, modification et suppression, contrôle des doublons.
- Préférences locales isolées dans la clé `pwhub:v2`.
- Réinitialisation avec confirmation et mode dégradé lorsque le stockage échoue.
- Shell statique hors ligne, cache versionné par scope, mise à jour sur action explicite.
- Aucune source distante, aucun lecteur, aucune recherche vidéo, aucune importation des anciennes données.

## Tests

```sh
node --test tests/*.test.mjs
```

Test navigateur facultatif : installer Playwright pour Python puis son navigateur (ou fournir le chemin d'un Chromium fonctionnel).

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
CHROMIUM_PATH=/chemin/vers/chromium python3 tests/browser_test.py
```

Omettre CHROMIUM_PATH lorsqu'un Chromium Playwright est installé et qu'aucun autre Chromium n'est détecté.

Voir [SUIVI_REFONTE_V2.md](SUIVI_REFONTE_V2.md) pour les résultats, limites et prochaines étapes.
