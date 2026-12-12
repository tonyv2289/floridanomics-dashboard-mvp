import { useEffect, useState } from "react";
import clsx from "clsx";
import { formatDateLabel } from "../lib/dashboard";
import { Frame, HowToRead } from "./primitives";
import { withoutPanelMonths } from "./format";

type WhatChangedItem = {
  id: string;
  label: string;
  kind: "new_period" | "revision";
  scope: string;
  tone: "good" | "warn" | "flat";
  headline: string;
  prevDate?: string;
  nextDate?: string;
};

type WhatChangedPayload = {
  generatedAt: string;
  period: string;
  prevPeriod: string;
  items: WhatChangedItem[];
};

export function WhatChanged() {
  const [payload, setPayload] = useState<WhatChangedPayload | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/what-changed.json`, { cache: "no-cache" });
        if (!response.ok) {
          return;
        }
        const data = (await response.json()) as WhatChangedPayload;
        if (!cancelled && Array.isArray(data.items) && data.items.length > 0) {
          setPayload(data);
        }
      } catch {
        // The panel is optional; render nothing if the payload is missing.
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!payload) return null;
  // A new metro or applications release can arrive between two state labor releases.
  const sameLaborPeriod = payload.period === payload.prevPeriod;
  const changes = sameLaborPeriod ? payload.items.filter(item => item.prevDate && item.nextDate && item.prevDate < item.nextDate && item.kind === "new_period") : payload.items;
  if (!changes.length) return null;

  return (
    <Frame label="What changed">
      <div className="v3-panel-head">
        <div>
          <h2>{sameLaborPeriod ? "New observations since the last update" : `${payload.period} versus ${payload.prevPeriod}.`}</h2>
        </div>
      </div>
      <HowToRead>
        <p>
          Release-to-release comparison generated {formatDateLabel(payload.generatedAt)}. Revisions are labeled
          separately from new observations.
        </p>
      </HowToRead>

      <ul className="v3-change-list">
        {changes.map((item) => (
          <li key={item.id}>
            <span className={clsx("v3-change-dot", `tone-${item.tone}`)} aria-hidden="true" />
            <span>{sameLaborPeriod ? item.headline : withoutPanelMonths(item.headline, payload.period, payload.prevPeriod)}</span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}
