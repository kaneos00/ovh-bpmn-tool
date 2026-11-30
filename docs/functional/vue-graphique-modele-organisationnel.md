# Représentation graphique du modèle organisationnel

Cette page rassemble deux schémas de référence. Ils illustrent les décisions de cadrage fonctionnel consolidées ; ils ne décrivent pas à eux seuls l'état d'implémentation de la V0.10.

## 1. Organisation permanente

Le premier schéma présente les directions et les postes, puis distingue clairement le titulaire structurel du poste des personnes qui contribuent effectivement à ses responsabilités et activités.

![Organisation permanente : directions, postes, titulaires et contributeurs](../assets/schema-organisation-permanente.svg)

[Ouvrir le schéma SVG](../assets/schema-organisation-permanente.svg)

## 2. Articulation entre organisation, processus et projets

Le second schéma représente la chaîne de référence : poste, responsabilités, activités organisationnelles, éléments BPMN et RACI. Il montre qu'une même activité de référence peut être reliée à plusieurs éléments BPMN dans différents processus.

![Articulation entre organisation, processus et projets](../assets/schema-organisation-processus-projets.svg)

[Ouvrir le schéma SVG](../assets/schema-organisation-processus-projets.svg)

 
## 3. Gouvernance et comités

Le modèle représente les comités comme des **instances de gouvernance et de coordination distinctes de la structure hiérarchique**. Deux familles sont prises en compte :

### Instances transversales permanentes

Elles interviennent à l'échelle de l'organisation et réunissent des représentants de plusieurs directions ou expertises. Exemples :

- **CODIR** : coordination générale et décisions relevant de la direction ;
- **COSTRAT** : orientations stratégiques et arbitrages majeurs ;
- **Comité projets** : portefeuille, priorités, dépendances et arbitrages transversaux ;
- **Comités métiers ou d'expertise** : avis, cohérence et coordination sur un domaine.

### Instances propres aux projets

Elles sont constituées en fonction du projet, de sa durée et de ses besoins. Exemples :

- **COPIL projet** : pilotage, décisions et arbitrages du projet ;
- **Comité technique** : architecture, choix techniques, intégration et risques ;
- **Comité de suivi** : avancement, alertes, actions et dépendances ;
- **Comité de validation / recette** : examen et validation des livrables selon le mandat défini.

### Règles de représentation

- Un comité n'est ni une direction, ni un poste, ni une équipe projet : c'est une instance avec un mandat et un périmètre.
- La participation d'une personne à un comité est indépendante de son rattachement hiérarchique ; une même personne peut siéger dans plusieurs instances.
- Il faut distinguer le responsable ou président de l'instance, les membres permanents, les participants invités et les experts sollicités ponctuellement.
- Les liens graphiques distinguent le rattachement hiérarchique, la participation, la coordination opérationnelle et l'autorité de décision ou d'arbitrage.
- Le mandat de chaque instance précise son objectif, son périmètre, ses participants, sa fréquence et les décisions ou avis qu'elle peut produire.
- Un comité projet peut rendre compte à une instance permanente (par exemple le Comité projets ou le COSTRAT) selon les règles de gouvernance retenues. Ce lien ne crée pas automatiquement une relation hiérarchique entre les participants.

Les deux schémas ci-dessus illustrent ces deux niveaux sans figer la composition réelle des instances, qui dépendra de l'organisation et de chaque projet.

## Principes à retenir

- Le poste est une position stable, indépendante de son titulaire.
- Le titulaire structurel et les contributeurs opérationnels sont deux relations distinctes.
- Un poste comporte au maximum quatre responsabilités ; chaque responsabilité comporte au maximum quatre activités.
- Les activités organisationnelles sont définies dans un référentiel unique et reliées explicitement aux éléments BPMN.
- Une activité organisationnelle peut être réutilisée dans plusieurs processus.
- Le RACI reste contextuel au processus ou au projet ; il n'est pas déduit automatiquement du poste.
- L'arbitrage fonction-type / poste / fiche de poste reste ouvert.

**Référence fonctionnelle :** [Modèle organisationnel — responsabilités et activités](modele-organisation-responsabilites-activites.md).
