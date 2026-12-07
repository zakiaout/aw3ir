
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class MeteoService {

  constructor() {}

  async getMeteo(name: string, apiKey: string): Promise<any> {

    const url =
      'https://api.openweathermap.org/data/2.5/weather' +
      '?q=' + encodeURIComponent(name) +
      '&units=metric' +
      '&lang=fr' +
      '&appid=' + encodeURIComponent(apiKey);

    const response = await fetch(url);
    const json = await response.json();

    if (!response.ok || Number(json.cod) !== 200) {
      throw new Error(
        json.message || 'Erreur lors de la récupération de la météo'
      );
    }

    return json;
  }


async getForecast(name: string, apiKey: string): Promise<any> {

  const url =
    'https://api.openweathermap.org/data/2.5/forecast' +
    '?q=' + encodeURIComponent(name) +
    '&units=metric' +
    '&lang=fr' +
    '&appid=' + encodeURIComponent(apiKey);

  const response = await fetch(url);
  const json = await response.json();

  if (!response.ok || String(json.cod) !== '200') {
    throw new Error(
      json.message || 'Impossible de récupérer les prévisions'
    );
  }

  return json;
}

}
