import { useState, type FormEvent } from "react";
import { searchPlaces } from "../api";
import { useTrips } from "../context/TripContext";
import type { Place } from "../types";

export function Search() {
  const { dispatch } = useTrips();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "empty" | "error">("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    setStatus("loading");
    try {
      const found = await searchPlaces(q.trim());
      setResults(found);
      setStatus(found.length ? "idle" : "empty");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="search">
      <form onSubmit={onSubmit} role="search">
        <label htmlFor="q">Where do you want to go?</label>
        <div className="row">
          <input
            id="q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Lisbon, Kyoto, Cusco…"
            autoComplete="off"
          />
          <button type="submit" disabled={status === "loading"}>
            {status === "loading" ? "Searching…" : "Search"}
          </button>
        </div>
      </form>
      {status === "empty" && <p className="hint">No matches. Try a bigger city or add the country.</p>}
      {status === "error" && <p className="hint error">Search failed. Wait a moment and try again.</p>}
      {results.length > 0 && (
        <ul className="results">
          {results.map((p) => (
            <li key={`${p.lat},${p.lon}`}>
              <button
                className="linklike"
                onClick={() => {
                  dispatch({ type: "select", place: p });
                  setResults([]);
                }}
              >
                {p.name}
                <span>{p.countryName}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
