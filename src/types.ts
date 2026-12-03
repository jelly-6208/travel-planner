export interface Place {
  name: string;
  lat: number;
  lon: number;
  countryCode: string; // ISO alpha-2, upper case
  countryName: string;
}

export interface Country {
  name: string;
  capital: string;
  flag: string; // emoji
  population: number | null;
  languages: string[];
  currencies: { code: string; name: string; symbol: string }[];
}

export interface DayForecast {
  date: string;
  code: number;
  max: number;
  min: number;
  rain: number | null;
}

export interface Weather {
  now: { temp: number; code: number };
  days: DayForecast[];
}

export interface Trip {
  id: string;
  place: Place;
  currency: string | null;
  note: string;
  visited: boolean;
  addedAt: number;
}
