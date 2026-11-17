"use client";
import { useState } from "react";
import Link from "next/link";

export default function HomeGrid({ lang, items, cats, labels }) {
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const visible = items.filter(
    (x) => (cat === "all" || x.cat === cat) && (!query || (x.name + " " + x.desc).toLowerCase().includes(query))
  );
  const btn = "rounded-none border-2 px-4 py-2 font-mono text-sm font-bold transition-colors";
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={labels.search}
          aria-label={labels.search}
          className="w-full rounded-none border-2 border-zinc-900 bg-white p-3 font-mono text-sm outline-none focus:border-orange-600"
        />
        <div className="flex flex-wrap gap-2">
          {[["all", labels.all], ...cats].map(([k, l]) => (
            <button
              key={k}
              onClick={() => setCat(k)}
              className={`${btn} ${cat === k ? "border-orange-600 bg-orange-600 text-white hover:bg-orange-700" : "border-zinc-900 bg-white text-zinc-900 hover:border-orange-600"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      {visible.length === 0 && <p className="font-mono text-sm">{labels.noResults}</p>}
      <div className="grid items-stretch gap-4 sm:grid-cols-2">
        {visible.map((x) => (
          <Link
            key={x.slug}
            href={`/${lang}/${x.slug}`}
            className="flex flex-col items-start rounded-none border-2 border-zinc-900 bg-white p-5 transition-colors hover:border-orange-600"
          >
            <span className="mb-3 inline-block rounded-none border border-zinc-900 px-2 py-0.5 font-mono text-xs">{x.catLabel}</span>
            <h2 className="mb-2 font-mono text-base font-bold">{x.name}</h2>
            <p className="text-sm text-zinc-600">{x.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
