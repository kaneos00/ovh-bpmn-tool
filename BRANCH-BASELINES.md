# Références de branches et règles de reprise

Dernière vérification : 17 décembre 2026.  
Ce document est la source de vérité pour choisir une base de développement, de comparaison ou de déploiement. Les noms et dates des branches ne suffisent pas : toujours vérifier le SHA.

## Décision de référence

### Référence applicative V0.8

- **Branche canonique :** `stable/v0.8`
- **Commit exact :** `958289f29bd39aaeb230b110416b065d1c5e2130`
- **Date du commit :** 28 novembre 2026
- **Dernier commit :** `test(grid): cover shared grid wrapper passthrough`
- **Rôle :** base stable de référence pour la reprise applicative V0.8, les audits de régression et les comparaisons fonctionnelles.
- **CI observée sur ce SHA :** les workflows `Validate` et `Frontend regression tests` exécutés le 1er décembre 2026 sont terminés avec succès. Cela ne vaut pas recette fonctionnelle complète ni preuve de déploiement.

**Pour toute reprise applicative issue de la V0.8, partir de `stable/v0.8` et vérifier que son HEAD correspond toujours au SHA ci-dessus.** Si la branche avance, actualiser ce document après vérification des changements et de la CI.

### Ancienne référence `feat/process-creation-metadata`

- **Commit historique :** `93aff50b1bfd5763cc7cef78db0f553eccae3bb2`
- **Statut :** ancienne étape de la lignée V0.8, remplacée par `stable/v0.8`.
- **Comparaison vérifiée :** `stable/v0.8` descend de ce commit et contient 261 commits supplémentaires. Le commit `93aff50` est l'ancêtre commun retourné par GitHub.
- **Consigne :** ne plus utiliser cette branche comme référence courante ; la conserver uniquement pour retrouver l'étape historique.

### Ancienne branche `V0.8`

- **Statut :** obsolète, conservée pour l'historique.
- **Consigne :** ne pas l'utiliser comme base de développement, de comparaison, de recette ou de déploiement.

## Rôle de `main` — hors trajectoire applicative

- **HEAD avant la clarification documentaire :** `f35078eed92dc0210a7a2626a74f54f50281bdfe` (7 décembre 2026). Les commits documentaires de clarification ont ensuite été ajoutés sur `main`.
- **Statut :** branche administrative et documentaire, protégée et conservée comme branche par défaut du dépôt.
- **Statut applicatif :** obsolète comme base de développement, de recette et de déploiement de KHI Flow.
- **Pourquoi :** la comparaison GitHub avec `stable/v0.8` est divergente : Au moment de cette comparaison, `main` contenait 150 commits propres, tandis que `stable/v0.8` contenait 2 968 commits absents de `main`. Leur ancêtre commun est `d63b2a9b3b8f17b0119fb3e564669286e3914d83`.
- **Consigne :** ne pas ajouter de fonctionnalités applicatives sur `main`, ne pas la choisir comme base de reprise et ne pas la déployer. La conserver pour les documents de gouvernance, l'inventaire et le nettoyage contrôlé des branches.
- **Important :** cette qualification ne signifie pas que la branche Git `main` doit être supprimée ou renommée. Elle reste protégée et nécessaire aux opérations de maintenance du dépôt.

## Autres lignées — à ne pas confondre

| Branche | État vérifié | Usage |
|---|---|---|
| `v3` | HEAD `d372f644922581728794516345a1308d4c78a84e`, 28 octobre 2026 | Lignée applicative V3 distincte ; ne remplace pas automatiquement V0.8. |
| `release/v3-freeze-2026-10-28` | branche de gel V3 du 28 octobre 2026 | Repère historique de la V3, pas la base de reprise V0.8. |
| `release/v2.2-reference-2026-10-24` | référence V2.2 historique | À consulter pour les comportements validés de cette génération, pas comme branche courante V0.8. |
| `feat/organisation-permanente-raci-bpmn` | lignée divergente | Chantier organisationnel à auditer et porter explicitement ; ne pas supposer qu'il est intégré à `stable/v0.8`. |
| `planning/admin-ux-v0.10` | lignée divergente de planification | Documents et travaux V0.10 à examiner séparément ; ne pas la traiter comme une version stable publiée. |

## Règles obligatoires

1. **Base applicative par défaut :** `stable/v0.8`, jamais `main`, `V0.8` ou `feat/process-creation-metadata`.
2. **Toujours consigner le SHA exact** de la branche source et de la branche cible avant une comparaison ou un portage.
3. **Ne pas confondre** une branche de travail, une branche stable, une branche de gouvernance, une branche de gel et une version déployée.
4. **Déploiement :** identifier le SHA réellement configuré dans Coolify. Le nom de domaine, le nom de branche et une CI verte ne prouvent pas le commit déployé.
5. **CI :** vérifier les workflows requis sur le SHA candidat avant toute fusion ou proposition de déploiement.
6. **Aucune fusion ni aucun déploiement implicite :** une analyse ou une correction documentaire ne vaut pas autorisation de fusion ou de déploiement.
7. **Pas de mélange de générations :** tout portage depuis V2, V3, V0.10 ou une branche divergente doit être explicite, justifié par les fonctionnalités et accompagné de tests.

## Contrôle préalable à toute reprise

- confirmer le dépôt et la branche cible ;
- relever le SHA exact de `stable/v0.8` ;
- vérifier les commits et PR propres à la branche de travail ;
- comparer les fonctionnalités et les tests, pas seulement le nombre de commits ;
- identifier les éventuelles fonctionnalités présentes uniquement dans d'autres lignées ;
- vérifier la CI ;
- identifier séparément le SHA réellement déployé sur Coolify.
