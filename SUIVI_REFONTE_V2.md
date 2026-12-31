# Suivi de refonte PWHub — v2.0.0-alpha
**Date : 31/12/2026**  
**Branche : refonte-v2**  
**Base : main, commit 30ef67060fc7137a4883f3593ab0bad257d830fb**

## Périmètre

Refonte générique de l'interface, de la sécurité côté client et de l'infrastructure PWA. Aucun connecteur, flux distant, système de recherche vidéo, lecteur vidéo ou migration des anciennes données. Aucun déploiement, release, ni fusion dans main. La branche GitHub est une branche de développement du dépôt public.

## Audit initial

- Application statique : HTML, CSS, JS, manifeste, service worker et quatre icônes existantes.
- Le service worker v1 supprimait tous les caches ne portant pas son propre nom, y compris ceux pouvant appartenir à d'autres applications du domaine.
- Mise à jour v1 activée automatiquement ; cache de navigation dynamique.
- Aucun backend ou authentification serveur.

## Travail effectué

| Module | Livraison |
|---|---|
| Interface | Nouveau dashboard, menu mobile avec safe areas, navigation latérale desktop, contrastes et focus clavier |
| Préférences | Système, clair, sombre, OLED ; densité compacte/confortable |
| Catégories | Libellés locaux uniquement : ajouter, renommer, supprimer, dédoublonner, limite 100 |
| Données | Clé pwhub:v2 distincte ; validation de schéma ; gestion des erreurs ; reset confirmé |
| Sécurité | CSP restrictive, referrer no-referrer, pas d'iframe, textes rendus via textContent, pas de dépendance externe |
| PWA | Manifeste, icônes conservées, installation selon capacités navigateur, cache de shell versionné et isolé par scope, activation explicite de la mise à jour |
| Maintenance | Module de logique indépendant, tests unitaires et de service worker, procédure de démarrage et test navigateur reproductible |

## Validation exécutée

- Syntaxe JavaScript : app.js, model.mjs, sw.js — OK.
- 6 tests unitaires du modèle — 6/6 réussis (valeurs par défaut, validation, opérations sur libellés, limite, sauvegarde/reset, stockage corrompu ou indisponible).
- 4 tests service worker / structure — 4/4 réussis (shell complet, suppression limitée au scope, requêtes non prévues ignorées, activation volontaire et restrictions du document).
- Serveur HTTP local — 7/7 fichiers vérifiés par requête.
- Test navigateur automatisé (tests/browser_test.py) — fourni, mais **non exécuté** : le lancement de Chromium échoue car le binaire système est absent. Les tests de navigateur réel, rendus visuels, installation iOS, mode hors ligne réel et parcours complets restent à valider.

## Choix et limites

- Pas de migration automatique des données v1 et pas de suppression de l'ancien cache global pwhub-v1, afin de ne pas effacer de données/caches potentiellement partagés. La v2 ne lit pas ce cache.
- Les catégories sont des libellés autonomes, non reliés à des contenus.
- Les préférences sont locales, non chiffrées ; ce n'est pas un mécanisme d'authentification. Aucun faux verrou de sécurité.
- La CSP via balise meta ne remplace pas les en-têtes HTTP de sécurité, notamment frame-ancestors. Le projet reste statique et sans serveur.
- Le cache ne prend en charge que les chemins exacts du shell, pas les URL à paramètres arbitraires. Revalidation lors du changement de version du service worker ; incrémenter CACHE à chaque modification du shell.
- Les icônes existantes sont conservées.
- Aucun déploiement ou changement de main demandé.

## Prochaine validation

1. Cloner la branche de développement et lancer le serveur local.
2. Exécuter le test navigateur avec un Chromium fonctionnel.
3. Vérifier Safari iPhone 16 Pro (ajout à l'écran d'accueil, safe areas, thèmes, navigation, hors ligne) et Edge Windows 10.
4. Si un hébergement de test est décidé ultérieurement, réserver un scope distinct et configurer les en-têtes de sécurité côté hébergeur.
5. Ne fusionner ni publier sans accord explicite.
