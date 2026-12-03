import type { Country, Place, Weather } from "./types";

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json() as Promise<T>;
}

/** Nominatim: turn free text into places. Call on submit, not on every keystroke (1 req/sec policy). */
export async function searchPlaces(q: string, signal?: AbortSignal): Promise<Place[]> {
  const url =
    "https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&q=" +
    encodeURIComponent(q);
  const rows = await getJson<any[]>(url, signal);
  return rows
    .filter((r) => r.address?.country_code)
    .map((r) => ({
      name: String(r.display_name).split(",").slice(0, 2).join(",").trim(),
      lat: parseFloat(r.lat),
      lon: parseFloat(r.lon),
      countryCode: String(r.address.country_code).toUpperCase(),
      countryName: r.address.country ?? "",
    }));
}

const DATASET = "https://raw.githubusercontent.com/mledoze/countries/master/countries.json";
let datasetCache: Promise<any[]> | null = null;

function toCountry(data: any): Country {
  return {
    name: data.name.common,
    capital: data.capital?.[0] ?? "—",
    flag: data.flag ?? "",
    population: typeof data.population === "number" ? data.population : null,
    languages: Object.values<string>(data.languages ?? {}),
    currencies: Object.entries<any>(data.currencies ?? {}).map(([code, v]) => ({
      code,
      name: v.name,
      symbol: v.symbol ?? "",
    })),
  };
}

/**
 * Country facts + currency. Tries REST Countries first. That API moved to a v5 that needs
 * an account key, so if the old endpoint fails we fall back to the open dataset it was built on.
 */
export async function getCountry(code: string, signal?: AbortSignal): Promise<Country> {
  try {
    const url = `https://restcountries.com/v3.1/alpha/${code}?fields=name,capital,flag,population,languages,currencies`;
    const c = await getJson<any>(url, signal);
    const data = Array.isArray(c) ? c[0] : c;
    if (data?.name?.common && data.currencies) return toCountry(data);
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
  }
  datasetCache ??= getJson<any[]>(DATASET);
  const all = await datasetCache;
  const match = all.find((c) => c.cca2 === code.toUpperCase());
  if (!match) throw new Error("Country not found");
  return toCountry(match);
}

/** Open-Meteo: current conditions + 5 day forecast (no API key needed). */
export async function getWeather(lat: number, lon: number, signal?: AbortSignal): Promise<Weather> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    `&timezone=auto&forecast_days=5`;
  const w = await getJson<any>(url, signal);
  return {
    now: { temp: w.current.temperature_2m, code: w.current.weather_code },
    days: w.daily.time.map((date: string, i: number) => ({
      date,
      code: w.daily.weather_code[i],
      max: w.daily.temperature_2m_max[i],
      min: w.daily.temperature_2m_min[i],
      rain: w.daily.precipitation_probability_max?.[i] ?? null,
    })),
  };
}

/** Frankfurter: list of supported currencies. */
export function getCurrencies(signal?: AbortSignal) {
  return getJson<Record<string, string>>("https://api.frankfurter.dev/v1/currencies", signal);
}

/** Frankfurter: 1 unit of `from` expressed in `to`. */
export async function getRate(from: string, to: string, signal?: AbortSignal): Promise<number> {
  if (from === to) return 1;
  const d = await getJson<{ rates: Record<string, number> }>(
    `https://api.frankfurter.dev/v1/latest?base=${from}&symbols=${to}`,
    signal
  );
  return d.rates[to];
}

/** WMO weather code -> label + emoji. */
export function describeWeather(code: number): { label: string; icon: string } {
  if (code === 0) return { label: "Clear", icon: "☀️" };
  if (code <= 2) return { label: "Partly cloudy", icon: "⛅" };
  if (code === 3) return { label: "Overcast", icon: "☁️" };
  if (code <= 48) return { label: "Fog", icon: "🌫️" };
  if (code <= 57) return { label: "Drizzle", icon: "🌦️" };
  if (code <= 67) return { label: "Rain", icon: "🌧️" };
  if (code <= 77) return { label: "Snow", icon: "❄️" };
  if (code <= 82) return { label: "Showers", icon: "🌧️" };
  if (code <= 86) return { label: "Snow showers", icon: "🌨️" };
  return { label: "Thunderstorm", icon: "⛈️" };
}
