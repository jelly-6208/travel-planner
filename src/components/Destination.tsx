import { getCountry } from "../api";
import { useTrips } from "../context/TripContext";
import { useAsync } from "../hooks/useAsync";
import type { Place } from "../types";
import { CurrencyPanel } from "./CurrencyPanel";
import { WeatherPanel } from "./WeatherPanel";

export function Destination({ place }: { place: Place }) {
  const { state, dispatch } = useTrips();
  const country = useAsync((s) => getCountry(place.countryCode, s), [place.countryCode]);
  const c = country.data;
  const currency = c?.currencies[0]?.code ?? null;
  const saved = state.trips.some((t) => t.place.lat === place.lat && t.place.lon === place.lon);

  return (
    <article className="destination">
      <header>
        <div>
          <h2>{place.name}</h2>
          <p className="hint">
            {c ? `${c.flag} ${c.name} · capital ${c.capital}` : place.countryName}
            {c && ` · ${c.languages.slice(0, 3).join(", ")}`}{c?.population ? ` · ${c.population.toLocaleString()} people` : ""}
          </p>
          {country.error && <p className="hint error">Country details unavailable.</p>}
        </div>
        <button
          disabled={saved || country.loading}
          onClick={() => dispatch({ type: "save", place, currency })}
        >
          {saved ? "Saved" : "Save trip"}
        </button>
      </header>
      <div className="grid">
        <WeatherPanel place={place} />
        <CurrencyPanel target={currency} loading={country.loading} />
      </div>
    </article>
  );
}
