# TP5 – Application météo avec Vue.js et OpenWeatherMap

**Étudiante :** OUTLIOUA Zakia  
**Formation :** Master 2 M3IR – Parcours Réseaux  
**Établissement :** Université Sorbonne Paris Nord – Institut Galilée

## 1. Introduction

Ce cinquième TP du module Applications Web consiste à développer une application météo interactive avec **Vue.js 2**, **Bootstrap 5.1.3**, l'API **OpenWeatherMap** et une carte **OpenStreetMap**. L'utilisateur peut gérer une liste de villes, consulter la météo courante d'une ville et, en bonus, utiliser sa position géographique.

## 2. Objectifs du TP

- Installer Vue.js et Bootstrap et démarrer un serveur local.
- Créer une application Vue.js liée à un élément HTML grâce à `el: '#weatherApp'`.
- Saisir des villes, les afficher, empêcher les doublons et les supprimer.
- Exploiter la liaison `v-model` et les directives `v-if`, `v-for` et `v-on`.
- Interroger une API REST avec `fetch()` et exploiter une réponse JSON.
- Présenter les données météo dans une carte Bootstrap.
- Afficher la ville sur une carte OpenStreetMap et utiliser des icônes météo.
- Ajouter un bouton « Ma position » pour la géolocalisation (bonus).

## 3. Environnement de développement

| Technologie | Utilisation |
|---|---|
| Visual Studio Code | Écriture du code |
| Live Server | Lancement du serveur local |
| HTML5 | Structure de l'interface |
| Bootstrap 5.1.3 | Design responsive |
| Vue.js 2 | Réactivité et gestion des événements |
| JavaScript | Logique applicative et appels HTTP |
| OpenWeatherMap | Fourniture des données météorologiques |
| OpenStreetMap | Affichage cartographique |
| Weather Icons | Pictogrammes météo |

## 4. Structure du projet

```text
tp5/
├── index.html
├── README.md
├── css/
│   └── bootstrap.css
└── js/
    ├── main.js
    └── libs/
        ├── bootstrap.bundle.js
        └── vue.js
```

**Remarque :** les styles Weather Icons sont référencés par CDN dans `index.html`, plutôt que de distribuer localement les fichiers de police. Le reste des bibliothèques est chargé depuis les dossiers du projet.

## 5. Réalisation du TP

### 5.1. Initialisation de Vue.js

L'interface principale est placée dans un élément ayant l'identifiant `weatherApp` :

```html
<main id="weatherApp" class="container py-4">
  <!-- Application météo -->
</main>
```

Une instance Vue est créée après le chargement de la page :

```javascript
app = new Vue({
  el: '#weatherApp',
  data: {
    loaded: false,
    formCityName: '',
    cityList: [{ name: 'Paris' }],
    cityWeather: null,
    cityWeatherLoading: false
  }
});
```

La propriété `mounted` permet d'indiquer que l'application a été initialisée.

### 5.2. Saisie d'une ville

Le formulaire utilise `v-model` pour relier la valeur du champ à la donnée `formCityName`.

```html
<form v-on:submit.prevent="addCity">
  <input v-model="formCityName" type="search" required>
  <button type="submit">Go!</button>
  <small>{{ formCityName.length }} car.</small>
</form>
```

Le modificateur `.prevent` évite le rechargement de la page lors de la soumission.

### 5.3. Ajout et contrôle des doublons

La méthode `addCity()` supprime les espaces inutiles avec `trim()`, contrôle que le champ est non vide, puis ajoute la ville à `cityList` avec `push()`.

La méthode `isCityExist()` utilise `filter()` et une comparaison sans distinction de majuscules/minuscules :

```javascript
isCityExist: function (cityName) {
  return this.cityList.filter(function (item) {
    return item.name.trim().toLocaleLowerCase() === cityName.trim().toLocaleLowerCase();
  }).length > 0;
}
```

Si la ville est déjà présente, un message d'erreur s'affiche avec `v-if="messageForm"`.

### 5.4. Affichage et suppression des villes

La directive `v-for` permet de parcourir la liste :

```html
<li v-for="city in cityList" :key="city.name.toLocaleLowerCase()">
  <button type="button" v-on:click="meteo(city)">{{ city.name }}</button>
  <button type="button" v-on:click="remove(city)">×</button>
</li>
```

La méthode `remove()` utilise `filter()` pour conserver seulement les villes différentes de celle qui doit être supprimée.

### 5.5. Consultation de la météo avec OpenWeatherMap

Le TP utilise l'API `https://api.openweathermap.org/data/2.5/weather` et la méthode `fetch()` :

```javascript
const url = 'https://api.openweathermap.org/data/2.5/weather?q=' +
  encodeURIComponent(city.name) + '&units=metric&lang=fr&appid=' +
  encodeURIComponent(this.apiKey);
this.requestWeather(url, city.name);
```

L'application analyse le code de réponse HTTP et le JSON reçu. En cas de succès, la réponse est stockée dans `cityWeather`. Sinon, un message d'erreur s'affiche. `cityWeatherLoading` indique le chargement en cours.

Une clé API personnelle est indispensable : elle est saisie dans l'interface pour ne pas être inscrite en dur dans le dépôt public. **Toute clé utilisée dans une application frontend reste néanmoins visible dans les requêtes du navigateur ; cette méthode ne constitue pas une protection des secrets.**

### 5.6. Présentation des informations météorologiques

Une carte Bootstrap affiche les informations contenues dans la réponse JSON :

- Nom de la ville et heure de l'observation.
- Température et description météorologique.
- Couverture nuageuse et humidité.
- Vitesse du vent (convertie de m/s en km/h).
- Heures de lever et de coucher du soleil, selon le décalage UTC de la ville.

Les propriétés calculées Vue (`computed`) facilitent le formatage des heures et la construction des URL.

### 5.7. Carte OpenStreetMap

Les coordonnées `cityWeather.coord.lat` et `cityWeather.coord.lon` sont utilisées pour créer une URL OpenStreetMap intégrée dans une iframe :

```html
<iframe :src="openStreetMapUrl" title="Carte OpenStreetMap de la ville"></iframe>
```

La propriété calculée `openStreetMapArea` définit une zone autour des coordonnées afin de centrer la carte.

### 5.8. Icônes météo

L'application utilise la bibliothèque **Weather Icons**. Les classes CSS sont sélectionnées dynamiquement à partir du code météo OpenWeatherMap :

```html
<i class="wi weather-icon" :class="weatherIconClass"></i>
```

La classe dépend du type de météo et du moment de la journée (jour ou nuit).

### 5.9. Bonus : Ma position

Un bouton « Ma position » utilise `navigator.geolocation.getCurrentPosition()` pour récupérer les coordonnées après autorisation du navigateur. La météo est ensuite demandée à OpenWeatherMap par latitude et longitude. L'application gère également le refus de permission ou l'indisponibilité de la position.

## 6. Architecture de l'application

```text
Formulaire Vue.js
      |
      +--> Ajout / suppression des villes (cityList)
      |
      +--> Sélection d'une ville
      |         |
      |         v
      |    fetch() vers OpenWeatherMap
      |         |
      |         v
      |    Réponse JSON -> cityWeather
      |         |
      |         +--> Carte météo Bootstrap
      |         +--> Icône météo
      |         +--> Carte OpenStreetMap
      |
      +--> Bonus : GPS -> météo par coordonnées
```

## 7. Tests fonctionnels

| Test | Résultat attendu |
|---|---|
| Ajouter « Amiens » | La ville apparaît dans la liste |
| Ajouter « paris » | Message indiquant un doublon |
| Soumettre un champ vide | Soumission refusée |
| Supprimer une ville | La ville disparaît |
| Cliquer sur une ville avec clé API valide | Affichage de la météo |
| Ville inconnue | Message d'erreur |
| Clé API absente ou incorrecte | Message d'information ou d'erreur |
| Carte OpenStreetMap | Affichage de la zone géographique |
| Icône météo | Pictogramme correspondant aux données |
| Cliquer sur « Ma position » | Demande d'autorisation GPS, puis météo si disponible |

Ces tests décrivent le comportement attendu ; leur succès dépend notamment d'une clé API OpenWeatherMap active et d'un accès Internet.

## 8. Difficultés et limites

L'utilisation d'une API externe introduit de nouvelles contraintes : activation et quotas de la clé, connexion Internet, erreurs réseau, saisie de noms de villes et autorisation GPS. L'application gère ces situations avec des messages explicites.

Une clé insérée dans une application JavaScript exécutée dans le navigateur n'est jamais secrète. Pour une application en production, les appels nécessitant une clé privée devraient être relayés par un serveur.

## 9. Conclusion

Ce TP m'a permis de découvrir la programmation réactive avec Vue.js, la liaison entre les données et l'interface, les directives de Vue et les appels à une API externe via JavaScript. J'ai également appris à exploiter une réponse JSON, à présenter des données météorologiques avec Bootstrap et à intégrer une carte OpenStreetMap. Le bonus de géolocalisation complète l'application en proposant une consultation de la météo à partir de la position courante.

## 10. Références

- [Énoncé du TP5](https://github.com/bilelz/aw3ir.readme/tree/main/tp5)
- [Vue.js 2](https://v2.vuejs.org/)
- [Bootstrap 5.1](https://getbootstrap.com/docs/5.1/)
- [OpenWeatherMap – API Current Weather](https://openweathermap.org/current)
- [OpenStreetMap](https://www.openstreetmap.org/)
- [Weather Icons](https://erikflowers.github.io/weather-icons/)
