
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MeteoService } from '../services/meteo';

@Component({
  selector: 'app-meteo-detail',
  standalone: false,
  templateUrl: './meteo-detail.html',
  styleUrl: './meteo-detail.css'
})
export class MeteoDetail implements OnInit {

  cityName: string = '';
  apiKey: string = '';

  meteo: any = null;
  forecastDays: any[] = [];
  forecastMessage: string = '';
  message: string = '';
  loading: boolean = false;

  mapUrl: SafeResourceUrl | null = null;

  constructor(
    private route: ActivatedRoute,
    private meteoService: MeteoService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.cityName =
      this.route.snapshot.paramMap.get('name') || '';
  }

  async getMeteo(): Promise<void> {

    if (!this.apiKey.trim()) {
      this.message = 'Veuillez saisir votre clé API OpenWeatherMap.';
      return;
    }

    this.loading = true;
    this.message = '';
    this.meteo = null;
    this.mapUrl = null;
    this.forecastDays = [];
    this.forecastMessage = '';

    try {
      this.meteo = await this.meteoService.getMeteo(
        this.cityName,
        this.apiKey.trim()
      );

      this.createMap();
      await this.loadForecast();

    } catch (error: any) {
      this.message = 'Erreur météo : ' + error.message;
    } finally {
      this.loading = false;
    }
  }

  createMap(): void {
    const lat = Number(this.meteo.coord.lat);
    const lon = Number(this.meteo.coord.lon);

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return;
    }

    const delta = 0.05;

    const bbox = [
      lon - delta,
      lat - delta,
      lon + delta,
      lat + delta
    ].join(',');

    const url =
      'https://www.openstreetmap.org/export/embed.html' +
      '?bbox=' + encodeURIComponent(bbox) +
      '&layer=mapnik' +
      '&marker=' + encodeURIComponent(lat + ',' + lon);

    this.mapUrl =
      this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }


async loadForecast(): Promise<void> {

  this.forecastDays = [];
  this.forecastMessage = '';

  try {
    const data = await this.meteoService.getForecast(
      this.cityName,
      this.apiKey.trim()
    );

    const timezone = data.city.timezone;
    const days = new Map<string, any>();

    for (const item of data.list) {

      // Convertir la date dans le fuseau de la ville
      const localDate = new Date(
        (item.dt + timezone) * 1000
      );

      const dateKey = localDate.toISOString().slice(0, 10);
      const hour = localDate.getUTCHours();

      // Sélectionner la prévision la plus proche de midi
      const difference = Math.abs(hour - 12);
      const existing = days.get(dateKey);

      if (!existing || difference < existing.difference) {
        days.set(dateKey, {
          date: dateKey,
          hour: localDate.toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'UTC'
          }),
          temp: item.main.temp,
          humidity: item.main.humidity,
          description: item.weather[0].description,
          icon: item.weather[0].icon,
          difference: difference
        });
      }
    }

    // Conserver cinq journées maximum
    this.forecastDays = Array.from(days.values()).slice(0, 5);

  } catch (error: any) {
    this.forecastMessage =
      'Impossible de charger les prévisions : ' + error.message;
  }
}

formatForecastDate(date: string): string {

  return new Date(date + 'T12:00:00Z')
    .toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC'
    });
}


  formatCityTime(timestamp: number): string {
    if (!this.meteo) return '';

    return new Date(
      (timestamp + this.meteo.timezone) * 1000
    ).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC'
    });
  }

  get weatherIconClass(): string {
    if (!this.meteo?.weather?.length) {
      return 'wi-cloud';
    }

    const weather = this.meteo.weather[0];
    const period = weather.icon.endsWith('n') ? 'night' : 'day';

    return 'wi-owm-' + period + '-' + weather.id;
  }
}
