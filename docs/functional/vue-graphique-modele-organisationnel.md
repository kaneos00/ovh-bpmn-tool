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

## Principes à retenir

- Le poste est une position stable, indépendante de son titulaire.
- Le titulaire structurel et les contributeurs opérationnels sont deux relations distinctes.
- Un poste comporte au maximum quatre responsabilités ; chaque responsabilité comporte au maximum quatre activités.
- Les activités organisationnelles sont définies dans un référentiel unique et reliées explicitement aux éléments BPMN.
- Une activité organisationnelle peut être réutilisée dans plusieurs processus.
- Le RACI reste contextuel au processus ou au projet ; il n'est pas déduit automatiquement du poste.
- L'arbitrage fonction-type / poste / fiche de poste reste ouvert.

**Référence fonctionnelle :** [Modèle organisationnel — responsabilités et activités](modele-organisation-responsabilites-activites.md).
