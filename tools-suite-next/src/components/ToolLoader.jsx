"use client";
import dynamic from "next/dynamic";

// Сами инструменты работают только в браузере (canvas, crypto, файлы), поэтому без SSR.
// Весь SEO-текст страницы при этом отдаётся готовым HTML.
const ToolRunner = dynamic(() => import("./ToolRunner"), {
  ssr: false,
  loading: () => <div className="min-h-64 font-mono text-sm">…</div>,
});

export default function ToolLoader({ id }) {
  return <ToolRunner id={id} />;
}
