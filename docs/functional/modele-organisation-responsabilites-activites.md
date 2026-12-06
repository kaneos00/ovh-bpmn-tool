# Évolution 2 — Fiches de poste, affectations et responsabilités

**Dépôt :** `kaneos00/ovh-bpmn-tool`  
**Branche de cadrage :** `planning/admin-ux-v0.10`  
**Statut :** spécification fonctionnelle consolidée — cible à intégrer dans la V0.10  
**Périmètre :** organisation générale, postes, fonctions, affectations projet, responsabilités et articulation ultérieure avec BPMN/RACI.

## 1. Objet de l'évolution

L'évolution 2 doit fournir un référentiel organisationnel cohérent reliant les postes, les fonctions qui les composent, les personnes qui occupent ces postes et les responsabilités exercées dans chaque périmètre.

Elle doit permettre de répondre à quatre questions :

1. Quels postes sont nécessaires au fonctionnement de l'organisation ?
2. Quelles fonctions composent chaque poste ?
3. Qui est affecté à chaque poste, dans l'organisation générale ou dans un projet ?
4. Parmi les fonctions du poste, lesquelles sont effectivement exercées dans chaque affectation ?

Le principe structurant est impératif :

**On affecte une personne à un poste. On ne crée pas une affectation autonome personne-fonction. Dans chaque affectation, on confirme les fonctions du poste que la personne exerce réellement.**

La fiche de poste décrit le contenu théorique du poste. L'affectation décrit son occupation réelle dans un contexte et une période déterminés.

## 2. Vocabulaire et objets métier

### 2.1 Fonction

Une fonction décrit un domaine cohérent de responsabilités et d'activités nécessaires au fonctionnement de l'organisation.

Elle possède notamment :
- un code, un intitulé et une description ;
- une finalité ou mission ;
- des activités descriptives ;
- les compétences associées.

La fonction est indépendante d'une personne et d'un projet. Elle peut être réutilisée dans plusieurs postes lorsque cela correspond au modèle métier.

### 2.2 Poste et fiche de poste

Un poste est un ensemble cohérent d'une ou plusieurs fonctions. La fiche de poste constitue son référentiel descriptif.

Exemple : le poste « Chef de projet » peut regrouper les fonctions :
- Pilotage de projet ;
- Coordination des intervenants ;
- Suivi des coûts et des délais ;
- Avant-vente.

Le poste ne se réduit donc pas à une fonction unique. Toutes les fonctions nécessaires au bon fonctionnement de l'organisation doivent être recensées et rattachées à un poste.

Les limites de cardinalité décidées pour les fiches (notamment les plafonds de fonctions, activités et compétences) doivent être explicitées et contrôlées dans le modèle et les validations. Elles ne doivent pas être déduites de simples limites d'affichage.

### 2.3 Affectation

Une affectation relie :
- une personne ;
- un poste ;
- un périmètre (organisation générale ou projet) ;
- une période de validité ;
- éventuellement un pourcentage de mobilisation pour une affectation projet ;
- la sélection des fonctions du poste exercées dans ce contexte.

La sélection des fonctions est une propriété de l'affectation, et non du poste ni de la personne globalement.

**Règle par défaut : toutes les fonctions du poste sont sélectionnées lors de la création d'une affectation.** L'utilisateur peut ensuite décocher celles qui ne sont pas exercées dans ce périmètre.

Chaque affectation conserve sa propre sélection. Une modification de la sélection dans le projet A ne modifie pas celle du projet B ni celle de l'organisation générale.

### 2.4 Périmètre

Les responsabilités sont appréciées dans un périmètre explicite :
- organisation générale ;
- projet identifié.

L'unicité de responsabilité est évaluée séparément dans chaque périmètre et sur chaque période. Une fonction peut donc avoir un responsable dans l'organisation générale et des responsables différents dans les projets A et B.

## 3. Affectation dans l'organisation générale

Une affectation organisationnelle associe une personne à un poste permanent pour une période.

Données attendues :
- personne ;
- poste ;
- date de début ;
- date de fin facultative ;
- fonctions exercées, sélectionnées parmi celles du poste ;
- indicateur éventuel d'intérim et note.

Une date de fin vide signifie que l'affectation reste ouverte jusqu'à sa clôture ou sa modification.

La personne porte la responsabilité des fonctions sélectionnées dans le périmètre de l'organisation générale.

La gestion actuelle des dates, de l'intérim et de l'historique dans `OrganizationAssignment` doit être réutilisée et étendue, pas remplacée.

## 4. Affectation dans un projet

Une affectation projet associe une personne à un poste dans un projet donné.

Données attendues :
- personne, membre autorisé du projet ;
- projet ;
- poste projet, rattaché si possible à un poste permanent de référence ;
- date de début ;
- date de fin facultative ;
- pourcentage de mobilisation ;
- fonctions exercées parmi les fonctions du poste de référence ou du poste projet.

Un même collaborateur peut être affecté au même poste sur plusieurs projets et ne pas y exercer exactement les mêmes fonctions.

### Exemple

La fiche de poste « Chef de projet » contient quatre fonctions.

**Projet A — affectation comme chef de projet**
- Pilotage de projet : sélectionné ;
- Coordination : sélectionnée ;
- Suivi des coûts et des délais : sélectionné ;
- Avant-vente : non sélectionnée.

**Projet B — affectation comme chef de projet**
- Pilotage de projet : sélectionné ;
- Coordination : sélectionnée ;
- Suivi des coûts et des délais : sélectionné ;
- Avant-vente : sélectionnée.

La fiche de poste reste identique. Les deux affectations conservent des sélections indépendantes.

Le cumul des pourcentages des affectations projet d'une personne ne doit pas dépasser 100 % sur une même période, en tenant compte des chevauchements. Les affectations organisationnelles et projet sont deux dimensions distinctes : le poste organisationnel ne doit pas être additionné mécaniquement aux quotités projet.

## 5. Responsabilité unique par fonction, périmètre et période

Une fonction sélectionnée dans une affectation signifie que la personne en porte la responsabilité dans le périmètre concerné.

**Pour une fonction donnée, il ne peut y avoir qu'un seul responsable à la fois dans un même périmètre.**

Cette règle est vérifiée séparément :
- dans l'organisation générale ;
- dans chaque projet.

Elle n'interdit pas que des responsables différents soient désignés dans des projets différents, ni qu'un responsable de projet soit différent du responsable organisationnel.

Le système doit détecter les doubles responsabilités et les périodes qui se chevauchent. Il doit également signaler les périodes pendant lesquelles une fonction nécessaire n'a aucun responsable.

Les contrôles doivent être réalisés côté serveur et de façon transactionnelle pour éviter que deux affectations concurrentes créent une responsabilité contradictoire.

## 6. Affectation et RACI : deux notions distinctes

L'affectation décrit **qui est responsable d'une fonction** dans un périmètre.

Le RACI décrit les contributions opérationnelles aux activités ou tâches :
- réalisation ;
- validation ;
- consultation ;
- information ;
- assistance ou contribution.

Une personne peut réaliser une activité sans être responsable de la fonction qui la contient. Plusieurs personnes peuvent contribuer à une activité sans devenir responsables de la fonction.

Le RACI ne doit donc pas être utilisé pour déduire automatiquement le responsable organisationnel. Inversement, l'affectation à un poste ne doit pas générer automatiquement des responsabilités RACI sur toutes les tâches BPMN.

Les couloirs BPMN représentent des postes ou rôles, pas les noms des personnes. Les personnes affectées peuvent être consultées dans une vue complémentaire.

## 7. Fiche individuelle d'affectation

Chaque personne doit disposer d'une vue consolidée présentant :
- les postes occupés dans l'organisation générale ;
- les périodes et éventuels intérims ;
- les fonctions retenues dans chaque affectation organisationnelle ;
- les projets sur lesquels elle intervient ;
- les postes occupés dans chaque projet ;
- les fonctions exercées dans chaque affectation projet ;
- les dates et pourcentages de mobilisation ;
- les affectations en cours et terminées.

Cette vue est une projection des objets de référence. Elle ne constitue pas une source de données parallèle.

## 8. Diagnostics de cohérence organisationnelle

Les diagnostics doivent être disponibles au niveau global et par projet. Ils signalent les situations à examiner, sans corriger automatiquement les données ni bloquer systématiquement une affectation.

### 8.1 Couverture

Détecter :
- les fonctions nécessaires non rattachées à un poste ;
- les fonctions d'un poste qui ne sont sélectionnées dans aucune affectation active ;
- les fonctions sans responsable dans un périmètre et une période ;
- les postes sans affectation ou insuffisamment couverts.

### 8.2 Unicité et périodes

Détecter :
- plusieurs personnes responsables de la même fonction dans le même périmètre et sur une période qui se chevauche ;
- les trous de couverture lors des changements de responsable ;
- les incohérences entre dates d'affectation et dates de responsabilité.

### 8.3 Taux de couverture des postes

Pour chaque affectation, calculer :

`Taux de couverture = nombre de fonctions sélectionnées / nombre de fonctions rattachées au poste`

Une couverture faible doit produire une alerte informative. Une proportion importante de personnes qui n'exercent qu'une seule fonction d'un poste peut révéler :
- une fiche de poste trop large ;
- un regroupement incohérent de fonctions ;
- une organisation mal structurée ;
- des postes à redéfinir.

Le seuil d'alerte doit être paramétrable ou défini lors de la conception des diagnostics. Il ne doit pas être transformé en règle bloquante sans décision métier.

### 8.4 Cumul des affectations projet

Calculer le cumul des pourcentages d'une personne en tenant compte des périodes qui se chevauchent. Signaler ou empêcher un cumul supérieur à 100 % selon la règle métier validée ; la règle cible est de refuser une nouvelle affectation qui ferait dépasser 100 %.

## 9. Évolution des fiches de poste et historique

Une modification du contenu d'un poste ne doit pas modifier silencieusement les fonctions sélectionnées dans les affectations existantes.

Lorsqu'une fonction est ajoutée, retirée ou désactivée :
- identifier les affectations concernées ;
- signaler les sélections à réexaminer ;
- préserver les données historiques ;
- demander une action explicite pour actualiser les affectations en cours.

Les affectations terminées doivent rester consultables avec la composition du poste et la sélection de fonctions applicables à l'époque. La stratégie de versionnement ou de photographie historique du contenu de poste doit être précisée avant implémentation.

## 10. Rapprochement ultérieur avec BPMN

Dans une étape ultérieure, les activités descriptives des fonctions seront rapprochées des activités/tâches BPMN et les postes des lanes.

Le rapprochement doit permettre d'identifier :
- les activités organisationnelles sans correspondance dans les processus ;
- les tâches BPMN sans correspondance dans le référentiel ;
- les écarts entre responsabilités définies et travail décrit ;
- les incohérences entre postes, lanes et acteurs RACI.

Les correspondances proposées sont confirmées par un utilisateur habilité. Elles ne modifient pas automatiquement les fiches de poste ou les affectations.

Cette étape ne doit pas être une dépendance pour créer ou gérer une affectation.

## 11. Principes de conception non négociables

1. La structure organisationnelle est définie par les postes et les fonctions, pas par les personnes.
2. Un poste regroupe une ou plusieurs fonctions.
3. Une personne est affectée à un poste, jamais directement à une fonction.
4. Toutes les fonctions du poste sont sélectionnées par défaut dans une nouvelle affectation.
5. Les fonctions non exercées peuvent être décochées dans cette affectation.
6. La sélection est propre à chaque affectation et à son périmètre/période.
7. Une fonction a un seul responsable par périmètre et période.
8. Le RACI décrit les contributions opérationnelles, sans se substituer à la responsabilité de fonction.
9. Les affectations et responsabilités conservent leur historique.
10. Les diagnostics signalent les incohérences sans correction automatique.
11. Les liens BPMN/RACI sont conservés et complétés sans dupliquer les référentiels.

## 12. Découpage fonctionnel

### Étape 1 — Fondations
- Poste regroupant plusieurs fonctions.
- Affectations organisationnelles avec sélection des fonctions.
- Affectations projet nominatives avec sélection indépendante des fonctions.
- Dates, historique et pourcentages projet.
- Fiche individuelle consolidée.

### Étape 2 — Diagnostics
- Couverture des fonctions.
- Unicité des responsables.
- Chevauchements et périodes sans responsable.
- Taux de couverture des postes.
- Cumul des quotités projet.
- Diagnostics globaux et par projet.

### Étape 3 — BPMN/RACI
- Correspondances fonctions / activités BPMN.
- Correspondances postes / lanes.
- Contrôles de cohérence entre organisation et processus.
- Lecture complémentaire des responsabilités opérationnelles RACI.

## 13. Critères d'acceptation fonctionnels

- Un poste peut regrouper plusieurs fonctions.
- Une affectation référence un poste et une personne ; elle ne référence pas directement une fonction comme objet d'affectation.
- Toutes les fonctions du poste sont cochées par défaut à la création d'une affectation.
- L'utilisateur peut décocher les fonctions non exercées.
- Deux affectations de la même personne peuvent avoir des sélections différentes.
- Une fonction ne peut pas avoir deux responsables simultanés dans le même périmètre.
- Une fonction peut avoir des responsables différents dans l'organisation générale et dans des projets distincts.
- Les affectations projet comportent une période et un pourcentage.
- Le cumul projet d'une personne ne dépasse pas 100 % sur une même période.
- Les modifications de fiches de poste ne changent pas silencieusement les affectations existantes.
- Les diagnostics sont consultables globalement et par projet.
- Les contributions RACI restent distinctes de la responsabilité portée par l'affectation.
