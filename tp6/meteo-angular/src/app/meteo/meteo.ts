
import { Component, OnInit } from '@angular/core';
import { MeteoItem } from '../meteo-item';

@Component({
  selector: 'app-meteo',
  standalone: false,
  templateUrl: './meteo.html',
  styleUrl: './meteo.css'
})
export class Meteo implements OnInit {

  city: MeteoItem = new MeteoItem();

  cityList: MeteoItem[] = [];

  ngOnInit(): void {
    const storedList = localStorage.getItem('cityList');

    if (storedList) {
      this.cityList = JSON.parse(storedList);
    } else {
      this.cityList = [];
    }
  }

  onSubmit(): void {
    const cityName = this.city.name.trim();

    if (cityName.length < 3) {
      return;
    }

    if (!this.isCityExist(cityName)) {
      const currentCity = new MeteoItem();
      currentCity.name = cityName;

      this.cityList.push(currentCity);
      this.saveCityList();

      console.log(cityName, 'ajoutée à la liste');
    } else {
      console.log(cityName, 'existe déjà dans la liste');
    }

    this.city.name = '';
  }

  remove(city: MeteoItem): void {
    this.cityList = this.cityList.filter(
      item => item.name.toLowerCase() !== city.name.toLowerCase()
    );

    this.saveCityList();
  }

  isCityExist(cityName: string): boolean {
    return this.cityList.some(
      item => item.name.toLowerCase() === cityName.toLowerCase()
    );
  }

  saveCityList(): void {
    localStorage.setItem('cityList', JSON.stringify(this.cityList));
  }
}
