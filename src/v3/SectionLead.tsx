import { startTransition, type ReactNode } from "react";
import { art } from "../regions/chart";

type Landmark =
  | "space-coast"
  | "orlando-osceola"
  | "tampa-bay"
  | "south-florida"
  | "northeast"
  | "north-central"
  | "panhandle"
  | "southwest";

/** Keep the reporting period beside the claim, independent of the dashboard refresh date. */
export function SectionLead({
  section,
  period,
  title,
  landmark,
  children,
}: {
  section: string;
  period: string;
  title: ReactNode;
  landmark: Landmark;
  children: ReactNode;
}) {
  return (
    <header className="v3-lead">
      <div className="v3-lead-meta">
        <span>{section}</span>
        <span>{period}</span>
      </div>
      <h1>{title}</h1>
      <div className="v3-lead-deck">{children}</div>
      <div className="v3-landmark" aria-hidden="true">
        <img width="432" height="396" alt="" src={art[`../briefing/landmarks/${landmark}.webp`]} />
      </div>
    </header>
  );
}

export function ViewChooser<T extends string>({
  label,
  options,
  active,
  onChange,
}: {
  label: string;
  options: readonly { id: T; label: string; line: string }[];
  active: T;
  onChange: (id: T) => void;
}) {
  function choose(id: T) {
    startTransition(() => onChange(id));
  }
  return (
    <nav className="v3-chooser" aria-label={label}>
      <label>
        {label}
        <select
          value={active}
          onChange={(e) => {
            const option = options.find((o) => o.id === e.target.value);
            if (option) choose(option.id);
          }}
        >
          {options.map((item) => (
            <option value={item.id} key={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      {options.map((item) => (
        <button
          type="button"
          key={item.id}
          aria-pressed={active === item.id}
          title={item.line}
          onClick={() => choose(item.id)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
