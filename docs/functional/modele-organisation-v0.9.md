# Modèle organisationnel cible — V0.9

**Statut :** décisions métier consolidées pour la conception V0.9. Le schéma technique détaillé reste à valider avant migration.
**Socle de reprise :** `stable/v0.8`, avec portage sélectif des fonctionnalités de `planning/admin-ux-v0.10` sur `feat/organisation-v0.9`.

## 1. Principe directeur

Il n'existe pas d'objet autonome « poste permanent » servant de support au titulaire. La situation organisationnelle réelle est portée par les **affectations historisées** : une affectation datée représente le poste effectivement occupé par une personne dans un contexte donné.

La fiche de poste reste un référentiel théorique qui décrit un regroupement cohérent de fonctions. Elle ne constitue pas une affectation et n'impose pas qu'une seule personne exerce toutes ses fonctions.

## 2. Objets métier

### 2.1 Fiche de poste

- Décrit un poste théorique et regroupe plusieurs fonctions.
- Sert de référence pour organiser et décrire les responsabilités attendues.
- Ne possède pas de titulaire permanent indépendant des affectations.
- Une fiche peut être mobilisée dans plusieurs contextes et ses fonctions peuvent être réparties entre plusieurs personnes.

### 2.2 Fonction / responsabilité

- Dans ce modèle, « fonction » et « responsabilité » désignent la même unité métier.
- Une fonction appartient à une seule fiche de poste théorique.
- Une fiche de poste peut regrouper plusieurs fonctions.
- Une fonction peut être reprise dans une ou plusieurs affectations, selon les contextes et périodes.
- Les activités décrivent le contenu opérationnel d'une fonction ; elles ne sont pas confondues avec les fonctions.

### 2.3 Affectation

Une affectation représente la situation réelle d'une personne dans un contexte et une période. Elle comprend au minimum :
- la personne ;
- le contexte (organisation générale, projet identifié ou autre périmètre explicitement géré) ;
- une date de début et une date de fin facultative ;
- une sélection d'une ou plusieurs fonctions exercées ;
- les informations complémentaires utiles au contexte (par exemple intérim, note, taux de mobilisation projet si applicable).

**Solution A retenue pour l'usage courant :** une affectation regroupe plusieurs fonctions partageant les mêmes dates. La personne peut recevoir seulement une partie des fonctions d'une fiche de poste, ou des fonctions issues de plusieurs fiches de poste.

**Évolutivité B à prévoir dans le modèle :** chaque fonction rattachée à l'affectation doit pouvoir, si nécessaire, porter ultérieurement ses propres dates de début et de fin. En l'absence de dates spécifiques, elle hérite des dates de l'affectation. Cette possibilité technique ne complexifie pas le parcours courant.

## 3. Répartition des fonctions entre personnes

- Une fiche de poste peut être couverte par plusieurs personnes.
- Une personne peut exercer plusieurs fonctions d'une même fiche de poste.
- Une personne peut exercer seulement une partie des fonctions d'une fiche.
- Une personne peut également exercer des fonctions provenant de plusieurs fiches de poste dans une même affectation.
- Les fonctions restantes de la fiche peuvent être attribuées à une autre personne dans une autre affectation.
- Une personne peut avoir plusieurs affectations simultanées dans des contextes différents.

Exemple : la fiche « Chef de projet » comprend quatre fonctions. La personne A reçoit les fonctions 1, 2 et 3. La personne B reçoit la fonction 4 et peut, dans la même affectation projet, recevoir également les quatre fonctions d'une autre fiche de poste mobilisée sur ce projet.

Le modèle ne doit donc pas imposer une relation exclusive personne ↔ fiche de poste, ni exiger qu'une affectation reprenne toutes les fonctions d'une seule fiche.

## 4. Historique et intégrité

- Les affectations sont historisées ; une date de fin vide signifie que l'affectation est toujours en cours.
- La sélection des fonctions est enregistrée pour chaque affectation et ne doit pas être recalculée silencieusement à partir de la fiche de poste courante.
- Une modification ultérieure d'une fiche ne doit pas altérer l'historique des fonctions réellement exercées.
- Le modèle doit permettre des périodes spécifiques par fonction affectée (évolution B), même si les dates communes de l'affectation restent le comportement par défaut (solution A).
- Les règles d'unicité d'un responsable, les chevauchements et les éventuels partages de responsabilité doivent être définis par contexte et période ; ne pas imposer une unicité globale sans règle métier explicite.

## 5. Liens BPMN

- Une fonction peut être associée à plusieurs lanes, mais au maximum une lane par processus BPMN donné.
- Une lane BPMN peut être associée à zéro ou une fonction au maximum.
- Une fonction peut donc être reliée à des lanes dans plusieurs processus différents.
- Les correspondances sont explicites, fondées sur des identifiants stables et indépendantes des libellés.
- Les contrôles doivent identifier les fonctions sans lane dans le périmètre de processus examiné et les lanes sans fonction.
- Une absence de correspondance peut être déclarée volontairement non applicable ; aucun lien ne doit être créé automatiquement.

## 6. Distinction avec RACI

L'affectation décrit les fonctions exercées par une personne dans un contexte. Le RACI décrit les contributions opérationnelles aux activités ou tâches. Un contributeur RACI n'est pas automatiquement responsable de la fonction, et l'affectation ne génère pas automatiquement des rôles RACI.

## 7. Modèle technique à viser

Le modèle doit représenter explicitement :
1. la fiche de poste théorique ;
2. les fonctions rattachées à cette fiche ;
3. l'affectation historisée d'une personne dans un contexte ;
4. les fonctions sélectionnées dans cette affectation ;
5. les éventuelles dates propres à chaque fonction sélectionnée, facultatives et héritées de l'affectation par défaut.

Il faut éviter de conserver un objet OrganizationPosition autonome comme unité obligatoire de titulariat permanent. Les entités existantes doivent être auditées et adaptées de façon additive ; ne pas supprimer ou remplacer des composants avant inventaire de leurs usages et stratégie de migration.

Les liens hiérarchiques entre situations organisationnelles, si nécessaires, restent à concevoir : ils ne doivent pas réintroduire implicitement un poste permanent indépendant des affectations.

## 8. Hors périmètre prioritaire du socle

Les indicateurs de couverture fonctionnelle et d'adéquation organisationnelle sont suivis dans le ticket #208. Ils sont souhaités à terme, mais ne sont pas prioritaires pour stabiliser le modèle de base V0.9.

## 9. Références GitHub

- #205 — consolidation du modèle organisationnel.
- #207 — correspondances fonctions/responsabilités ↔ lanes BPMN.
- #208 — indicateurs de couverture et d'adéquation organisationnelle (évolution ultérieure).
- #176 et #177 — anciens cadrages fondés sur un poste permanent autonome ; conservés comme historique, mais leurs principes contradictoires sont supersédés par la présente cible.