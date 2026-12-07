# TP6 – Application météo avec Angular et OpenWeatherMap

**Étudiante :** OUTLIOUA Zakia  
**Formation :** Master 2 M3IR – Parcours Réseaux  
**Établissement :** Université Sorbonne Paris Nord – Institut Galilée  
**Module :** Applications Web

## 1. Introduction

Ce sixième TP consiste à reprendre le principe de l’application météo réalisée au TP5, mais en utilisant **Angular** et **TypeScript** à la place de Vue.js. L’application permet de gérer une liste de villes, de consulter les conditions météorologiques actuelles à partir de l’API **OpenWeatherMap** et d’afficher des prévisions sur plusieurs jours. Elle utilise également **Bootstrap** pour la mise en forme et **OpenStreetMap** pour la cartographie.

## 2. Objectifs du TP

- Installer et utiliser **Node.js**, **npm** et **Angular CLI**.
- Créer un projet Angular structuré avec des composants et un module Angular.
- Importer Bootstrap et une bibliothèque d’icônes météo.
- Réaliser un formulaire avec `FormsModule`, `ngModel` et des règles de validation.
- Ajouter et supprimer des villes, éviter les doublons et sauvegarder la liste dans `localStorage`.
- Configurer la navigation entre l’accueil et une page de détails avec **Angular Router**.
- Créer un service pour interroger une API REST avec `fetch()` et traiter des données JSON.
- Afficher la météo actuelle, une carte et les prévisions météo sur cinq journées au maximum.
- Compiler l’application pour la publier sur **GitHub Pages**.

## 3. Environnement de développement

| Outil / technologie | Utilisation |
|---|---|
| Visual Studio Code | Développement et modification du code |
| Node.js 26 et npm 11 | Environnement et gestionnaire de dépendances |
| Angular CLI 22 | Génération des composants, serveur local et compilation |
| Angular et TypeScript | Architecture et logique de l’application |
| HTML5 et CSS3 | Structure et styles |
| Bootstrap | Mise en page responsive et composants visuels |
| Weather Icons | Icônes de conditions météorologiques |
| OpenWeatherMap | Météo actuelle et prévisions (API REST) |
| OpenStreetMap | Carte intégrée des villes |
| Git et GitHub | Gestion de versions et publication |

Le TP du professeur présente des exemples réalisés avec Angular 17. Le projet a été développé avec Angular CLI 22, en conservant une **architecture à base de module Angular** (`--standalone=false`) et en adaptant les noms de fichiers et certaines syntaxes.

## 4. Structure du projet

```text
tp6/
├── README.md
└── meteo-angular/
    ├── angular.json
    ├── package.json
    ├── package-lock.json
    ├── tsconfig.json
    ├── src/
    │   ├── styles.css
    │   └── app/
    │       ├── app.ts
    │       ├── app.html
    │       ├── app.css
    │       ├── app-module.ts
    │       ├── app-routing-module.ts
    │       ├── meteo-item.ts
    │       ├── meteo/
    │       │   ├── meteo.ts
    │       │   ├── meteo.html
    │       │   └── meteo.css
    │       ├── meteo-detail/
    │       │   ├── meteo-detail.ts
    │       │   ├── meteo-detail.html
    │       │   └── meteo-detail.css
    │       └── services/
    │           └── meteo.ts
    └── build/
        └── browser/
            ├── index.html
            └── ... fichiers compilés
```

*Cette arborescence présente les principaux fichiers du projet. Les fichiers de tests et de configuration supplémentaires générés par Angular CLI peuvent également être présents. Le répertoire `node_modules/` est exclu du dépôt Git.*

## 5. Réalisation du TP

### 5.1. Initialisation du projet Angular

Après l’installation de Node.js et d’Angular CLI, le projet a été créé avec le routage activé, des styles CSS et une architecture utilisant les modules Angular :

```powershell
ng new meteo-angular --standalone=false --routing --style=css --ssr=false
```

Le serveur de développement se lance avec :

```powershell
cd meteo-angular
ng serve --open
```

L’application est ensuite accessible localement sur `http://localhost:4200/`.

### 5.2. Ajout de Bootstrap et des icônes

Les dépendances ont été ajoutées avec npm :

```powershell
npm install bootstrap weather-icons
```

Le fichier `src/styles.css` référence leurs feuilles de style :

```css
@import "bootstrap/dist/css/bootstrap.min.css";
@import "weather-icons/css/weather-icons.min.css";
```

Le composant principal affiche le titre **« ⛅ Weather webapp @Master 3ir² »** avec un fond dégradé, conformément à l’exercice.

### 5.3. Composant de saisie des villes

Le composant `meteo` contient un formulaire de recherche avec :

- la liaison bidirectionnelle `[(ngModel)]="city.name"` ;
- le contrôle `required` et une longueur minimale de trois caractères ;
- un bouton de validation désactivé si la saisie est invalide ;
- un compteur du nombre de caractères ;
- des messages d’erreur affichés avec `*ngIf`.

Extrait du formulaire :

```html
<input
  type="search"
  name="name"
  required
  minlength="3"
  [(ngModel)]="city.name"
  #name="ngModel"
/>
<button type="submit" [disabled]="name.invalid">Go!</button>
```

Le module `FormsModule` a été ajouté dans le module de l’application pour permettre l’utilisation de `ngModel`.

### 5.4. Gestion et sauvegarde des villes

La classe `MeteoItem` définit les informations d’une ville. La liste `cityList` est gérée dans le composant `meteo` :

- `onSubmit()` ajoute une ville valide ;
- `isCityExist()` empêche les doublons, sans tenir compte des majuscules/minuscules ;
- `remove()` supprime une ville ;
- `saveCityList()` enregistre la liste au format JSON dans `localStorage` ;
- `ngOnInit()` recharge cette liste à l’ouverture de la page.

Exemple de sauvegarde :

```typescript
localStorage.setItem('cityList', JSON.stringify(this.cityList));
```

La directive `*ngFor` affiche les villes dans une liste Bootstrap. Le filtre `json` permet également d’observer leur représentation JSON, comme demandé dans l’énoncé.

### 5.5. Navigation entre les pages

**Angular Router** gère deux routes principales :

- `/` : formulaire et liste des villes ;
- `/meteo/:name` : détail météo pour la ville sélectionnée.

Le composant principal contient une barre de navigation Bootstrap et l’élément `<router-outlet>`, dans lequel Angular affiche la page active.

Pour faciliter la publication sur GitHub Pages, la navigation utilise `useHash: true` : les pages de détail sont accessibles via des adresses de type `#/meteo/Paris`, ce qui évite les erreurs de rechargement sur un hébergement statique.

### 5.6. Service `MeteoService` et API REST

Un service Angular dédié centralise les appels à OpenWeatherMap. La méthode `getMeteo(name, apiKey)` utilise `fetch()` pour obtenir la météo actuelle :

```typescript
const url =
  'https://api.openweathermap.org/data/2.5/weather' +
  '?q=' + encodeURIComponent(name) +
  '&units=metric&lang=fr&appid=' + encodeURIComponent(apiKey);

const response = await fetch(url);
const json = await response.json();
```

La réponse JSON contient les informations météorologiques. Le service vérifie également le statut de la réponse et renvoie un message en cas d’erreur.

La clé API est saisie dans l’interface et **n’est pas inscrite directement dans le code source**. Elle n’est pas sauvegardée par cette fonctionnalité. Toutefois, comme l’appel est effectué dans le navigateur, la clé reste visible dans les requêtes réseau : cette solution convient à la démonstration du TP, mais pas à la protection d’une clé privée en production.

### 5.7. Affichage de la météo actuelle

Le composant `meteo-detail` récupère le nom de la ville à partir de l’URL grâce à `ActivatedRoute`, puis appelle `MeteoService`.

La page affiche :

- le nom de la ville et l’heure de l’observation ;
- la température en degrés Celsius ;
- la description et une icône météorologique ;
- la couverture nuageuse et l’humidité ;
- la vitesse du vent convertie de m/s en km/h ;
- les heures de lever et de coucher du soleil ;
- la réponse JSON de l’API pour l’observation des données.

Les horaires sont formatés à partir des timestamps Unix et du décalage UTC transmis par OpenWeatherMap.

### 5.8. Carte OpenStreetMap

Les coordonnées GPS fournies par OpenWeatherMap (`coord.lat` et `coord.lon`) permettent de construire une URL de carte OpenStreetMap intégrée dans une balise `<iframe>`.

La carte est centrée autour de la ville sélectionnée. L’URL est construite à partir de coordonnées récupérées depuis l’API et passée à l’iframe Angular au moyen de `DomSanitizer`.

### 5.9. Prévisions météo sur cinq jours

Une deuxième méthode, `getForecast(name, apiKey)`, interroge le service de prévisions :

```text
https://api.openweathermap.org/data/2.5/forecast
```

La réponse contient des prévisions à intervalles de trois heures. Le traitement regroupe les résultats par journée selon le décalage horaire de la ville, puis retient une prévision **proche de midi** pour chaque date, jusqu’à cinq journées. Chaque carte affiche :

- la date ;
- une icône météo ;
- la température ;
- la description ;
- le taux d’humidité ;
- l’heure de la prévision retenue.

**Précision :** il ne s’agit pas des températures minimales et maximales quotidiennes, mais de prévisions représentatives à une heure donnée. Selon l’heure de consultation, les cinq dates retenues peuvent inclure la journée en cours.

## 6. Architecture de l’application

```text
Page d'accueil (app + meteo)
          |
          +--> Formulaire Angular (ngModel + validation)
          |
          +--> cityList <--> localStorage (JSON)
          |
          +--> Sélection d'une ville (Angular Router)
                         |
                         v
                  meteo-detail
                         |
                         v
                    MeteoService
                      /      \
                     v        v
              Météo actuelle  Prévisions 5 jours
                     \        /
                      v      v
              Réponses JSON OpenWeatherMap
                         |
                         v
            Cartes météo + OpenStreetMap
```

## 7. Tests fonctionnels

| Test | Résultat attendu |
|---|---|
| Saisir moins de trois caractères | Bouton de soumission désactivé et message de validation |
| Ajouter « Paris » | Ville présente dans la liste |
| Ajouter « paris » de nouveau | Pas de doublon |
| Actualiser l’accueil | Liste restaurée depuis `localStorage` |
| Supprimer une ville | Ville retirée de la liste et du stockage |
| Cliquer sur une ville | Navigation vers la page `/meteo/:name` |
| Revenir à l’accueil | Retour à la liste |
| Lancer la météo sans clé API | Message demandant une clé |
| Utiliser une clé API active | Affichage des données météo, selon la réponse du service |
| Utiliser une ville inexistante | Message d’erreur provenant de l’API |
| Consulter une ville reconnue | Carte OpenStreetMap et données météo |
| Charger les prévisions | Affichage de plusieurs journées (jusqu’à cinq) |
| Actualiser une page de détail sur GitHub Pages | Navigation conservée grâce au routage avec `#` |

**Ces lignes indiquent les tests à réaliser et les résultats attendus.** Elles ne constituent pas un procès-verbal de tests automatiquement exécutés. Le fonctionnement des appels météo nécessite une clé OpenWeatherMap valide et une connexion Internet.

## 8. Compilation et publication

La version de production est générée avec :

```powershell
ng build --base-href /aw3ir/tp6/meteo-angular/build/browser/ --output-path build
```

Le résultat est placé dans `meteo-angular/build/browser/`, sous forme de fichiers HTML, CSS et JavaScript optimisés. Les fichiers sources et le répertoire compilé sont destinés à être publiés, **sans `node_modules/`**.

**Dépôt GitHub :** https://github.com/zakiaout/aw3ir/tree/main/tp6  
**Application compilée (GitHub Pages) :** https://zakiaout.github.io/aw3ir/tp6/meteo-angular/build/browser/index.html

*L’accès à l’application dépend de la présence effective des fichiers compilés sur la branche publiée et de la configuration de GitHub Pages.*

## 9. Difficultés rencontrées et limites

La réalisation a nécessité d’adapter les exemples de l’énoncé, écrits pour une version antérieure d’Angular, à Angular CLI 22 et à ses noms de fichiers générés. Une erreur de compilation relative à l’export du modèle `MeteoItem` a été corrigée en déclarant correctement la classe dans `meteo-item.ts`.

D’autres points ont demandé de l’attention : la gestion des formulaires par `FormsModule`, le routage sur un site statique, les réponses d’erreur des API et la configuration du chemin de base lors de la compilation pour GitHub Pages.

L’affichage de la météo dépend enfin d’une clé OpenWeatherMap active, du réseau et de la disponibilité des services externes.

## 10. Conclusion

Ce TP m’a permis de découvrir l’organisation d’une application Angular en composants, modules et services. J’ai appris à construire un formulaire réactif avec `ngModel`, à gérer une liste persistante via `localStorage`, à configurer des routes et à exploiter des données JSON obtenues depuis une API REST. L’intégration d’OpenStreetMap et des prévisions météorologiques complète l’application, tandis que la compilation avec Angular CLI prépare son déploiement sur GitHub Pages.

## 11. Références

- [Énoncé du TP6 – Master 3IR](https://github.com/bilelz/aw3ir.readme/tree/main/tp6)
- [Documentation Angular](https://angular.dev/)
- [Angular Router](https://angular.dev/guide/routing)
- [Bootstrap](https://getbootstrap.com/)
- [OpenWeatherMap – Current Weather](https://openweathermap.org/current)
- [OpenWeatherMap – 5 Day Forecast](https://openweathermap.org/forecast5)
- [OpenStreetMap](https://www.openstreetmap.org/)
- [Weather Icons](https://erikflowers.github.io/weather-icons/)
