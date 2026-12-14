import { TICKER } from "../../data/fromLandToHouse";
import "./FromLandToHouseTicker.css";

/* Žuta traka sa uslugama koja klizi — kao traka upozorenja na gradilištu. */
export default function FromLandToHouseTicker({ items = TICKER }) {
  const row = (hidden) => (
    <ul className="flh-tk-row" aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
  return (
    <div className="flh-tk" role="region" aria-label="Usluge na stranici">
      <div className="flh-tk-move">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
