import { Destination } from "./components/Destination";
import { Search } from "./components/Search";
import { TripList } from "./components/TripList";
import { useTrips } from "./context/TripContext";

export default function App() {
  const { state } = useTrips();
  return (
    <main>
      <h1>Trip Tags</h1>
      <p className="lede">Check the weather and the money before you book.</p>
      <Search />
      {state.selected ? (
        <Destination place={state.selected} />
      ) : (
        <p className="hint">Pick a destination to see its forecast and exchange rate.</p>
      )}
      <h2 className="section">Saved trips ({state.trips.length})</h2>
      <TripList />
    </main>
  );
}
