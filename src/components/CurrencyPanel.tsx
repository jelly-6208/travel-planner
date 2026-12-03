import { useState } from "react";
import { getCurrencies, getRate } from "../api";
import { useTrips } from "../context/TripContext";
import { useAsync } from "../hooks/useAsync";

export function CurrencyPanel({ target, loading }: { target: string | null; loading: boolean }) {
  const { state, dispatch } = useTrips();
  const [amount, setAmount] = useState("100");
  const list = useAsync(getCurrencies, []);
  const supported = list.data ? target !== null && target in list.data : false;

  const rate = useAsync(
    list.data && target && supported ? (s) => getRate(state.home, target, s) : null,
    [state.home, target, supported]
  );

  const n = parseFloat(amount);

  return (
    <section className="panel">
      <h3>Money</h3>
      {loading && <p className="hint">Looking up the local currency…</p>}
      {!loading && !target && <p className="hint">No currency listed for this country.</p>}
      {target && list.data && !supported && (
        <p className="hint">Live rates for {target} aren’t available from Frankfurter.</p>
      )}
      {target && (
        <div className="row">
          <input
            aria-label="Amount"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <select
            aria-label="Home currency"
            value={state.home}
            onChange={(e) => dispatch({ type: "setHome", code: e.target.value })}
          >
            {Object.entries(list.data ?? { [state.home]: state.home }).map(([code, name]) => (
              <option key={code} value={code}>
                {code} · {name}
              </option>
            ))}
          </select>
        </div>
      )}
      {rate.loading && <p className="hint">Fetching rate…</p>}
      {rate.error && <p className="hint error">Rate unavailable: {rate.error}</p>}
      {rate.data !== null && target && !isNaN(n) && (
        <p className="big">
          {(n * rate.data).toLocaleString(undefined, { maximumFractionDigits: 2 })} {target}
          <span>
            {" "}
            1 {state.home} = {rate.data.toFixed(4)} {target}
          </span>
        </p>
      )}
    </section>
  );
}
