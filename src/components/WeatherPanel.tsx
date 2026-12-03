import { describeWeather, getWeather } from "../api";
import { useAsync } from "../hooks/useAsync";
import type { Place } from "../types";

export function WeatherPanel({ place }: { place: Place }) {
  const { data, loading, error } = useAsync((s) => getWeather(place.lat, place.lon, s), [
    place.lat,
    place.lon,
  ]);

  return (
    <section className="panel">
      <h3>Weather</h3>
      {loading && <p className="hint">Checking the sky…</p>}
      {error && <p className="hint error">Weather unavailable: {error}</p>}
      {data && (
        <>
          <p className="big">
            {describeWeather(data.now.code).icon} {Math.round(data.now.temp)}°C
            <span> now, {describeWeather(data.now.code).label.toLowerCase()}</span>
          </p>
          <ul className="days">
            {data.days.map((d) => (
              <li key={d.date}>
                <b>{new Date(d.date + "T00:00").toLocaleDateString(undefined, { weekday: "short" })}</b>
                <span title={describeWeather(d.code).label}>{describeWeather(d.code).icon}</span>
                <span>
                  {Math.round(d.max)}° / {Math.round(d.min)}°
                </span>
                {d.rain !== null && <small>{d.rain}% rain</small>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
