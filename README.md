# Trip Tags – Travel Planner

React + TypeScript + Vite. Search a destination, see the 5-day forecast, convert your home currency,
and save trips as luggage tags (kept in localStorage).

APIs (no keys): Nominatim (geocoding), REST Countries (country facts + currency),
Open-Meteo (weather), Frankfurter (exchange rates).

Hooks: `useContext` + `useReducer` (`context/TripContext.tsx`), custom `useLocalStorage`,
custom `useAsync` (fetch + abort), `useState`, `useEffect`.

## Run
    npm install
    npm run dev

## Deploy (Vercel)
Push to GitHub → vercel.com/new → import repo → Deploy. Framework preset "Vite" is detected automatically.
