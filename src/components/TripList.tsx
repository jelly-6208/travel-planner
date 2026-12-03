import { useTrips } from "../context/TripContext";

export function TripList() {
  const { state, dispatch } = useTrips();

  if (state.trips.length === 0)
    return <p className="hint">Nothing saved yet. Search for a place and press Save trip.</p>;

  return (
    <ul className="tags">
      {state.trips.map((t) => (
        <li key={t.id} className={t.visited ? "tag visited" : "tag"}>
          <button
            className="linklike"
            onClick={() => dispatch({ type: "select", place: t.place })}
            title="Open this destination"
          >
            <strong>{t.place.name}</strong>
            <span>
              {t.place.countryName}
              {t.currency && ` · ${t.currency}`}
            </span>
          </button>
          <textarea
            aria-label={`Notes for ${t.place.name}`}
            placeholder="Notes: visa, hotel, things to eat…"
            value={t.note}
            onChange={(e) => dispatch({ type: "note", id: t.id, note: e.target.value })}
            rows={2}
          />
          <div className="row">
            <button className="ghost" onClick={() => dispatch({ type: "toggleVisited", id: t.id })}>
              {t.visited ? "Mark as planned" : "Mark as visited"}
            </button>
            <button className="ghost" onClick={() => dispatch({ type: "remove", id: t.id })}>
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
