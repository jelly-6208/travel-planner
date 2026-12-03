import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type { Place, Trip } from "../types";

interface State {
  trips: Trip[];
  home: string; // home currency
  selected: Place | null;
}

type Action =
  | { type: "select"; place: Place | null }
  | { type: "save"; place: Place; currency: string | null }
  | { type: "remove"; id: string }
  | { type: "toggleVisited"; id: string }
  | { type: "note"; id: string; note: string }
  | { type: "setHome"; code: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "select":
      return { ...state, selected: action.place };
    case "save": {
      const exists = state.trips.some(
        (t) => t.place.lat === action.place.lat && t.place.lon === action.place.lon
      );
      if (exists) return state;
      const trip: Trip = {
        id: crypto.randomUUID(),
        place: action.place,
        currency: action.currency,
        note: "",
        visited: false,
        addedAt: Date.now(),
      };
      return { ...state, trips: [trip, ...state.trips] };
    }
    case "remove":
      return { ...state, trips: state.trips.filter((t) => t.id !== action.id) };
    case "toggleVisited":
      return {
        ...state,
        trips: state.trips.map((t) => (t.id === action.id ? { ...t, visited: !t.visited } : t)),
      };
    case "note":
      return {
        ...state,
        trips: state.trips.map((t) => (t.id === action.id ? { ...t, note: action.note } : t)),
      };
    case "setHome":
      return { ...state, home: action.code };
  }
}

const Ctx = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null);

export function TripProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useLocalStorage<Pick<State, "trips" | "home">>("trip-tags:v1", {
    trips: [],
    home: "USD",
  });
  const [state, dispatch] = useReducer(reducer, { ...saved, selected: null });

  // Persist only what should survive a reload (not the current selection).
  useEffect(() => {
    setSaved({ trips: state.trips, home: state.home });
  }, [state.trips, state.home, setSaved]);

  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}

export function useTrips() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTrips must be used inside <TripProvider>");
  return ctx;
}
