# Audit d'impact — modèle organisationnel et affectations V0.10

**Dépôt :** `kaneos00/ovh-bpmn-tool`  
**Branche auditée :** `planning/admin-ux-v0.10`  
**Commit examiné :** `1a3954a10ef461797fa3845b2e35765a415d114e`  
**Nature :** audit statique ciblé des entités, migrations, services et écrans identifiés. Il ne vaut pas validation runtime, exécution de migration ou recette complète.

## 1. Synthèse

La branche comporte deux socles à conserver :
- `JobArchitecture` : fonctions, sections d'activités, compétences, postes projet et mappings BPMN/RACI ;
- `Organization` : postes permanents, affectations nominatives datées et relations hiérarchiques.

Cependant, le modèle actuel ne satisfait pas encore la cible validée de l'Évolution 2.

Trois écarts structurants sont confirmés :
1. le poste permanent ne référence qu'une seule fonction facultative ;
2. l'affectation organisationnelle ne mémorise pas les fonctions réellement exercées ;
3. le poste projet est construit autour d'une seule fonction et n'est pas, à lui seul, une affectation nominative.

La V0.10 nécessite donc des évolutions ciblées du modèle, du backend, des API et des écrans. Il ne s'agit pas de remplacer les modules existants.

## 2. Éléments existants identifiés

| Besoin | Éléments identifiés | État observé |
|---|---|---|
| Référentiel de fonctions | `JobFunction` | Présent |
| Contenu descriptif | Sections d'activités et sections personnalisées | Présent, sémantique et cardinalités à confirmer |
| Compétences | `Competency`, `CompetencyBlock` | Présent, modèle distinct des fonctions |
| Association fonction/bloc de compétences | `JobFunctionCompetencyBlock` | Présent |
| Poste permanent | `OrganizationPosition` | Présent |
| Affectation organisationnelle | `OrganizationAssignment` | Présent, dates et intérim |
| Hiérarchie permanente | `OrganizationPositionRelation` | Présent |
| Poste projet | `ProjectJobPosition` | Présent |
| Rattachement poste projet/poste permanent | `organizationPositionId` | Présent |
| Blocs de compétences du poste projet | `PositionCompetencyBlock` | Présent |
| Mapping poste projet/acteur RACI | `PositionRaciActorMapping` | Présent |
| Mapping poste projet/tâche BPMN | `PositionActivityMapping` | Présent |
| Affectation nominative projet | Non identifiée dans les fichiers de cette branche inspectés | À vérifier avec la branche dédiée |

## 3. Constats techniques détaillés

### 3.1 `OrganizationPosition` : une seule fonction

Le service `OrganizationService.createPosition()` accepte un `functionId` facultatif, vérifie la fonction active et l'enregistre directement sur le poste. `updatePosition()` permet de remplacer cette référence unique. `getPosition()` récupère une seule `jobFunction`.

La migration `20261118_v3_permanent_organization.sql` ajoute également une colonne `functionId` sur `organization_positions`.

**Conclusion :** le modèle actuel ne permet pas à un poste permanent de regrouper plusieurs fonctions. Il faut une table de liaison poste/fonctions.

### 3.2 `OrganizationAssignment` : pas de sélection de fonctions

Le service `createAssignment()` enregistre actuellement :
- `positionId` ;
- `userId` ;
- `startDate` et `endDate` ;
- `isActing` ;
- `note`.

Il vérifie déjà qu'il n'existe pas une autre affectation au même poste dont la période se chevauche. `updateAssignment()` permet notamment de clôturer l'affectation.

Aucune relation affectation/fonctions exercées n'a été identifiée dans l'entité et le service consultés.

**Conclusion :** conserver l'objet et son historique, mais ajouter la sélection des fonctions par affectation. À la création, le service devra sélectionner toutes les fonctions du poste par défaut ; l'utilisateur pourra en décocher.

La contrainte existante porte sur le titulaire d'un poste. Elle ne garantit pas l'unicité du responsable d'une fonction entre plusieurs postes ou affectations.

### 3.3 `ProjectJobPosition` : une fonction obligatoire

La migration `20261110_v3_job_architecture.sql` crée `project_job_positions` avec `functionId` obligatoire. Le service crée un poste projet à partir d'une fonction et reprend les blocs de compétences associés.

Le poste projet peut être rattaché à un `OrganizationPosition`, mais cette référence ne transforme pas le poste projet en affectation nominative.

**Conclusion :** faire évoluer le poste projet pour qu'il puisse représenter un poste composé de plusieurs fonctions. Séparer explicitement sa définition de l'affectation d'une personne à ce poste.

### 3.4 Affectation projet nominative

L'affectation organisationnelle existante ne couvre pas l'affectation d'un membre à un poste dans un projet.

Une branche distincte `feat/project-member-job-position-assignment` a été identifiée dans les échanges précédents, mais son contenu n'a pas été audité dans cette passe.

**Conclusion :** ne pas recréer immédiatement une entité d'affectation projet. Auditer d'abord cette branche, puis décider de la réutilisation, de l'intégration ou de l'évolution de son modèle.

### 3.5 BPMN et RACI

Les mappings existants sont à conserver :
- `position_raci_actor_mappings` relie un poste projet à un acteur RACI ;
- `position_activity_mappings` relie un poste projet, une ressource/processus, une tâche BPMN et un bloc applicable.

Ils ne remplacent pas l'affectation nominative ni la sélection des fonctions exercées. Un acteur RACI décrit un rôle opérationnel et ne doit pas être interprété comme une personne ni comme le responsable organisationnel d'une fonction.

## 4. Architecture cible recommandée

### 4.1 Poste permanent ↔ fonctions

Créer une association plusieurs-à-plusieurs, par exemple `organization_position_functions` :
- `positionId` ;
- `functionId` ;
- `sortOrder` ;
- métadonnées.

L'ancien `OrganizationPosition.functionId` est repris dans cette table pour préserver les données existantes. La colonne ne peut être retirée qu'après migration et inventaire des consommateurs.

### 4.2 Affectation organisationnelle ↔ fonctions exercées

Créer une association, par exemple `organization_assignment_functions` :
- `assignmentId` ;
- `functionId` ;
- métadonnées.

La base et le service doivent garantir que la fonction appartient au poste de l'affectation. Toutes les fonctions du poste sont sélectionnées par défaut à la création. La sélection peut ensuite être partielle et reste indépendante pour chaque affectation.

### 4.3 Poste projet et affectation nominative

Séparer trois concepts :
1. définition du poste projet ;
2. affectation d'un membre à ce poste, avec période et pourcentage ;
3. fonctions effectivement exercées dans cette affectation.

Un poste projet rattaché à un poste permanent peut reprendre ses fonctions. Un poste spécifique au projet peut avoir sa propre composition fonctionnelle. Dans tous les cas, la sélection des fonctions exercées est portée par l'affectation nominative.

### 4.4 Responsabilité unique et règles temporelles

Le backend doit contrôler de façon transactionnelle :
- unicité du responsable d'une fonction par périmètre et période ;
- chevauchements de responsabilité ;
- cumul des pourcentages projet par personne et période ;
- sélection limitée aux fonctions du poste ;
- cohérence lors de la modification de la composition d'un poste.

Le cumul projet cible est inférieur ou égal à 100 % sur chaque période qui se chevauche.

### 4.5 Historique

La sélection des fonctions ne doit pas être recalculée silencieusement à partir de la fiche de poste courante. Il faut préserver la sélection enregistrée à la date de l'affectation et instruire une stratégie de versionnement ou de photographie du contenu du poste pour conserver le sens historique des affectations.

## 5. Impacts par couche

| Couche | Impact |
|---|---|
| Modèle SQL/TypeORM | Élevé : relations poste/fonctions et affectation/fonctions, évolution poste projet et affectation nominative projet |
| Migrations | Élevé : reprise des anciens `functionId`, contraintes et compatibilité |
| Services Organization | Élevé : composition du poste, sélection par défaut, mises à jour et contrôles temporels |
| Services JobArchitecture | Élevé : poste projet multi-fonctions et maintien des mappings |
| DTO/contrôleurs/API | Élevé : contrats de composition, sélection, période et pourcentage |
| Frontend fiches de poste | Élevé : composer un poste avec plusieurs fonctions |
| Frontend affectations globales | Élevé : sélectionner les fonctions exercées |
| Frontend affectations projet | Élevé : poste, membre, fonctions, dates et pourcentage |
| Fiche individuelle | Moyen/élevé : projection consolidée |
| Diagnostics | Élevé : couverture, unicité, chevauchements et cumul |
| BPMN/RACI | Moyen : préserver les liens et clarifier la séparation des responsabilités |

## 6. Stratégie de migration

1. Inventorier tous les usages de `OrganizationPosition.functionId` et `ProjectJobPosition.functionId` dans le backend, frontend, DTO, seeds, tests et SQL.
2. Créer les associations poste permanent/fonctions et reprendre les anciennes références.
3. Créer les associations poste projet/fonctions et reprendre les références actuelles.
4. Ajouter les sélections de fonctions dans les affectations organisationnelles existantes.
5. Intégrer ou créer l'affectation nominative projet après audit de la branche dédiée.
6. Initialiser les affectations existantes à partir des fonctions actuellement rattachées au poste, lorsque cela est possible.
7. Préserver périodes, intérims, hiérarchie, membres, compétences, RACI et mappings BPMN.
8. Garder les anciennes colonnes pendant une période de compatibilité ; ne les retirer qu'après validation des consommateurs et des données.

Aucune migration n'a été exécutée dans le cadre de cet audit.

## 7. Ordre d'implémentation recommandé

1. Audit de `feat/project-member-job-position-assignment` et inventaire exhaustif des consommateurs de `functionId`.
2. Validation du schéma cible et de la stratégie d'historisation.
3. Poste permanent multi-fonctions.
4. Affectation organisationnelle avec sélection de fonctions par défaut.
5. Poste projet multi-fonctions et affectation nominative projet.
6. Contrôles d'unicité, de périodes et de pourcentages.
7. Fiche individuelle et diagnostics.
8. Rapprochement fonctions/activités BPMN et postes/lanes dans une étape dédiée.

## 8. Limites de cet audit

Cet audit est statique et ciblé. Il ne confirme pas :
- l'état de la branche dédiée aux affectations projet ;
- l'exhaustivité de tous les usages de `functionId` dans le dépôt ;
- le fonctionnement des parcours en environnement ;
- la réussite des migrations sur une base représentative ;
- les résultats des tests ou de la CI.

Avant implémentation, compléter l'inventaire, exécuter les tests et valider la migration sur une base de test représentative.

**Aucun code applicatif, aucune migration SQL et aucun déploiement ne sont modifiés par ce document.**
