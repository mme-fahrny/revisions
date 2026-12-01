# Relecture de l'aperçu « Nombres et opérations » par l'enseignante

Fichier de travail : il n'est pas commité. Rien n'est corrigé avant la fin de la relecture.

## Module A, niveau 1, difficulté 1 (relu le 1er décembre 2026)

Les numéros sont ceux des fiches de l'aperçu (ils changent à chaque tirage). Le modèle visé
est indiqué quand je l'ai identifié.

### Remarques générales (valables pour tous les modules)
- **« ÉTAPE 1 » seule** : quand la correction n'a qu'une étape, ne pas afficher « ÉTAPE 1 ».
  Même remarque que pour le calcul littéral.
- **Multiplications de fractions** : quand le calcul ne contient que des multiplications, la
  correction doit **simplifier avant de multiplier** (c'est toujours possible), pas
  seulement l'annoncer puis simplifier après. Fiches 53 et 54, et toutes les corrections de ce
  type.
- **Formes de réponse** : « Donne le résultat sous forme de fraction, d'entier ou de nombre
  décimal » ne convient pas quand le résultat est périodique (fiche 44 : 11/15). Le choix n'est
  qu'apparent, et l'objectif est de passer par les fractions. Écrire « sous forme de fraction
  irréductible ou d'entier ».
  - Question de l'enseignante : l'appli accepte-t-elle une écriture périodique ? Oui, avec la
    touche « période » du clavier ou en écrivant « 0,7333… ». Malgré cela, la consigne doit
    demander une fraction ou un entier.
- **Vérifier tous les calculs affichés** dans les justifications et les exemples (voir 57).

### Fiche par fiche
- **3 (ensembles ℕ, ℤ, ℚ)** : ajouter un petit rappel de notation en préambule. « ⊂ » se lit
  « est inclus dans » ; « ∈ » se lit « appartient à » (ce rappel-là existe déjà).
- **7 (vrai/faux, écritures usuelles)** : l'option « Vrai, car 2 · 0,5 = 2 », avec la
  rétroaction « La conclusion est juste, mais le calcul de la justification est faux », est
  incompréhensible. Distracteur à revoir.
- **13 (`questionLireFraction`)** : 1/4, mais aussi 2/8 ou toute autre fraction équivalente,
  doivent être acceptés, puisque l'irréductible n'est pas demandée. L'enseignante préfère le
  choix des situations courantes.
- **25 (additions de fractions)** : consigne « sous forme de fraction (ou d'un nombre entier) »
  à remplacer par « fraction irréductible ».
- **29 et 30 (problèmes, données utiles)** : écrire « le tiers », « la moitié » au lieu de
  « les 1/3 », « les 1/2 ».
- **44 (priorités)** : voir « Formes de réponse » ci-dessus.
- **47 (`questionComparer`, même dénominateur, par ex. 1/6 et 4/6)** :
  - les rétroactions « mets-les au même dénominateur » sont inutiles quand les dénominateurs
    sont déjà égaux. Elles sont pertinentes en difficulté 2 et 3.
  - question sur la droite numérique : la droite interactive ne se lit qu'au dixième
    (`pas: 0.1`, module-a-9e.js), alors que la correction place les points exactement.
    C'était un choix d'arrondi de lecture, pas une intention didactique. À adapter : graduer
    selon le dénominateur (en sixièmes pour 1/6 et 4/6).
- **48 (`vraiFauxComparer`, même numérateur, par ex. 2/3 < 2/10)** : la justification juste
  parle de « même dénominateur ou écriture décimale », alors que la correction compare les
  numérateurs. Elle induit en erreur. Quand les numérateurs sont égaux, justifier par « même
  numérateur : la fraction qui a le plus grand dénominateur est la plus petite ».
- **53 et 54 (multiplications)** : voir « Multiplications de fractions » ci-dessus.
- **57 (`vraiFauxReflechi`, « Prendre 20 % d'un nombre, c'est le diviser par 5 »)** :
  - l'exemple affiché, « par exemple avec 20 : 4 = 4 », se lit comme « 20 divisé par 4 = 4 ».
  - Cause trouvée (module-a-10e-11e.js, ligne 848) : le texte est
    « par exemple avec » + n + « : » + valeur. Le deux-points de ponctuation est pris pour le
    signe de division, et seuls les résultats (4 et 4) sont écrits, pas les calculs.
    L'enseignante avait vu juste : 20 % de 20 = 4 et 20 : 5 = 4.
  - À corriger : écrire les deux calculs en entier (« 20 % de 20 = 4 et 20 : 5 = 4 ») ou,
    mieux, justifier par le sens : 20 % = 20/100 = 1/5, car 5 · 20 = 100.
  - Vérifier tous les autres textes construits sur le même modèle (« avec n : … »).

## Suite de la relecture
(à compléter)
