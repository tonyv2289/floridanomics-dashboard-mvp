import { useEffect, useRef, useState } from "react";
import type { DashboardDataset } from "../types/dashboard";
import type { homeAnswer } from "./home-answers";

const samples = [
  ["Project rankings", "How does Florida rank in facility projects?"],
  ["Aerospace sites", "Where should a British aerospace company establish its first U.S. operation in Florida?"],
  ["County wages", "Compare Miami-Dade and Broward wages"],
];
type Answer = ReturnType<typeof homeAnswer>;

export function HomeAsk({ data }: { data: DashboardDataset }) {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<Answer | "loading" | "error" | undefined>();
  const field = useRef<HTMLInputElement>(null);
  const request = useRef(0);
  const answer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (result === undefined || result === "loading" || !answer.current) return;
    const rect = answer.current.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight) {
      answer.current.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [result]);
  function edit(value: string) {
    request.current++;
    setInput(value);
    setResult(undefined);
  }
  async function submit(raw: string) {
    const question = raw.trim();
    if (!question) return;
    field.current?.blur();
    edit(question);
    const id = request.current;
    setResult("loading");
    try {
      const { homeAnswer } = await import("./home-answers");
      if (id === request.current) setResult(homeAnswer(question, data));
    } catch {
      if (id === request.current) setResult("error");
    }
  }
  return (
    <section className="home-query" aria-labelledby="ask-label">
      <div className="ask-heading">
        <label id="ask-label" htmlFor="home-question">Ask Floridanomics</label>
        <a href={import.meta.env.BASE_URL + "counties/#county-map"}>67 counties ↗</a>
      </div>
      <form role="search" onSubmit={e => { e.preventDefault(); void submit(input); }}>
        <input id="home-question" ref={field} type="search" autoComplete="off" maxLength={180}
          placeholder="Who added the most jobs?" value={input} onChange={e => edit(e.target.value)} required />
        <button type="submit" disabled={!input.trim()}>Ask <span aria-hidden="true">→</span></button>
      </form>
      <div className="ask-samples">
        {samples.map(([title, example]) =>
          <button key={title} type="button" onClick={() => void submit(example)}>{title}</button>
        )}
      </div>
      <div aria-live="polite" aria-busy={result === "loading"}>
        {result !== undefined && (
          <div className="ask-result" ref={answer}>
            <button className="ask-clear" type="button" onClick={() => { edit(""); field.current?.focus(); }}>Clear</button>
            <p className="ask-question">{input}</p>
            {result === "loading" ? <p>Checking the published data…</p>
              : result === "error" ? <p>Couldn’t load the tables. Please try again.</p>
              : result === null ? <p>I can’t verify that from these tables. Try “Which county added the most jobs?” or <a href={import.meta.env.BASE_URL + "counties/"}>browse the county data</a>.</p>
              : <>
                <h3>{result.title}</h3>
                {result.comparison && (
                  <table>
                    <caption>Private aerospace manufacturing · {result.period}</caption>
                    <thead><tr><th scope="col">County</th><th scope="col">Jobs</th><th scope="col">U.S. multiple</th></tr></thead>
                    <tbody>{result.comparison.map(row => <tr key={row.county}>
                      <th scope="row">{row.county}</th><td>{row.jobs.toLocaleString("en-US")}</td><td>{row.lq.toFixed(2)}×</td>
                    </tr>)}</tbody>
                  </table>
                )}
                <p>{result.detail}</p>
                <p className="home-source">{result.period} {result.sources.map(s =>
                  <span key={s.url}> · <a href={s.url} rel="noreferrer" target="_blank">{s.label} ↗</a></span>)}</p>
                <div className="ask-links">{result.links.map(l => <a key={l.url} href={l.url}>{l.label} →</a>)}</div>
              </>}
          </div>
        )}
      </div>
    </section>
  );
}
