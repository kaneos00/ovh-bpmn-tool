# Référentiel des branches de version

Ce document distingue les références applicatives, les branches de travail et la branche administrative du dépôt.

## Référence applicative courante

| Référence | Branche canonique | Commit de référence | Rôle |
|---|---|---|---|
| **V0.8** | `stable/v0.8` | `958289f29bd39aaeb230b110416b065d1c5e2130` (28/11/2026) | Base stable courante pour la reprise applicative V0.8. |

La branche `stable/v0.8` est la référence applicative à utiliser tant qu'une nouvelle référence n'a pas été explicitement validée et documentée dans `BRANCH-BASELINES.md`.

## Références historiques

| Référence | Ancienne branche / origine | Commit repère | Rôle |
|---|---|---|---|
| `V0.1` | historique | `d6fb8f64` | Repère historique conservé |
| `V0.2` | historique | `8c85c336` | Repère historique conservé |
| `V0.3` | historique | `b3efd8a6` | Repère historique conservé |
| `V0.4` | `v2.3` | `d4a8c389` | Référence V2 antérieure |
| `V0.5` | `v2.4` | `df25c696` | Repère V2 conservé ; même commit que V0.7 |
| `V0.6` | `v3` | `d372f644` | Base de la lignée V3 avant les évolutions #129 |
| `V0.7` | `feat/issue-129-documented-information` | `df25c696` | Référence V3 intégrant les informations documentées et les indicateurs de navigation |

La branche historique `V0.8` est obsolète. La branche `feat/process-creation-metadata` (`93aff50b`) est une étape antérieure de la lignée V0.8, remplacée par `stable/v0.8` qui contient 261 commits supplémentaires.

## Branche administrative

| Branche | Statut | Règle |
|---|---|---|
| `main` | **Obsolète comme base applicative ; conservée pour la gouvernance du dépôt** | Ne pas y développer de fonctionnalités KHI Flow, ne pas l'utiliser pour les recettes applicatives et ne pas la déployer. Elle reste protégée et porte les documents et workflows d'administration du dépôt. |

La branche `main` n'est donc ni la version applicative courante ni une branche à supprimer. Son rôle administratif ne doit pas être confondu avec celui de `stable/v0.8`.

## Autres lignées

- `v3` et `release/v3-freeze-2026-10-28` : lignée V3 distincte et gel historique ; ne remplacent pas automatiquement V0.8.
- `release/v2.2-reference-2026-10-24` : repère de la génération V2.2.
- Les branches `feat/*`, `fix/*`, `refactor/*`, `test/*`, `planning/*` et `work/*` sont des branches de travail. Leur présence ne signifie pas que leurs changements sont intégrés à la référence stable.

## Règles de gestion

1. Toute reprise applicative part de `stable/v0.8`, après vérification du SHA exact.
2. Une nouvelle référence stable est créée au commit exact qui a été validé ; une référence publiée n'est jamais déplacée.
3. La branche `main` reste réservée à la gouvernance et à la maintenance documentaire/technique du dépôt.
4. Les branches V2, V3, V0.10 et les branches de travail divergentes restent séparées jusqu'à décision explicite de portage.
5. Avant toute suppression d'une branche de travail, vérifier ses PR, ses commits propres, les références documentaires et les déploiements éventuels.
6. Ne pas supprimer une branche associée à une PR ouverte sans décision explicite.
7. Une création ou une mise à jour documentaire ne déclenche aucun déploiement.

Pour les SHA, comparaisons et règles détaillées, consulter [BRANCH-BASELINES.md](./BRANCH-BASELINES.md).
