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
      <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-4 lg:grid-cols-4">
        {visible.map((x) => (
          <Link
            key={x.slug}
            href={`/${lang}/${x.slug}`}
            className="flex min-w-0 flex-col items-start rounded-none border-2 border-zinc-900 bg-white p-3 transition-colors hover:border-orange-600 sm:p-5"
          >
            <span className="mb-2 inline-block rounded-none border border-zinc-900 px-2 py-0.5 font-mono text-[10px] sm:mb-3 sm:text-xs">{x.catLabel}</span>
            <h2 className="mb-2 break-words font-mono text-sm font-bold sm:text-base">{x.name}</h2>
            <p className="text-xs text-zinc-600 sm:text-sm">{x.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
