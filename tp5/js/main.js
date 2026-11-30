/* TP5 : Vue 2 + API météo OpenWeatherMap (données en temps réel). */
var app;

window.onload = function () {
  if (typeof Vue === 'undefined') {
    document.body.insertAdjacentHTML('afterbegin', '<p style="color:red;padding:1rem">Vue.js est introuvable : vérifier js/libs/vue.js.</p>');
    return;
  }

  app = new Vue({
    el: '#weatherApp',
    data: {
      loaded: false,
      formCityName: '',
      apiKey: '',
      message: '',
      messageForm: '',
      cityList: [{ name: 'Paris' }],
      cityWeather: null,
      cityWeatherLoading: false
    },
    mounted: function () {
      this.loaded = true;
      this.readData();
    },
    methods: {
      readData: function () {
        console.log('JSON.stringify(this.cityList):', JSON.stringify(this.cityList));
        console.log('this.loaded:', this.loaded);
      },
      isCityExist: function (cityName) {
        return this.cityList.filter(function (item) {
          return item.name.trim().toLocaleLowerCase() === cityName.trim().toLocaleLowerCase();
        }).length > 0;
      },
      addCity: function () {
        const cityName = this.formCityName.trim();
        if (!cityName) {
          this.messageForm = 'Saisissez un nom de ville.';
          return;
        }
        if (this.isCityExist(cityName)) {
          this.messageForm = 'Cette ville existe déjà.';
          return;
        }
        this.cityList.push({ name: cityName });
        this.messageForm = '';
        this.formCityName = '';
      },
      remove: function (city) {
        this.cityList = this.cityList.filter(function (item) {
          return item.name !== city.name;
        });
        if (this.cityWeather && this.cityWeather.name.toLocaleLowerCase() === city.name.toLocaleLowerCase()) {
          this.cityWeather = null;
        }
      },
      requestWeather: async function (url, context) {
        this.cityWeatherLoading = true;
        this.cityWeather = null;
        this.message = '';
        try {
          const response = await fetch(url);
          const json = await response.json();
          if (!response.ok || Number(json.cod) !== 200) {
            throw new Error(json.message || ('Réponse HTTP ' + response.status));
          }
          this.cityWeather = json;
        } catch (error) {
          this.message = 'Météo introuvable pour ' + context + ' : ' + error.message;
        } finally {
          this.cityWeatherLoading = false;
        }
      },
      meteo: function (city) {
        if (!this.apiKey) {
          this.message = 'Renseignez votre clé OpenWeatherMap pour afficher la météo.';
          return;
        }
        const url = 'https://api.openweathermap.org/data/2.5/weather?q=' +
          encodeURIComponent(city.name) + '&units=metric&lang=fr&appid=' + encodeURIComponent(this.apiKey);
        this.requestWeather(url, city.name);
      },
      myPosition: function () {
        if (!this.apiKey) {
          this.message = 'Renseignez votre clé OpenWeatherMap.';
          return;
        }
        if (!navigator.geolocation) {
          this.message = 'Géolocalisation non disponible sur ce navigateur.';
          return;
        }
        this.message = 'Demande de position…';
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            const url = 'https://api.openweathermap.org/data/2.5/weather?lat=' +
              encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lon) +
              '&units=metric&lang=fr&appid=' + encodeURIComponent(this.apiKey);
            this.requestWeather(url, 'ma position');
          },
          (error) => {
            this.message = 'Position indisponible ou non autorisée : ' + error.message;
          },
          { timeout: 12000 }
        );
      }
    },
    computed: {
      cityWheaterDate: function () {
        return this.cityWeather ? new Date((this.cityWeather.dt + this.cityWeather.timezone) * 1000).toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit', timeZone:'UTC'}) : '';
      },
      cityWheaterSunrise: function () {
        return this.cityWeather ? new Date((this.cityWeather.sys.sunrise + this.cityWeather.timezone) * 1000).toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit', timeZone:'UTC'}) : '';
      },
      cityWheaterSunset: function () {
        return this.cityWeather ? new Date((this.cityWeather.sys.sunset + this.cityWeather.timezone) * 1000).toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit', timeZone:'UTC'}) : '';
      },
      openStreetMapArea: function () {
        if (!this.cityWeather) return '';
        const lat = this.cityWeather.coord.lat;
        const lon = this.cityWeather.coord.lon;
        const delta = 0.035;
        return [lon - delta, lat - delta, lon + delta, lat + delta].join(',');
      },
      openStreetMapUrl: function () {
        if (!this.cityWeather) return '';
        const lat = this.cityWeather.coord.lat;
        const lon = this.cityWeather.coord.lon;
        return 'https://www.openstreetmap.org/export/embed.html?bbox=' +
          encodeURIComponent(this.openStreetMapArea) + '&layer=mapnik&marker=' +
          encodeURIComponent(lat + ',' + lon);
      },
      weatherIconClass: function () {
        if (!this.cityWeather || !this.cityWeather.weather.length) return 'wi-cloud';
        const id = this.cityWeather.weather[0].id;
        const isNight = this.cityWeather.weather[0].icon.endsWith('n');
        return 'wi-owm-' + (isNight ? 'night-' : 'day-') + id;
      }
    }
  });
};
