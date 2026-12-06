# V0.10 — Administration, fiches de poste et responsabilités organisationnelles

**Branche de référence :** `planning/admin-ux-v0.10`  
**Dépôt :** `kaneos00/ovh-bpmn-tool`  
**Statut :** spécification de préparation et cible d'implémentation, intégrant l'Évolution 2.  
**Socle :** V0.8 stabilisée. Aucun déploiement n'est autorisé sans validation explicite.

## 1. Objectif V0.10

La V0.10 doit fournir une administration cohérente de l'organisation générale et de l'organisation des projets, en réutilisant les modules existants `Organization` et `JobArchitecture`.

La cible métier est décrite dans [la fiche fonctionnelle de l'Évolution 2](../functional/modele-organisation-responsabilites-activites.md).

La V0.10 ne peut plus être considérée comme une simple refonte UX sans impact backend : l'analyse du code confirme des écarts structurels par rapport au besoin validé. Les évolutions de modèle, d'API et de migration ci-dessous font donc partie du périmètre de préparation V0.10. Elles restent à concevoir et à valider avant toute implémentation.

## 2. Principes métier à respecter

1. Un poste regroupe plusieurs fonctions.
2. Une personne est affectée à un poste, jamais directement à une fonction.
3. Chaque affectation précise les fonctions du poste effectivement exercées.
4. Toutes les fonctions du poste sont sélectionnées par défaut à la création ; l'utilisateur peut en décocher.
5. La sélection est indépendante pour chaque affectation, notamment entre l'organisation générale et les différents projets.
6. Une fonction a un responsable unique pour un périmètre et une période donnés.
7. Le RACI décrit les contributions opérationnelles et ne remplace pas l'affectation de responsabilité.
8. Les affectations projet ont une période et un pourcentage ; le cumul projet d'une personne est plafonné à 100 % sur toute période qui se chevauche.
9. Les données historiques ne sont pas modifiées silencieusement.
10. Les diagnostics identifient les incohérences sans les corriger automatiquement.

## 3. Architecture fonctionnelle UX cible

### 3.1 Administration générale

- **Utilisateurs et accès** : comptes, statut, accès globaux et accès projets.
- **Organisation** : organigramme, postes permanents, titulaires, périodes et intérims.
- **Fiches de poste** : poste et fonctions qui le composent, activités et compétences de référence.
- **Affectations** : affectations organisationnelles, fonctions exercées et historique.
- **Portefeuille de projets** : projets, membres, accès et organisation projet.

### 3.2 Administration d'un projet

- Vue d'ensemble.
- Membres et accès.
- Organisation du projet : postes/rôles projet, rattachement éventuel à un poste permanent, affectations nominatives, périodes et pourcentages.
- Fonctions exercées dans chaque affectation.
- Acteurs et RACI.
- Processus, activités et correspondances organisationnelles.

Un rôle/poste projet est distinct d'un rôle d'accès applicatif. Il peut être rattaché à un poste permanent de référence ou être spécifique au projet. Il doit pouvoir représenter plusieurs fonctions lorsque le poste de référence en comporte plusieurs.

## 4. Parcours UX prioritaires

### Parcours A — Administrer l'organisation permanente

1. Ouvrir Administration > Organisation.
2. Consulter l'organigramme et la liste des postes.
3. Sélectionner un poste et consulter son détail.
4. Consulter la fiche de poste et les fonctions qui la composent.
5. Consulter le titulaire, les dates et l'historique.
6. Créer/modifier le poste ou gérer une affectation depuis ce contexte.

### Parcours B — Administrer une fiche de poste

1. Rechercher un poste ou une fiche.
2. Ouvrir la fiche de référence du poste.
3. Ajouter, retirer ou ordonner les fonctions qui composent le poste.
4. Consulter les missions, activités descriptives et compétences des fonctions.
5. Prévisualiser la fiche et afficher les alertes de complétude.
6. Voir les affectations concernées lorsqu'une composition de poste évolue.

La fiche de poste décrit le référentiel théorique ; elle ne porte ni les titulaires ni les sélections propres aux affectations.

### Parcours C — Affecter une personne dans l'organisation générale

1. Sélectionner le poste.
2. Choisir la personne et la période.
3. Afficher toutes les fonctions du poste sélectionnées par défaut.
4. Décocher les fonctions non exercées dans cette affectation.
5. Enregistrer et conserver l'historique.
6. Afficher les éventuelles alertes de couverture ou de responsabilité unique.

### Parcours D — Organiser un projet et affecter ses membres

1. Sélectionner un projet ; son contexte reste visible.
2. Consulter ou créer le poste/rôle projet.
3. Le rattacher éventuellement à un poste permanent.
4. Définir les fonctions du poste projet si celui-ci est spécifique, ou reprendre celles du poste de référence.
5. Affecter un membre du projet au poste.
6. Sélectionner toutes les fonctions par défaut, puis décocher celles non exercées.
7. Définir les dates et le pourcentage de mobilisation.
8. Vérifier le cumul des affectations projet de la personne.
9. Consulter les diagnostics et les liens BPMN/RACI sans confondre ces objets.

### Parcours E — Consulter la fiche individuelle

Présenter dans une vue consolidée :
- postes et affectations organisationnels ;
- fonctions exercées dans chaque affectation ;
- projets et postes projet ;
- fonctions exercées par projet ;
- périodes, pourcentages et historique ;
- alertes utiles.

Cette vue est une projection des données de référence, pas une nouvelle source de vérité.

## 5. Audit UX initial et écrans existants

Les écrans de la branche sont une base à faire évoluer, pas à remplacer systématiquement.

| Écran / composant | Base existante | Évolution attendue |
|---|---|---|
| `OrganizationAdminLayout` | Navigation administration | Clarifier les domaines organisation, fiches de poste, affectations et projets |
| `OrganizationStructure` | Organigramme interactif | Afficher composition des postes, titulaires et alertes |
| `OrganizationPositions` | Grille postes, titulaires et dates | Accéder à la fiche de poste et aux fonctions rattachées |
| `JobFunctions` | Éditeur de fonctions, activités et compétences | Conserver le référentiel de fonction ; permettre de composer une fiche de poste multi-fonctions |
| `ProjectJobPositions` | Postes projet, compétences, RACI, activités et diagnostics | Distinguer poste projet, affectation nominative et sélection des fonctions |
| Fiche individuelle | À confirmer / compléter | Vue consolidée des affectations globales et projet |

## 6. Impacts backend et modèle de données requis

### 6.1 Poste permanent → fonctions

Dans l'état examiné, `OrganizationPosition.functionId` est une référence unique et facultative. Elle ne permet pas de composer un poste avec plusieurs fonctions.

Prévoir une relation plusieurs-à-plusieurs, par exemple `organization_position_functions`, avec :
- `positionId` ;
- `functionId` ;
- ordre d'affichage ;
- métadonnées.

La contrainte d'unicité du couple poste/fonction et les clés étrangères doivent être assurées en base.

L'ancien `functionId` doit être migré dans cette relation avant toute suppression éventuelle. La suppression de la colonne historique n'interviendra qu'après migration, vérification des consommateurs et période de compatibilité.

### 6.2 Affectation organisationnelle → fonctions exercées

`OrganizationAssignment` gère déjà la personne, le poste, les dates, l'intérim et l'historique, mais ne mémorise pas les fonctions exercées.

Prévoir une table de liaison, par exemple `organization_assignment_functions`, entre l'affectation et les fonctions sélectionnées.

Règles :
- toutes les fonctions rattachées au poste sont insérées par défaut à la création ;
- les fonctions décochées ne sont pas enregistrées comme exercées ;
- chaque affectation possède sa sélection propre ;
- une fonction sélectionnée doit obligatoirement appartenir au poste ;
- les modifications de composition du poste ne mettent pas à jour silencieusement les affectations existantes.

### 6.3 Poste projet et affectation nominative projet

Dans l'état examiné, `ProjectJobPosition` porte un `functionId` obligatoire et un rattachement facultatif à `OrganizationPosition`. Le modèle crée actuellement un poste projet à partir d'une fonction.

Cette structure ne correspond pas à un poste projet pouvant regrouper plusieurs fonctions et être ensuite attribué à une personne.

La cible doit séparer :
- le poste/rôle projet (définition du poste dans le projet, avec rattachement éventuel à un poste permanent et composition fonctionnelle) ;
- l'affectation nominative projet (personne, poste projet, projet, période, pourcentage) ;
- les fonctions exercées dans cette affectation.

Prévoir une entité d'affectation projet dédiée si aucune entité équivalente n'existe dans la branche intégrée. Une branche distincte `feat/project-member-job-position-assignment` a été identifiée antérieurement ; elle doit être auditée avant de recréer une capacité déjà développée.

Le poste projet rattaché à un poste permanent doit pouvoir reprendre la composition fonctionnelle de ce poste. Un poste projet spécifique peut définir sa propre composition. Dans les deux cas, la sélection des fonctions exercées est enregistrée dans l'affectation nominative, pas dans la définition du poste.

### 6.4 Responsabilité unique et contrôles temporels

Le backend doit vérifier, de façon transactionnelle :
- une seule personne responsable d'une fonction par périmètre et période ;
- absence de chevauchement de responsabilités contradictoires ;
- cumul des pourcentages projet inférieur ou égal à 100 % par personne sur chaque période ;
- cohérence entre fonctions sélectionnées et composition du poste ;
- conservation de l'historique.

Les contrôles ne doivent pas être uniquement front-end.

### 6.5 Diagnostics

Prévoir des diagnostics globaux et par projet :
- fonctions sans poste ;
- fonctions de poste sans titulaire responsable ;
- responsabilité en doublon ;
- périodes sans responsable ;
- taux de couverture des fonctions par affectation ;
- postes avec sélection de fonctions anormalement faible ;
- dépassement de charge projet ;
- écarts entre référentiel organisationnel et BPMN/RACI dans une étape ultérieure.

Les seuils d'alerte de couverture restent à valider. Les diagnostics ne corrigent pas les données.

## 7. Réutilisation des composants existants

À conserver et faire évoluer :
- module `Organization` ;
- module `JobArchitecture` ;
- `JobFunction` et son contenu descriptif ;
- `OrganizationPosition`, `OrganizationAssignment`, `OrganizationPositionRelation` ;
- `ProjectJobPosition` et le lien `organizationPositionId` ;
- référentiels de compétences et mappings BPMN/RACI existants, après vérification de leur sémantique.

Ne pas créer un référentiel parallèle des fonctions, personnes ou projets. Les vues transverses consomment les données des modules propriétaires.

## 8. Migrations et compatibilité

La stratégie de migration doit être additive et préserver les données :

1. Créer les associations poste permanent/fonctions.
2. Reprendre les valeurs historiques de `OrganizationPosition.functionId`.
3. Créer les associations poste projet/fonctions et reprendre les `ProjectJobPosition.functionId`.
4. Ajouter les associations affectation/fonctions et initialiser les affectations existantes avec les fonctions actuellement connues.
5. Créer ou intégrer l'affectation nominative projet et ses fonctions sélectionnées.
6. Conserver les périodes, intérims, relations hiérarchiques, membres, RACI et mappings BPMN.
7. Ne supprimer les anciennes colonnes qu'après validation des données, des services et des écrans.

Avant toute migration, inventorier les consommateurs SQL/TypeORM, les DTO, les endpoints, les seeds, les tests et les écrans. Exécuter les migrations sur une base représentative et vérifier les données reprises.

La stratégie de photographie/versionnement du contenu de poste pour préserver le sens historique des affectations doit être tranchée avant l'implémentation.

## 9. Séquencement de réalisation V0.10

### Lot 0 — Audit et conception
- audit de la branche d'affectation projet existante ;
- inventaire des références à `functionId` et des consommateurs ;
- validation du schéma cible et des règles temporelles ;
- plan de migration et de compatibilité.

### Lot 1 — Fiches de poste multi-fonctions
- association poste permanent/fonctions ;
- composition et ordre des fonctions dans la fiche ;
- migration des liens existants ;
- tests de non-régression.

### Lot 2 — Affectations organisationnelles
- sélection des fonctions dans `OrganizationAssignment` ;
- sélection complète par défaut ;
- possibilité de décocher ;
- contrôles de responsabilité unique ;
- conservation de l'historique.

### Lot 3 — Affectations projet
- poste projet multi-fonctions et rattachement au poste permanent ;
- affectation nominative d'un membre ;
- sélection indépendante des fonctions ;
- périodes et pourcentages ;
- contrôle de cumul à 100 %.

### Lot 4 — Fiche individuelle et diagnostics
- vue consolidée ;
- couverture et unicité ;
- chevauchements et périodes sans responsable ;
- diagnostics globaux et par projet.

### Lot 5 — Rapprochement BPMN/RACI
- fonctions ↔ activités/tâches BPMN ;
- postes ↔ lanes ;
- cohérence des responsabilités et acteurs RACI ;
- validations humaines des correspondances.

## 10. Critères d'acceptation V0.10

- Un poste permanent peut regrouper plusieurs fonctions.
- Un poste projet peut reprendre plusieurs fonctions d'un poste permanent ou porter une composition spécifique.
- Une affectation porte sur un poste et une personne, pas sur une fonction seule.
- Toutes les fonctions du poste sont sélectionnées par défaut à la création de l'affectation.
- L'utilisateur peut décocher les fonctions non exercées.
- Les sélections sont indépendantes entre affectations organisationnelles et projets.
- Une fonction ne possède qu'un responsable par périmètre et période.
- Les affectations projet ont des dates et un pourcentage.
- Le cumul projet d'une personne ne dépasse pas 100 % sur une même période.
- Les modifications de fiche de poste ne modifient pas silencieusement les affectations historiques.
- Les diagnostics sont compréhensibles, non destructifs et disponibles globalement et par projet.
- Les responsabilités RACI restent distinctes des responsabilités de fonction.
- Les fonctionnalités existantes et les données BPMN/RACI ne régressent pas.

## 11. Contraintes UX et techniques

- Navigation distincte entre administration générale et administration projet.
- Le contexte global/projet est visible.
- Parcours liste → détail → modification → confirmation.
- Contrôle des permissions côté backend.
- Réutilisation du DataGrid commun validé ; pas de grille métier parallèle.
- Identifiants de mappings BPMN/RACI stables.
- Pas de déploiement sans validation explicite.
- Toute migration ou modification backend doit être liée aux besoins validés de l'Évolution 2 ; le principe antérieur « pas de refonte backend par défaut » ne doit pas empêcher les changements structurels nécessaires ici.

## 12. Hors périmètre explicite

- Paie et gestion RH complète.
- Déduction automatique des responsabilités depuis le RACI.
- Création ou modification automatique des processus BPMN à partir des fiches de poste.
- Correction automatique des incohérences détectées.
- Déploiement sans accord explicite.

## 13. Prochaine action

Réaliser le Lot 0 : auditer `feat/project-member-job-position-assignment`, inventorier les consommateurs de `functionId`, puis proposer le schéma cible et le plan de migration détaillé. Ne modifier aucun code ni schéma avant validation de ce plan.
