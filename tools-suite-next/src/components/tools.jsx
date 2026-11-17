"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { useT, getLocale } from "@/lib/i18n";
const btn = "rounded-none border-2 border-zinc-900 px-4 py-2 font-mono text-sm font-bold transition-colors";
const btnPlain = `${btn} bg-white text-zinc-900 hover:border-orange-600 hover:text-orange-600`;
const btnAccent = `${btn} bg-orange-600 border-orange-600 text-white hover:bg-orange-700 hover:border-orange-700`;
const field = "rounded-none border-2 border-zinc-900 bg-white p-3 font-mono text-sm text-zinc-900 outline-none focus:border-orange-600 w-full";
/* ---------- 1. JSON ---------- */
function JsonTool() {
  const t = useT();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const format = () => {
    if (!input.trim()) {
      setError(t("Поле пустое. Вставьте JSON."));
      setOutput("");
      return;
    }
    try {
      setOutput(JSON.stringify(JSON.parse(input), null, 2));
      setError("");
    } catch (e) {
      setOutput("");
      setError(t(e.message));
    }
  };
  const clear = () => {
    setInput("");
    setOutput("");
    setError("");
  };
  const copy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError(t("Не удалось скопировать. Выделите текст вручную."));
    }
  };
  return <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button className={btnAccent} onClick={format}>{t("Форматировать")}</button>
        <button className={btnPlain} onClick={clear}>{t("Очистить")}</button>
        <button className={btnPlain} onClick={copy} disabled={!output}>
          {copied ? t("Скопировано") : t("Скопировать результат")}
        </button>
      </div>
      {error && <div role="alert" className="rounded-none border-2 border-red-700 bg-red-50 p-3 font-mono text-sm text-red-800"> {t("Ошибка парсинга:")} {error}
        </div>}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block font-mono text-xs font-bold">Input</label>
          <textarea className={`${field} h-96 resize-none`} value={input} onChange={e => setInput(e.target.value)} placeholder='{"key": "value"}' spellCheck={false} />
        </div>
        <div>
          <label className="mb-1 block font-mono text-xs font-bold">Output</label>
          <textarea className={`${field} h-96 resize-none bg-zinc-50`} value={output} readOnly placeholder={t("Результат появится здесь")} />
        </div>
      </div>
    </div>;
}

/* ---------- 2. QR ---------- */
function QrTool() {
  const t = useT();
  const [text, setText] = useState("https://example.com");
  const [error, setError] = useState("");
  const canvasRef = useRef(null);
  useEffect(() => {
    if (!canvasRef.current) return;
    if (!text.trim()) {
      const ctx = canvasRef.current.getContext("2d");
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      setError("");
      return;
    }
    import("qrcode").then(m => m.default.toCanvas(canvasRef.current, text, {
      width: 280,
      margin: 2,
      color: {
        dark: "#18181b",
        light: "#ffffff"
      }
    })).then(() => setError("")).catch(() => setError(t("Текст слишком длинный для QR-кода.")));
  }, [text]);
  const download = () => {
    if (!text.trim() || !canvasRef.current) return;
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/png");
    a.download = "qr-code.png";
    a.click();
  };
  return <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4">
        <label className="block font-mono text-xs font-bold">{t("URL или текст")}</label>
        <textarea className={`${field} h-40 resize-none`} value={text} onChange={e => setText(e.target.value)} placeholder={t("Введите ссылку или текст")} />
        {error && <div role="alert" className="rounded-none border-2 border-red-700 bg-red-50 p-3 font-mono text-sm text-red-800">{error}</div>}
        <button className={btnAccent} onClick={download} disabled={!text.trim()}>{t("Скачать PNG")}</button>
      </div>
      <div className="flex items-start justify-center">
        <div className="rounded-none border-2 border-zinc-900 bg-white p-2">
          <canvas ref={canvasRef} className="block" />
        </div>
      </div>
    </div>;
}

/* ---------- 3. Background Remover ---------- */
function BgTool() {
  const t = useT();
  const [src, setSrc] = useState(null);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);
  const load = file => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError(t("Нужен файл изображения (PNG, JPG, WebP)."));
      return;
    }
    setError("");
    setResult(null);
    setProgress(0);
    setFile(file);
    setSrc(URL.createObjectURL(file));
  };
  const process = async () => {
    if (!file || busy) return;
    setBusy(true);
    setProgress(0);
    setError("");
    try {
      const {
        removeBackground
      } = await import("@imgly/background-removal");
      const blob = await removeBackground(file, {
        progress: (key, cur, total) => total && setProgress(Math.round(cur / total * 100))
      });
      setResult(URL.createObjectURL(blob));
      setProgress(100);
    } catch (e) {
      setError(t("Не удалось удалить фон:") + " " + e.message + t(". Убедитесь, что установлен пакет @imgly/background-removal."));
    } finally {
      setBusy(false);
    }
  };
  const reset = () => {
    clearInterval(timer.current);
    setSrc(null);
    setFile(null);
    setResult(null);
    setProgress(0);
    setBusy(false);
    setError("");
  };
  return <div className="space-y-4">
      {!src ? <div onDragOver={e => {
      e.preventDefault();
      setDrag(true);
    }} onDragLeave={() => setDrag(false)} onDrop={e => {
      e.preventDefault();
      setDrag(false);
      load(e.dataTransfer.files[0]);
    }} className={`rounded-none border-2 border-dashed p-12 text-center ${drag ? "border-orange-600 bg-orange-50" : "border-zinc-900 bg-white"}`}>
          <p className="mb-4 font-mono text-sm">{t("Перетащите изображение сюда")}</p>
          <button className={btnAccent} onClick={() => inputRef.current.click()}>{t("Выбрать файл")}</button>
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={e => load(e.target.files[0])} />
        </div> : <>
          <div className="flex flex-wrap gap-2">
            <button className={btnAccent} onClick={process} disabled={busy}>{busy ? t("Обработка…") : t("Удалить фон")}</button>
            <button className={btnPlain} onClick={reset}>{t("Другое изображение")}</button>
            {result && <a className={`${btnAccent} inline-block`} href={result} download="no-background.png">{t("Скачать PNG")}</a>}
          </div>
          {(busy || progress > 0) && <div>
              <div className="h-4 rounded-none border-2 border-zinc-900 bg-white">
                <div className="h-full bg-orange-600" style={{
            width: `${progress}%`
          }} />
              </div>
              <p className="mt-1 font-mono text-xs">{progress}%</p>
            </div>}
          <div className="grid gap-4 md:grid-cols-2">
            <figure>
              <figcaption className="mb-1 font-mono text-xs font-bold">{t("До")}</figcaption>
              <div className="rounded-none border-2 border-zinc-900 bg-white p-2"><img src={src} alt={t("Исходное изображение")} className="mx-auto max-h-96 object-contain" /></div>
            </figure>
            <figure>
              <figcaption className="mb-1 font-mono text-xs font-bold">{t("После")}</figcaption>
              <div className="flex min-h-48 items-center justify-center rounded-none border-2 border-zinc-900 bg-[conic-gradient(#e4e4e7_25%,#fff_0_50%,#e4e4e7_0_75%,#fff_0)] [background-size:16px_16px] p-2">
                {result ? <img src={result} alt={t("Результат")} className="max-h-96 object-contain" /> : <span className="bg-white px-2 font-mono text-xs">{t("Результат появится здесь")}</span>}
              </div>
            </figure>
          </div>
        </>}
      {error && <div role="alert" className="rounded-none border-2 border-red-700 bg-red-50 p-3 font-mono text-sm text-red-800">{error}</div>}
    </div>;
}
const errBox = "rounded-none border-2 border-red-700 bg-red-50 p-3 font-mono text-sm text-red-800";
function CopyBtn({
  text,
  label = "Скопировать результат"
}) {
  const t = useT();
  const [ok, setOk] = useState(false);
  const copy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setOk(true);
      setTimeout(() => setOk(false), 1500);
    } catch {/* ignore */}
  };
  return <button className={btnPlain} onClick={copy} disabled={!text}>{ok ? t("Скопировано") : t(label)}</button>;
}

/* ---------- 4. Счётчик символов ---------- */
function CounterTool() {
  const t = useT();
  const [text, setText] = useState("");
  const stats = [[t("Символы"), text.length], [t("Без пробелов"), text.replace(/\s/g, "").length], [t("Слова"), (text.match(/\S+/g) || []).length], [t("Строки"), text ? text.split(/\r\n|\r|\n/).length : 0], [t("Абзацы"), text.split(/\n\s*\n/).filter(p => p.trim()).length]];
  return <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {stats.map(([k, v]) => <div key={k} className="rounded-none border-2 border-zinc-900 bg-zinc-50 p-3">
            <div className="font-mono text-xs">{k}</div>
            <div className="font-mono text-2xl font-bold text-zinc-900">{v}</div>
          </div>)}
      </div>
      <textarea className={`${field} h-80 resize-none`} value={text} onChange={e => setText(e.target.value)} placeholder={t("Вставьте или введите текст")} />
      <button className={btnPlain} onClick={() => setText("")}>{t("Очистить")}</button>
    </div>;
}

/* ---------- 5. Генератор паролей ---------- */
const SETS = {
  upper: "ABCDEFGHJKLMNPQRSTUVWXYZ",
  lower: "abcdefghijkmnpqrstuvwxyz",
  digits: "23456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?"
};
const SET_LABELS = {
  upper: "A–Z",
  lower: "a–z",
  digits: "0–9",
  symbols: "!@#$"
};
function makePassword(len, opts) {
  const active = Object.keys(SETS).filter(k => opts[k]);
  if (!active.length) return "";
  const all = active.map(k => SETS[k]).join("");
  const rnd = n => {
    const a = new Uint32Array(1);
    const max = Math.floor(0x100000000 / n) * n;
    do {
      crypto.getRandomValues(a);
    } while (a[0] >= max);
    return a[0] % n;
  };
  for (let t = 0; t < 100; t++) {
    let p = "";
    for (let i = 0; i < len; i++) p += all[rnd(all.length)];
    if (len < active.length || active.every(k => [...p].some(c => SETS[k].includes(c)))) return p;
  }
  return "";
}
function PasswordTool() {
  const t = useT();
  const [len, setLen] = useState(16);
  const [opts, setOpts] = useState({
    upper: true,
    lower: true,
    digits: true,
    symbols: true
  });
  const [pass, setPass] = useState("");
  const gen = () => setPass(makePassword(len, opts));
  useEffect(gen, [len, opts]); // eslint-disable-line react-hooks/exhaustive-deps
  const none = !Object.values(opts).some(Boolean);
  return <div className="space-y-4">
      <div className="rounded-none border-2 border-zinc-900 bg-zinc-50 p-4 font-mono text-lg break-all min-h-16">{pass || "—"}</div>
      <div className="flex flex-wrap gap-2">
        <button className={btnAccent} onClick={gen} disabled={none}>{t("Сгенерировать")}</button>
        <CopyBtn text={pass} label={t("Скопировать")} />
      </div>
      {none && <div role="alert" className={errBox}>{t("Выберите хотя бы один набор символов.")}</div>}
      <div>
        <label className="mb-1 block font-mono text-xs font-bold">{t("Длина:")} {len}</label>
        <input type="range" min="8" max="64" value={len} onChange={e => setLen(+e.target.value)} className="w-full accent-orange-600" />
      </div>
      <div className="flex flex-wrap gap-2">
        {Object.keys(SETS).map(k => <label key={k} className={`${btn} cursor-pointer select-none ${opts[k] ? "border-orange-600 bg-orange-600 text-white" : "bg-white text-zinc-900"}`}>
            <input type="checkbox" className="hidden" checked={opts[k]} onChange={() => setOpts({
          ...opts,
          [k]: !opts[k]
        })} />
            {SET_LABELS[k]}
          </label>)}
      </div>
      <p className="text-xs text-zinc-600">{t("Похожие символы (0/O, 1/l/I) исключены. Пароль не покидает браузер.")}</p>
    </div>;
}

/* ---------- 6. Base64 ---------- */
const toB64 = str => {
  let bin = "";
  new TextEncoder().encode(str).forEach(b => bin += String.fromCharCode(b));
  return btoa(bin);
};
const fromB64 = str => new TextDecoder("utf-8", {
  fatal: true
}).decode(Uint8Array.from(atob(str.trim()), c => c.charCodeAt(0)));
function Base64Tool() {
  const t = useT();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const run = (fn, msg) => {
    try {
      setOutput(fn(input));
      setError("");
    } catch {
      setOutput("");
      setError(msg);
    }
  };
  return <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button className={btnAccent} onClick={() => run(toB64, t("Не удалось закодировать текст."))}>{t("Кодировать")}</button>
        <button className={btnAccent} onClick={() => run(fromB64, t("Некорректная строка Base64."))}>{t("Декодировать")}</button>
        <button className={btnPlain} onClick={() => {
        setInput("");
        setOutput("");
        setError("");
      }}>{t("Очистить")}</button>
        <CopyBtn text={output} />
      </div>
      {error && <div role="alert" className={errBox}>{error}</div>}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block font-mono text-xs font-bold">Input</label>
          <textarea className={`${field} h-72 resize-none`} value={input} onChange={e => setInput(e.target.value)} spellCheck={false} />
        </div>
        <div>
          <label className="mb-1 block font-mono text-xs font-bold">Output</label>
          <textarea className={`${field} h-72 resize-none bg-zinc-50`} value={output} readOnly />
        </div>
      </div>
    </div>;
}

/* ---------- 7–8. Сжатие и конвертер изображений ---------- */
const EXT = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp"
};
const fmtSize = b => { const en = getLocale() === "en-US"; return b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} ${en ? "KB" : "КБ"}` : `${(b / 1024 / 1024).toFixed(2)} ${en ? "MB" : "МБ"}`; };
function ImageTool({
  mode
}) {
  const t = useT();
  const compress = mode === "compress";
  const formats = compress ? [["image/jpeg", "JPG"], ["image/webp", "WebP"]] : [["image/png", "PNG"], ["image/jpeg", "JPG"], ["image/webp", "WebP"]];
  const [file, setFile] = useState(null);
  const [src, setSrc] = useState(null);
  const [fmt, setFmt] = useState(compress ? "image/jpeg" : "image/webp");
  const [quality, setQuality] = useState(75);
  const [out, setOut] = useState(null);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const inputRef = useRef(null);
  const load = f => {
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError(t("Нужен файл изображения (PNG, JPG, WebP)."));
      return;
    }
    setError("");
    setOut(null);
    setFile(f);
    setSrc(URL.createObjectURL(f));
  };
  const run = () => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext("2d");
      if (fmt === "image/jpeg") {
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, c.width, c.height);
      }
      ctx.drawImage(img, 0, 0);
      c.toBlob(b => {
        if (!b || b.type !== fmt) {
          setError(t("Ваш браузер не поддерживает этот формат."));
          return;
        }
        setError("");
        setOut({
          url: URL.createObjectURL(b),
          size: b.size
        });
      }, fmt, quality / 100);
    };
    img.onerror = () => setError(t("Не удалось прочитать изображение."));
    img.src = src;
  };
  const reset = () => {
    setFile(null);
    setSrc(null);
    setOut(null);
    setError("");
  };
  const name = file ? file.name.replace(/\.[^.]+$/, "") + (compress ? "-compressed." : ".") + EXT[fmt] : "";
  const saved = out && file ? Math.round((1 - out.size / file.size) * 100) : 0;
  if (!src) {
    return <div className="space-y-4">
        <div onDragOver={e => {
        e.preventDefault();
        setDrag(true);
      }} onDragLeave={() => setDrag(false)} onDrop={e => {
        e.preventDefault();
        setDrag(false);
        load(e.dataTransfer.files[0]);
      }} className={`rounded-none border-2 border-dashed p-12 text-center ${drag ? "border-orange-600 bg-orange-50" : "border-zinc-900 bg-white"}`}>
          <p className="mb-4 font-mono text-sm">{t("Перетащите изображение сюда")}</p>
          <button className={btnAccent} onClick={() => inputRef.current.click()}>{t("Выбрать файл")}</button>
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={e => load(e.target.files[0])} />
        </div>
        {error && <div role="alert" className={errBox}>{error}</div>}
      </div>;
  }
  return <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {formats.map(([v, l]) => <button key={v} onClick={() => {
        setFmt(v);
        setOut(null);
      }} className={`${btn} ${fmt === v ? "border-orange-600 bg-orange-600 text-white" : "bg-white text-zinc-900 hover:border-orange-600"}`}>{l}</button>)}
        <button className={btnAccent} onClick={run}>{compress ? t("Сжать") : t("Конвертировать")}</button>
        {out && <a className={`${btnPlain} inline-block`} href={out.url} download={name}>{t("Скачать")}</a>}
        <button className={btnPlain} onClick={reset}>{t("Другое изображение")}</button>
      </div>
      {fmt !== "image/png" && <div>
          <label className="mb-1 block font-mono text-xs font-bold">{t("Качество:")} {quality}%</label>
          <input type="range" min="10" max="100" value={quality} onChange={e => {
        setQuality(+e.target.value);
        setOut(null);
      }} className="w-full max-w-sm accent-orange-600" />
        </div>}
      {error && <div role="alert" className={errBox}>{error}</div>}
      <div className="grid gap-4 md:grid-cols-2">
        <figure>
          <figcaption className="mb-1 font-mono text-xs font-bold">{t("Исходник ·")} {fmtSize(file.size)}</figcaption>
          <div className="rounded-none border-2 border-zinc-900 bg-white p-2"><img src={src} alt={t("Исходное изображение")} className="mx-auto max-h-80 object-contain" /></div>
        </figure>
        <figure>
          <figcaption className="mb-1 font-mono text-xs font-bold"> {t("Результат")}{out ? ` · ${fmtSize(out.size)}${compress ? saved > 0 ? ` · −${saved}%` : t("· файл не уменьшился") : ""}` : ""}
          </figcaption>
          <div className="flex min-h-48 items-center justify-center rounded-none border-2 border-zinc-900 bg-white p-2">
            {out ? <img src={out.url} alt={t("Результат")} className="max-h-80 object-contain" /> : <span className="font-mono text-xs">{t("Нажмите «")}{compress ? t("Сжать") : t("Конвертировать")}»</span>}
          </div>
        </figure>
      </div>
    </div>;
}
const CompressTool = () => <ImageTool mode="compress" />;
const ConvertTool = () => <ImageTool mode="convert" />;

/* ---------- 9. Универсальный текстовый преобразователь (URL, регистр) ---------- */
function TextOpsTool({
  ops
}) {
  const t = useT();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const run = fn => {
    try {
      setOutput(fn(input));
      setError("");
    } catch {
      setOutput("");
      setError(t("Не удалось преобразовать. Проверьте входные данные."));
    }
  };
  return <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {ops.map(([label, fn]) => <button key={label} className={btnAccent} onClick={() => run(fn)}>{t(label)}</button>)}
        <button className={btnPlain} onClick={() => {
        setInput("");
        setOutput("");
        setError("");
      }}>{t("Очистить")}</button>
        <CopyBtn text={output} />
      </div>
      {error && <div role="alert" className={errBox}>{error}</div>}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block font-mono text-xs font-bold">Input</label>
          <textarea className={`${field} h-72 resize-none`} value={input} onChange={e => setInput(e.target.value)} spellCheck={false} />
        </div>
        <div>
          <label className="mb-1 block font-mono text-xs font-bold">Output</label>
          <textarea className={`${field} h-72 resize-none bg-zinc-50`} value={output} readOnly />
        </div>
      </div>
    </div>;
}
const words = t => t.replace(/([a-zа-яё])([A-ZА-ЯЁ])/g, "$1 $2").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const cap = w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
const URL_OPS = [["Кодировать", t => encodeURIComponent(t)], ["Декодировать", t => decodeURIComponent(t.trim())]];
const CASE_OPS = [["ВЕРХНИЙ", t => t.toUpperCase()], ["нижний", t => t.toLowerCase()], ["Каждое Слово", t => t.toLowerCase().replace(/(^|[\s\-_(])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())], ["Как в предложении", t => t.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (m, a, b) => a + b.toUpperCase())], ["camelCase", t => words(t).map((w, i) => i ? cap(w) : w.toLowerCase()).join("")], ["snake_case", t => words(t).map(w => w.toLowerCase()).join("_")], ["kebab-case", t => words(t).map(w => w.toLowerCase()).join("-")]];
const UrlTool = () => <TextOpsTool ops={URL_OPS} />;
const CaseTool = () => <TextOpsTool ops={CASE_OPS} />;

/* ---------- 10. Конвертер цветов ---------- */
const clamp = (n, a, b) => Math.min(b, Math.max(a, Math.round(Number(n) || 0)));
const toHex = ({
  r,
  g,
  b
}) => "#" + [r, g, b].map(v => v.toString(16).padStart(2, "0")).join("").toUpperCase();
function parseHex(t) {
  let h = t.trim().replace(/^#/, "");
  if (h.length === 3) h = [...h].map(c => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16)
  };
}
function rgbToHsl({
  r,
  g,
  b
}) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d) h = max === r ? (g - b) / d % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return {
    h: Math.round((h * 60 + 360) % 360),
    s: Math.round(sat * 100),
    l: Math.round(l * 100)
  };
}
function hslToRgb({
  h,
  s,
  l
}) {
  s /= 100;
  l /= 100;
  const k = n => (n + h / 30) % 12,
    a = s * Math.min(l, 1 - l);
  const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
  return {
    r: f(0),
    g: f(8),
    b: f(4)
  };
}
function ColorTool() {
  const t = useT();
  const [rgb, setRgb] = useState({
    r: 234,
    g: 88,
    b: 12
  });
  const [hexText, setHexText] = useState("#EA580C");
  const hsl = rgbToHsl(rgb);
  const hex = toHex(rgb);
  const apply = c => {
    setRgb(c);
    setHexText(toHex(c));
  };
  const numField = (label, val, max, onChange) => <div>
      <label className="mb-1 block font-mono text-xs font-bold">{label}</label>
      <input type="number" min="0" max={max} value={val} onChange={e => onChange(clamp(e.target.value, 0, max))} className={field} />
    </div>;
  const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  return <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4">
        <div className="h-40 rounded-none border-2 border-zinc-900" style={{
        background: hex
      }} />
        <input type="color" value={hex.toLowerCase()} onChange={e => apply(parseHex(e.target.value))} className="h-10 w-full cursor-pointer rounded-none border-2 border-zinc-900 bg-white p-0" aria-label={t("Пипетка")} />
        <div className="flex flex-wrap gap-2">
          <CopyBtn text={hex} label="HEX" />
          <CopyBtn text={rgbStr} label="RGB" />
          <CopyBtn text={hslStr} label="HSL" />
        </div>
      </div>
      <div className="space-y-4">
        <div>
          <label className="mb-1 block font-mono text-xs font-bold">HEX</label>
          <input className={`${field} ${parseHex(hexText) ? "" : "border-red-700"}`} value={hexText} onChange={e => {
          setHexText(e.target.value);
          const c = parseHex(e.target.value);
          if (c) setRgb(c);
        }} onBlur={() => setHexText(hex)} spellCheck={false} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {numField("R", rgb.r, 255, v => apply({
          ...rgb,
          r: v
        }))}
          {numField("G", rgb.g, 255, v => apply({
          ...rgb,
          g: v
        }))}
          {numField("B", rgb.b, 255, v => apply({
          ...rgb,
          b: v
        }))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {numField("H", hsl.h, 360, v => apply(hslToRgb({
          ...hsl,
          h: v
        })))}
          {numField("S %", hsl.s, 100, v => apply(hslToRgb({
          ...hsl,
          s: v
        })))}
          {numField("L %", hsl.l, 100, v => apply(hslToRgb({
          ...hsl,
          l: v
        })))}
        </div>
        <p className="font-mono text-xs text-zinc-600">{rgbStr} · {hslStr}</p>
      </div>
    </div>;
}

/* ---------- 11. Unix Timestamp ---------- */
const pad = n => String(n).padStart(2, "0");
const toLocalInput = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
function TimestampTool() {
  const t = useT();
  const [ts, setTs] = useState(String(Math.floor(Date.now() / 1000)));
  const [dt, setDt] = useState(toLocalInput(new Date()));
  const n = Number(ts.trim());
  const valid = ts.trim() !== "" && Number.isFinite(n);
  const ms = Math.abs(n) >= 1e11 ? n : n * 1000; // авто: секунды или миллисекунды
  const date = valid ? new Date(ms) : null;
  const dateOk = date && !isNaN(date);
  const fromInput = dt ? new Date(dt) : null;
  const fromOk = fromInput && !isNaN(fromInput);
  const row = (k, v) => <div className="flex flex-wrap justify-between gap-2 border-b border-zinc-300 py-2 font-mono text-sm">
      <span className="font-bold">{k}</span><span className="break-all">{v}</span>
    </div>;
  return <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-4">
        <h2 className="font-mono text-sm font-bold">{t("Timestamp → дата")}</h2>
        <input className={field} value={ts} onChange={e => setTs(e.target.value)} placeholder="1700000000" spellCheck={false} />
        <button className={btnPlain} onClick={() => setTs(String(Math.floor(Date.now() / 1000)))}>{t("Сейчас")}</button>
        {ts.trim() && !dateOk && <div role="alert" className={errBox}>{t("Некорректная метка времени.")}</div>}
        {dateOk && <div>
            {row("UTC", date.toUTCString())}
            {row("ISO 8601", date.toISOString())}
            {row(t("Локальное время"), date.toLocaleString(getLocale()))}
            {row(t("Определено как"), Math.abs(n) >= 1e11 ? t("миллисекунды") : t("секунды"))}
          </div>}
      </div>
      <div className="space-y-4">
        <h2 className="font-mono text-sm font-bold">{t("Дата → timestamp")}</h2>
        <input type="datetime-local" step="1" className={field} value={dt} onChange={e => setDt(e.target.value)} />
        {fromOk ? <div>
            {row(t("Секунды"), Math.floor(fromInput.getTime() / 1000))}
            {row(t("Миллисекунды"), fromInput.getTime())}
            <div className="mt-3 flex gap-2">
              <CopyBtn text={String(Math.floor(fromInput.getTime() / 1000))} label={t("Скопировать секунды")} />
            </div>
          </div> : <div role="alert" className={errBox}>{t("Укажите дату и время.")}</div>}
      </div>
    </div>;
}

/* ---------- 12. UUID ---------- */
const uuid4 = () => crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
  const r = crypto.getRandomValues(new Uint8Array(1))[0] & 15;
  return (c === "x" ? r : r & 3 | 8).toString(16);
});
function UuidTool() {
  const t = useT();
  const [count, setCount] = useState(5);
  const [upper, setUpper] = useState(false);
  const [list, setList] = useState(() => Array.from({
    length: 5
  }, uuid4));
  const gen = () => setList(Array.from({
    length: count
  }, uuid4));
  const text = list.map(u => upper ? u.toUpperCase() : u).join("\n");
  return <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2">
        <div>
          <label className="mb-1 block font-mono text-xs font-bold">{t("Количество (1–50)")}</label>
          <input type="number" min="1" max="50" value={count} onChange={e => setCount(clamp(e.target.value, 1, 50))} className={`${field} w-32`} />
        </div>
        <button className={btnAccent} onClick={gen}>{t("Сгенерировать")}</button>
        <label className={`${btn} cursor-pointer select-none ${upper ? "border-orange-600 bg-orange-600 text-white" : "bg-white text-zinc-900"}`}>
          <input type="checkbox" className="hidden" checked={upper} onChange={() => setUpper(!upper)} /> {t("ВЕРХНИЙ РЕГИСТР")} </label>
        <CopyBtn text={text} label={t("Скопировать всё")} />
      </div>
      <textarea className={`${field} h-80 resize-none bg-zinc-50`} value={text} readOnly />
    </div>;
}

/* ================= Дополнительные инструменты ================= */
const num = v => {
  const n = Number(String(v).replace(",", "."));
  return String(v).trim() === "" || !Number.isFinite(n) ? null : n;
};
const fmtNum = r => r.toLocaleString(getLocale(), {
  maximumFractionDigits: 6
});
function loadImg(file) {
  return new Promise((res, rej) => {
    if (!file || !file.type.startsWith("image/")) return rej(new Error("Нужен файл изображения (PNG, JPG, WebP)."));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => res({
      img,
      url
    });
    img.onerror = () => rej(new Error("Не удалось прочитать изображение."));
    img.src = url;
  });
}
function DropZone({
  onFile,
  label = "Перетащите изображение сюда"
}) {
  const t = useT();
  const [drag, setDrag] = useState(false);
  const ref = useRef(null);
  return <div onDragOver={e => {
    e.preventDefault();
    setDrag(true);
  }} onDragLeave={() => setDrag(false)} onDrop={e => {
    e.preventDefault();
    setDrag(false);
    onFile(e.dataTransfer.files[0]);
  }} className={`rounded-none border-2 border-dashed p-12 text-center ${drag ? "border-orange-600 bg-orange-50" : "border-zinc-900 bg-white"}`}>
      <p className="mb-4 font-mono text-sm">{t(label)}</p>
      <button className={btnAccent} onClick={() => ref.current.click()}>{t("Выбрать файл")}</button>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={e => onFile(e.target.files[0])} />
    </div>;
}
const Toggle = ({
  on,
  onClick,
  children
}) => <button onClick={onClick} className={`${btn} ${on ? "border-orange-600 bg-orange-600 text-white" : "bg-white text-zinc-900 hover:border-orange-600"}`}>{children}</button>;

/* ---------- Изменение размера ---------- */
function ResizeTool() {
  const t = useT();
  const [info, setInfo] = useState(null);
  const [w, setW] = useState(0);
  const [h, setH] = useState(0);
  const [lock, setLock] = useState(true);
  const [mode, setMode] = useState("stretch");
  const [fmt, setFmt] = useState("image/png");
  const [out, setOut] = useState(null);
  const [error, setError] = useState("");
  const load = async f => {
    try {
      const {
        img,
        url
      } = await loadImg(f);
      setInfo({
        img,
        url,
        name: f.name,
        w: img.naturalWidth,
        h: img.naturalHeight
      });
      setW(img.naturalWidth);
      setH(img.naturalHeight);
      setOut(null);
      setError("");
    } catch (e) {
      setError(t(e.message));
    }
  };
  const chW = v => {
    const n = clamp(v, 1, 10000);
    setW(n);
    if (lock && info) setH(Math.max(1, Math.round(n * info.h / info.w)));
    setOut(null);
  };
  const chH = v => {
    const n = clamp(v, 1, 10000);
    setH(n);
    if (lock && info) setW(Math.max(1, Math.round(n * info.w / info.h)));
    setOut(null);
  };
  const preset = p => {
    chW(Math.round(info.w * p / 100));
    if (!lock) setH(Math.max(1, Math.round(info.h * p / 100)));
  };
  const apply = () => {
    if (w * h > 5e7) {
      setError(t("Слишком большой размер (максимум 50 мегапикселей)."));
      return;
    }
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    if (fmt === "image/jpeg") {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, w, h);
    }
    const {
      img
    } = info;
    if (mode === "crop") {
      const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * k,
        dh = img.naturalHeight * k;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else ctx.drawImage(img, 0, 0, w, h);
    c.toBlob(b => {
      if (!b || b.type !== fmt) {
        setError(t("Ваш браузер не поддерживает этот формат."));
        return;
      }
      setError("");
      setOut({
        url: URL.createObjectURL(b),
        size: b.size
      });
    }, fmt, 0.92);
  };
  if (!info) return <div className="space-y-4"><DropZone onFile={load} />{error && <div role="alert" className={errBox}>{error}</div>}</div>;
  const name = info.name.replace(/\.[^.]+$/, "") + `-${w}x${h}.` + EXT[fmt];
  return <div className="space-y-4">
      <p className="font-mono text-xs">{t("Исходный размер:")} {info.w} × {info.h} px</p>
      <div className="flex flex-wrap items-end gap-2">
        <div><label className="mb-1 block font-mono text-xs font-bold">{t("Ширина, px")}</label><input type="number" min="1" className={`${field} w-32`} value={w} onChange={e => chW(e.target.value)} /></div>
        <div><label className="mb-1 block font-mono text-xs font-bold">{t("Высота, px")}</label><input type="number" min="1" className={`${field} w-32`} value={h} onChange={e => chH(e.target.value)} /></div>
        <Toggle on={lock} onClick={() => setLock(!lock)}>{t("Сохранять пропорции")}</Toggle>
      </div>
      <div className="flex flex-wrap gap-2">
        {[25, 50, 75, 200].map(p => <button key={p} className={btnPlain} onClick={() => preset(p)}>{p}%</button>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <Toggle on={mode === "stretch"} onClick={() => {
        setMode("stretch");
        setOut(null);
      }}>{t("Растянуть")}</Toggle>
        <Toggle on={mode === "crop"} onClick={() => {
        setMode("crop");
        setOut(null);
      }}>{t("Обрезать по центру")}</Toggle>
        {[["image/png", "PNG"], ["image/jpeg", "JPG"], ["image/webp", "WebP"]].map(([v, l]) => <Toggle key={v} on={fmt === v} onClick={() => {
        setFmt(v);
        setOut(null);
      }}>{l}</Toggle>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <button className={btnAccent} onClick={apply}>{t("Применить")}</button>
        {out && <a className={`${btnPlain} inline-block`} href={out.url} download={name}>{t("Скачать")}</a>}
        <button className={btnPlain} onClick={() => {
        setInfo(null);
        setOut(null);
        setError("");
      }}>{t("Другое изображение")}</button>
      </div>
      {error && <div role="alert" className={errBox}>{error}</div>}
      {out && <figure>
          <figcaption className="mb-1 font-mono text-xs font-bold">{t("Результат ·")} {w} × {h} px · {fmtSize(out.size)}</figcaption>
          <div className="rounded-none border-2 border-zinc-900 bg-white p-2"><img src={out.url} alt={t("Результат")} className="mx-auto max-h-96 object-contain" /></div>
        </figure>}
    </div>;
}

/* ---------- Пипетка и палитра ---------- */
function PaletteTool() {
  const t = useT();
  const [img, setImg] = useState(null);
  const [picked, setPicked] = useState(null);
  const [palette, setPalette] = useState([]);
  const [error, setError] = useState("");
  const canvasRef = useRef(null);
  const load = async f => {
    try {
      const {
        img: i
      } = await loadImg(f);
      setImg(i);
      setPicked(null);
      setError("");
    } catch (e) {
      setError(t(e.message));
    }
  };
  useEffect(() => {
    if (!img || !canvasRef.current) return;
    const c = canvasRef.current;
    const sc = Math.min(1, 800 / img.naturalWidth);
    c.width = Math.round(img.naturalWidth * sc);
    c.height = Math.round(img.naturalHeight * sc);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const sm = document.createElement("canvas");
    sm.width = sm.height = 64;
    const sctx = sm.getContext("2d", {
      willReadFrequently: true
    });
    sctx.drawImage(img, 0, 0, 64, 64);
    const d = sctx.getImageData(0, 0, 64, 64).data;
    const buckets = {};
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue;
      const k = d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4;
      const b = buckets[k] || (buckets[k] = {
        n: 0,
        r: 0,
        g: 0,
        b: 0
      });
      b.n++;
      b.r += d[i];
      b.g += d[i + 1];
      b.b += d[i + 2];
    }
    const sorted = Object.values(buckets).sort((a, b) => b.n - a.n).map(b => ({
      r: Math.round(b.r / b.n),
      g: Math.round(b.g / b.n),
      b: Math.round(b.b / b.n)
    }));
    const chosen = [];
    for (const col of sorted) {
      if (chosen.every(x => Math.abs(x.r - col.r) + Math.abs(x.g - col.g) + Math.abs(x.b - col.b) > 60)) chosen.push(col);
      if (chosen.length === 6) break;
    }
    setPalette(chosen.map(toHex));
  }, [img]);
  const pick = e => {
    const c = canvasRef.current;
    const rect = c.getBoundingClientRect();
    const x = Math.min(c.width - 1, Math.max(0, Math.floor((e.clientX - rect.left) * c.width / rect.width)));
    const y = Math.min(c.height - 1, Math.max(0, Math.floor((e.clientY - rect.top) * c.height / rect.height)));
    const [r, g, b] = c.getContext("2d").getImageData(x, y, 1, 1).data;
    setPicked(toHex({
      r,
      g,
      b
    }));
  };
  if (!img) return <div className="space-y-4"><DropZone onFile={load} />{error && <div role="alert" className={errBox}>{error}</div>}</div>;
  const rgb = picked ? parseHex(picked) : null;
  return <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button className={btnPlain} onClick={() => setImg(null)}>{t("Другое изображение")}</button>
      </div>
      <p className="font-mono text-xs">{t("Кликните по изображению, чтобы взять цвет.")}</p>
      <div className="rounded-none border-2 border-zinc-900 bg-white p-2">
        <canvas ref={canvasRef} onClick={pick} className="mx-auto block max-w-full cursor-crosshair" />
      </div>
      {picked && <div className="flex flex-wrap items-center gap-3">
          <div className="h-12 w-12 rounded-none border-2 border-zinc-900" style={{
        background: picked
      }} />
          <span className="font-mono text-sm">{picked} · rgb({rgb.r}, {rgb.g}, {rgb.b})</span>
          <CopyBtn text={picked} label={t("Скопировать HEX")} />
        </div>}
      <div>
        <div className="mb-2 font-mono text-xs font-bold">{t("Основные цвета")}</div>
        <div className="flex flex-wrap gap-2">
          {palette.map(c => <button key={c} onClick={() => setPicked(c)} className="rounded-none border-2 border-zinc-900 bg-white p-1 hover:border-orange-600" title={t("Выбрать цвет")}>
              <div className="h-12 w-20 rounded-none" style={{
            background: c
          }} />
              <div className="font-mono text-xs">{c}</div>
            </button>)}
        </div>
      </div>
    </div>;
}

/* ---------- Image to Base64 ---------- */
function ImgBase64Tool() {
  const t = useT();
  const [data, setData] = useState(null);
  const [onlyB64, setOnlyB64] = useState(false);
  const [error, setError] = useState("");
  const load = f => {
    if (!f || !f.type.startsWith("image/")) {
      setError(t("Нужен файл изображения (PNG, JPG, WebP, SVG)."));
      return;
    }
    const fr = new FileReader();
    fr.onload = () => {
      setData({
        name: f.name,
        size: f.size,
        url: fr.result
      });
      setError("");
    };
    fr.onerror = () => setError(t("Не удалось прочитать файл."));
    fr.readAsDataURL(f);
  };
  if (!data) return <div className="space-y-4"><DropZone onFile={load} />{error && <div role="alert" className={errBox}>{error}</div>}</div>;
  const text = onlyB64 ? data.url.split(",")[1] : data.url;
  return <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Toggle on={!onlyB64} onClick={() => setOnlyB64(false)}>Data URL</Toggle>
        <Toggle on={onlyB64} onClick={() => setOnlyB64(true)}>{t("Только Base64")}</Toggle>
        <CopyBtn text={text} label={t("Скопировать")} />
        <button className={btnPlain} onClick={() => setData(null)}>{t("Другое изображение")}</button>
      </div>
      <p className="font-mono text-xs">{data.name} {t("· файл")} {fmtSize(data.size)} {t("· строка")} {fmtSize(text.length)}</p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-none border-2 border-zinc-900 bg-white p-2"><img src={data.url} alt={t("Превью")} className="mx-auto max-h-72 object-contain" /></div>
        <textarea className={`${field} h-72 resize-none bg-zinc-50`} value={text} readOnly />
      </div>
    </div>;
}

/* ---------- Транслитерация ---------- */
const CYR = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "yo",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya"
};
const LAT_DIGRAPHS = {
  shch: "щ",
  yo: "ё",
  zh: "ж",
  kh: "х",
  ts: "ц",
  ch: "ч",
  sh: "ш",
  yu: "ю",
  ya: "я"
};
const LAT_SINGLE = {
  a: "а",
  b: "б",
  v: "в",
  g: "г",
  d: "д",
  e: "е",
  z: "з",
  i: "и",
  y: "ы",
  k: "к",
  l: "л",
  m: "м",
  n: "н",
  o: "о",
  p: "п",
  r: "р",
  s: "с",
  t: "т",
  u: "у",
  f: "ф",
  h: "х",
  j: "й",
  c: "к",
  q: "к",
  w: "в",
  x: "кс"
};
const upFirst = x => x.charAt(0).toUpperCase() + x.slice(1);
const cyr2lat = t => [...t].map(ch => {
  const lo = ch.toLowerCase();
  if (!(lo in CYR)) return ch;
  const m = CYR[lo];
  return ch !== lo ? upFirst(m) : m;
}).join("");
function lat2cyr(t) {
  let out = "",
    i = 0;
  while (i < t.length) {
    let done = false;
    for (const len of [4, 2]) {
      const chunk = t.substr(i, len),
        c = LAT_DIGRAPHS[chunk.toLowerCase()];
      if (c) {
        out += chunk[0] !== chunk[0].toLowerCase() ? upFirst(c) : c;
        i += len;
        done = true;
        break;
      }
    }
    if (done) continue;
    const ch = t[i],
      c = LAT_SINGLE[ch.toLowerCase()];
    out += c ? ch !== ch.toLowerCase() ? c.toUpperCase() : c : ch;
    i++;
  }
  return out;
}
const TranslitTool = () => {
  const t = useT();
  return <TextOpsTool ops={[[t("Кириллица → латиница"), cyr2lat], [t("Латиница → кириллица"), lat2cyr]]} />;
};

/* ---------- Lorem Ipsum ---------- */
const LOREM = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum".split(" ");
const rnd = n => Math.floor(Math.random() * n);
const loremSentence = () => {
  const ws = Array.from({
    length: 8 + rnd(8)
  }, () => LOREM[rnd(LOREM.length)]);
  ws[0] = upFirst(ws[0]);
  if (ws.length > 10) ws[4 + rnd(3)] += ",";
  return ws.join(" ") + ".";
};
const FIRST_SENTENCE = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
function makeLorem(type, n) {
  if (type === "words") {
    const ws = Array.from({
      length: n
    }, () => LOREM[rnd(LOREM.length)]);
    ws[0] = "lorem";
    if (n > 1) ws[1] = "ipsum";
    return ws.join(" ");
  }
  if (type === "sentences") return [FIRST_SENTENCE, ...Array.from({
    length: n - 1
  }, loremSentence)].slice(0, n).join(" ");
  return Array.from({
    length: n
  }, (_, p) => {
    const sents = Array.from({
      length: 3 + rnd(4)
    }, loremSentence);
    if (p === 0) sents[0] = FIRST_SENTENCE;
    return sents.join(" ");
  }).join("\n\n");
}
function LoremTool() {
  const t = useT();
  const [type, setType] = useState("paragraphs");
  const [count, setCount] = useState(3);
  const [text, setText] = useState(() => makeLorem("paragraphs", 3));
  const max = type === "words" ? 1000 : 100;
  const gen = () => setText(makeLorem(type, clamp(count, 1, max)));
  return <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2">
        {[["paragraphs", t("Абзацы")], ["sentences", t("Предложения")], ["words", t("Слова")]].map(([v, l]) => <Toggle key={v} on={type === v} onClick={() => setType(v)}>{l}</Toggle>)}
        <div><label className="mb-1 block font-mono text-xs font-bold">{t("Количество (1–")}{max})</label><input type="number" min="1" max={max} className={`${field} w-32`} value={count} onChange={e => setCount(clamp(e.target.value, 1, max))} /></div>
        <button className={btnAccent} onClick={gen}>{t("Сгенерировать")}</button>
        <CopyBtn text={text} label={t("Скопировать")} />
      </div>
      <textarea className={`${field} h-80 resize-none bg-zinc-50`} value={text} readOnly />
    </div>;
}

/* ---------- Сравнение текстов ---------- */
function lcsDiff(a, b) {
  const n = a.length,
    m = b.length,
    W = m + 1;
  const dp = new Uint32Array((n + 1) * W);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i * W + j] = a[i] === b[j] ? dp[(i + 1) * W + j + 1] + 1 : Math.max(dp[(i + 1) * W + j], dp[i * W + j + 1]);
  const ops = [];
  let i = 0,
    j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      ops.push(["eq", a[i]]);
      i++;
      j++;
    } else if (dp[(i + 1) * W + j] >= dp[i * W + j + 1]) ops.push(["del", a[i++]]);else ops.push(["add", b[j++]]);
  }
  while (i < n) ops.push(["del", a[i++]]);
  while (j < m) ops.push(["add", b[j++]]);
  return ops;
}
function DiffTool() {
  const t = useT();
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [mode, setMode] = useState("lines");
  const res = useMemo(() => {
    if (!a && !b) return null;
    const split = t => mode === "lines" ? t.split(/\r?\n/) : t.split(/(\s+)/).filter(Boolean);
    const x = split(a),
      y = split(b);
    if (x.length * y.length > 4e6) return {
      big: true
    };
    const ops = lcsDiff(x, y);
    return {
      ops,
      add: ops.filter(o => o[0] === "add").length,
      del: ops.filter(o => o[0] === "del").length
    };
  }, [a, b, mode]);
  return <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Toggle on={mode === "lines"} onClick={() => setMode("lines")}>{t("По строкам")}</Toggle>
        <Toggle on={mode === "words"} onClick={() => setMode("words")}>{t("По словам")}</Toggle>
        <button className={btnPlain} onClick={() => {
        setA("");
        setB("");
      }}>{t("Очистить")}</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div><label className="mb-1 block font-mono text-xs font-bold">{t("Оригинал")}</label><textarea className={`${field} h-48 resize-none`} value={a} onChange={e => setA(e.target.value)} spellCheck={false} /></div>
        <div><label className="mb-1 block font-mono text-xs font-bold">{t("Изменённый")}</label><textarea className={`${field} h-48 resize-none`} value={b} onChange={e => setB(e.target.value)} spellCheck={false} /></div>
      </div>
      {res && res.big && <div role="alert" className={errBox}>{t("Тексты слишком большие для сравнения. Попробуйте режим «По строкам» или сократите текст.")}</div>}
      {res && res.ops && <div>
          <p className="mb-2 font-mono text-xs">{t("Добавлено:")} {res.add} {t("· Удалено:")} {res.del}</p>
          <div className="whitespace-pre-wrap break-words rounded-none border-2 border-zinc-900 bg-white p-3 font-mono text-sm">
            {mode === "lines" ? res.ops.map(([t, v], i) => <div key={i} className={t === "add" ? "bg-green-200" : t === "del" ? "bg-red-200 line-through" : ""}>{t === "add" ? "+ " : t === "del" ? "- " : "  "}{v}</div>) : res.ops.map(([t, v], i) => <span key={i} className={t === "add" ? "bg-green-200" : t === "del" ? "bg-red-200 line-through" : ""}>{v}</span>)}
          </div>
        </div>}
    </div>;
}

/* ---------- Хеши ---------- */
const ALGS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];
const bufHex = buf => [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, "0")).join("");
async function hashAll(buf) {
  if (!window.crypto || !crypto.subtle) throw new Error("no subtle");
  const r = {};
  for (const a of ALGS) r[a] = bufHex(await crypto.subtle.digest(a, buf));
  return r;
}
function HashTool() {
  const t = useT();
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [hashes, setHashes] = useState({});
  const [error, setError] = useState("");
  useEffect(() => {
    if (fileName) return;
    let dead = false;
    hashAll(new TextEncoder().encode(text)).then(r => {
      if (!dead) {
        setHashes(r);
        setError("");
      }
    }).catch(() => {
      if (!dead) setError(t("Хеширование недоступно: нужен безопасный контекст (https или localhost)."));
    });
    return () => {
      dead = true;
    };
  }, [text, fileName]);
  const onFile = async f => {
    if (!f) return;
    if (f.size > 200 * 1024 * 1024) {
      setError(t("Файл слишком большой (максимум 200 МБ)."));
      return;
    }
    try {
      setFileName(f.name);
      setHashes(await hashAll(await f.arrayBuffer()));
      setError("");
    } catch {
      setError(t("Не удалось вычислить хеш файла."));
    }
  };
  return <div className="space-y-4">
      <textarea className={`${field} h-40 resize-none`} value={text} onChange={e => {
      setFileName("");
      setText(e.target.value);
    }} placeholder={t("Введите текст или выберите файл")} spellCheck={false} />
      <div className="flex flex-wrap items-center gap-2">
        <label className={`${btnPlain} cursor-pointer`}>{t("Выбрать файл")}<input type="file" className="hidden" onChange={e => onFile(e.target.files[0])} /></label>
        {fileName && <span className="font-mono text-xs">{t("Файл:")} {fileName}</span>}
        <button className={btnPlain} onClick={() => {
        setFileName("");
        setText("");
      }}>{t("Очистить")}</button>
      </div>
      {error && <div role="alert" className={errBox}>{error}</div>}
      <div className="space-y-2">
        {ALGS.map(a => <div key={a} className="rounded-none border-2 border-zinc-900 bg-zinc-50 p-3">
            <div className="mb-1 flex items-center justify-between gap-2"><span className="font-mono text-xs font-bold">{a}</span><CopyBtn text={hashes[a]} label={t("Копировать")} /></div>
            <div className="break-all font-mono text-xs">{hashes[a] || "—"}</div>
          </div>)}
      </div>
    </div>;
}

/* ---------- Regex Tester ---------- */
function RegexTool() {
  const t = useT();
  const [pattern, setPattern] = useState("\\b\\w+@\\w+\\.\\w+\\b");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState(t("Пишите на hello@example.com или support@site.org"));
  const res = useMemo(() => {
    if (!pattern) return {
      matches: []
    };
    try {
      const re = new RegExp(pattern, flags.includes("g") ? flags : flags + "g");
      const matches = [];
      for (const m of text.matchAll(re)) {
        matches.push(m);
        if (matches.length >= 500) break;
      }
      return {
        matches
      };
    } catch (e) {
      return {
        error: e.message
      };
    }
  }, [pattern, flags, text]);
  const parts = [];
  if (res.matches) {
    let last = 0;
    res.matches.forEach((m, i) => {
      if (m[0] === "") return;
      parts.push(text.slice(last, m.index));
      parts.push(<mark key={i} className="rounded-none bg-orange-300 text-zinc-900">{m[0]}</mark>);
      last = m.index + m[0].length;
    });
    parts.push(text.slice(last));
  }
  return <div className="space-y-4">
      <div className="flex gap-2">
        <div className="flex-1"><label className="mb-1 block font-mono text-xs font-bold">{t("Выражение")}</label><input className={`${field} ${res.error ? "border-red-700" : ""}`} value={pattern} onChange={e => setPattern(e.target.value)} spellCheck={false} /></div>
        <div className="w-28"><label className="mb-1 block font-mono text-xs font-bold">{t("Флаги")}</label><input className={field} value={flags} onChange={e => setFlags(e.target.value.replace(/[^dgimsuvy]/g, ""))} spellCheck={false} /></div>
      </div>
      {res.error && <div role="alert" className={errBox}>{res.error}</div>}
      <div><label className="mb-1 block font-mono text-xs font-bold">{t("Текст")}</label><textarea className={`${field} h-40 resize-none`} value={text} onChange={e => setText(e.target.value)} spellCheck={false} /></div>
      {res.matches && <>
          <div>
            <div className="mb-1 font-mono text-xs font-bold">{t("Совпадений:")} {res.matches.length}{res.matches.length >= 500 ? "+" : ""}</div>
            <div className="whitespace-pre-wrap break-words rounded-none border-2 border-zinc-900 bg-white p-3 font-mono text-sm">{parts}</div>
          </div>
          {res.matches.length > 0 && <div className="space-y-1 font-mono text-xs">
              {res.matches.slice(0, 20).map((m, i) => <div key={i} className="border-b border-zinc-300 py-1">#{i + 1} «{m[0]}{t("» · позиция")} {m.index}{m.length > 1 ? t("· группы:") + m.slice(1).map(g => g === undefined ? "—" : `«${g}»`).join(", ") : ""}</div>)}
            </div>}
        </>}
    </div>;
}

/* ---------- JWT Decoder ---------- */
const b64u = x => fromB64(x.replace(/-/g, "+").replace(/_/g, "/"));
function JwtTool() {
  const t = useT();
  const [token, setToken] = useState("");
  const res = useMemo(() => {
    const tk = token.trim();
    if (!tk) return null;
    const p = tk.split(".");
    if (p.length !== 3) return {
      error: t("Токен должен состоять из трёх частей, разделённых точками.")
    };
    try {
      return {
        header: JSON.parse(b64u(p[0])),
        payload: JSON.parse(b64u(p[1]))
      };
    } catch {
      return {
        error: t("Не удалось декодировать токен. Проверьте, что это корректный JWT.")
      };
    }
  }, [token]);
  const claims = res && res.payload ? ["iat", "nbf", "exp"].filter(k => typeof res.payload[k] === "number") : [];
  const expired = res && res.payload && typeof res.payload.exp === "number" ? res.payload.exp * 1000 < Date.now() : null;
  return <div className="space-y-4">
      <textarea className={`${field} h-32 resize-none`} value={token} onChange={e => setToken(e.target.value)} placeholder={t("Вставьте JWT (eyJ...)")} spellCheck={false} />
      <p className="text-xs text-zinc-600">{t("Подпись не проверяется. Токен обрабатывается только в вашем браузере.")}</p>
      {res && res.error && <div role="alert" className={errBox}>{res.error}</div>}
      {res && res.header && <div className="space-y-4">
          {expired !== null && <div className={`rounded-none border-2 p-3 font-mono text-sm ${expired ? "border-red-700 bg-red-50 text-red-800" : "border-zinc-900 bg-zinc-50"}`}>{expired ? t("Срок действия токена истёк") : t("Срок действия не истёк")}</div>}
          <div><div className="mb-1 font-mono text-xs font-bold">Header</div><pre className="overflow-x-auto rounded-none border-2 border-zinc-900 bg-zinc-50 p-3 font-mono text-xs">{JSON.stringify(res.header, null, 2)}</pre></div>
          <div><div className="mb-1 font-mono text-xs font-bold">Payload</div><pre className="overflow-x-auto rounded-none border-2 border-zinc-900 bg-zinc-50 p-3 font-mono text-xs">{JSON.stringify(res.payload, null, 2)}</pre></div>
          {claims.length > 0 && <div className="font-mono text-xs">
              {claims.map(k => <div key={k} className="border-b border-zinc-300 py-1"><b>{k}</b>: {new Date(res.payload[k] * 1000).toLocaleString(getLocale())}</div>)}
            </div>}
        </div>}
    </div>;
}

/* ---------- Калькулятор процентов ---------- */
function PctCard({
  title,
  la,
  lb,
  calc,
  suffix = ""
}) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const x = num(a),
    y = num(b);
  const r = x !== null && y !== null ? calc(x, y) : null;
  return <div className="rounded-none border-2 border-zinc-900 bg-white p-4">
      <h3 className="mb-3 font-mono text-sm font-bold">{title}</h3>
      <div className="grid grid-cols-2 gap-2">
        <div><label className="mb-1 block font-mono text-xs">{la}</label><input className={field} inputMode="decimal" value={a} onChange={e => setA(e.target.value)} /></div>
        <div><label className="mb-1 block font-mono text-xs">{lb}</label><input className={field} inputMode="decimal" value={b} onChange={e => setB(e.target.value)} /></div>
      </div>
      <div className="mt-3 font-mono text-xl font-bold">{r === null || !Number.isFinite(r) ? "—" : fmtNum(r) + suffix}</div>
    </div>;
}
function PercentTool() {
  const t = useT();
  return <div className="grid gap-4 md:grid-cols-2">
      <PctCard title={t("Сколько составляет X% от Y")} la="X, %" lb="Y" calc={(x, y) => x * y / 100} />
      <PctCard title={t("Сколько % составляет X от Y")} la="X" lb="Y" calc={(x, y) => y === 0 ? null : x / y * 100} suffix=" %" />
      <PctCard title={t("Изменение от X до Y, в %")} la={t("X (было)")} lb={t("Y (стало)")} calc={(x, y) => x === 0 ? null : (y - x) / x * 100} suffix=" %" />
      <PctCard title={t("Прибавить X% к Y")} la="X, %" lb="Y" calc={(x, y) => y * (1 + x / 100)} />
      <PctCard title={t("Вычесть X% из Y")} la="X, %" lb="Y" calc={(x, y) => y * (1 - x / 100)} />
    </div>;
}

/* ---------- Конвертер единиц ---------- */
const UNIT_DATA = {
  "Длина": {
    "мм": 0.001,
    "см": 0.01,
    "м": 1,
    "км": 1000,
    "дюйм": 0.0254,
    "фут": 0.3048,
    "ярд": 0.9144,
    "миля": 1609.344
  },
  "Масса": {
    "г": 0.001,
    "кг": 1,
    "т": 1000,
    "унция": 0.028349523125,
    "фунт": 0.45359237
  },
  "Площадь": {
    "см²": 1e-4,
    "м²": 1,
    "га": 1e4,
    "км²": 1e6,
    "фут²": 0.09290304,
    "акр": 4046.8564224
  },
  "Объём": {
    "мл": 0.001,
    "л": 1,
    "м³": 1000,
    "галлон США": 3.785411784,
    "пинта США": 0.473176473
  },
  "Данные": {
    "Б": 1,
    "КБ": 1024,
    "МБ": 1024 ** 2,
    "ГБ": 1024 ** 3,
    "ТБ": 1024 ** 4
  }
};
const TEMP = {
  "°C": [v => v, c => c],
  "°F": [v => (v - 32) * 5 / 9, c => c * 9 / 5 + 32],
  "K": [v => v - 273.15, c => c + 273.15]
};
const unitList = cat => Object.keys(cat === "Температура" ? TEMP : UNIT_DATA[cat]);
const convertUnit = (cat, v, from, to) => cat === "Температура" ? TEMP[to][1](TEMP[from][0](v)) : v * UNIT_DATA[cat][from] / UNIT_DATA[cat][to];
const fmtUnit = r => Number(r.toPrecision(10)).toLocaleString(getLocale(), {
  maximumFractionDigits: 8
});
function UnitsTool() {
  const t = useT();
  const cats = [...Object.keys(UNIT_DATA), "Температура"];
  const [cat, setCat] = useState("Длина");
  const [val, setVal] = useState("1");
  const [from, setFrom] = useState("м");
  const [to, setTo] = useState("км");
  const units = unitList(cat);
  const pickCat = c => {
    const u = unitList(c);
    setCat(c);
    setFrom(u[0]);
    setTo(u[1]);
  };
  const v = num(val);
  const sel = (value, set) => <select value={value} onChange={e => set(e.target.value)} className={field}>{units.map(u => <option key={u} value={u}>{t(u)}</option>)}</select>;
  return <div className="space-y-4">
      <div className="flex flex-wrap gap-2">{cats.map(c => <Toggle key={c} on={cat === c} onClick={() => pickCat(c)}>{t(c)}</Toggle>)}</div>
      <div className="grid items-end gap-2 sm:grid-cols-[1fr_1fr_auto_1fr]">
        <div><label className="mb-1 block font-mono text-xs font-bold">{t("Значение")}</label><input className={field} inputMode="decimal" value={val} onChange={e => setVal(e.target.value)} /></div>
        <div><label className="mb-1 block font-mono text-xs font-bold">{t("Из")}</label>{sel(from, setFrom)}</div>
        <button className={btnPlain} onClick={() => {
        setFrom(to);
        setTo(from);
      }} aria-label={t("Поменять местами")}>⇄</button>
        <div><label className="mb-1 block font-mono text-xs font-bold">{t("В")}</label>{sel(to, setTo)}</div>
      </div>
      <div className="rounded-none border-2 border-orange-600 bg-white p-4 font-mono text-2xl font-bold">{v === null ? "—" : `${fmtUnit(convertUnit(cat, v, from, to))} ${t(to)}`}</div>
      {v !== null && <div className="grid gap-x-6 sm:grid-cols-2">
          {units.map(u => <div key={u} className="flex justify-between border-b border-zinc-300 py-1 font-mono text-xs"><span>{t(u)}</span><span>{fmtUnit(convertUnit(cat, v, from, u))}</span></div>)}
        </div>}
    </div>;
}

/* ---------- Таймер и секундомер ---------- */
const clock = ms => {
  const t = Math.max(0, Math.floor(ms / 10));
  return `${pad(Math.floor(t / 6000))}:${pad(Math.floor(t / 100) % 60)}.${pad(t % 100)}`;
};
function Stopwatch() {
  const t = useT();
  const [el, setEl] = useState(0);
  const [run, setRun] = useState(false);
  const [laps, setLaps] = useState([]);
  const base = useRef(0),
    t0 = useRef(0);
  useEffect(() => {
    if (!run) return;
    t0.current = Date.now();
    const id = setInterval(() => setEl(base.current + Date.now() - t0.current), 30);
    return () => clearInterval(id);
  }, [run]);
  const toggle = () => {
    if (run) {
      base.current += Date.now() - t0.current;
      setEl(base.current);
    }
    setRun(!run);
  };
  const reset = () => {
    base.current = 0;
    setEl(0);
    setRun(false);
    setLaps([]);
  };
  return <div className="space-y-4">
      <div className="rounded-none border-2 border-zinc-900 bg-zinc-50 p-6 text-center font-mono text-5xl font-bold">{clock(el)}</div>
      <div className="flex flex-wrap gap-2">
        <button className={btnAccent} onClick={toggle}>{run ? t("Стоп") : t("Старт")}</button>
        <button className={btnPlain} onClick={() => setLaps(l => [el, ...l])} disabled={!run}>{t("Круг")}</button>
        <button className={btnPlain} onClick={reset}>{t("Сброс")}</button>
      </div>
      {laps.length > 0 && <div className="font-mono text-sm">
          {laps.map((l, i) => <div key={i} className="flex justify-between border-b border-zinc-300 py-1"><span>{t("Круг")} {laps.length - i}</span><span>{clock(l)}</span></div>)}
        </div>}
    </div>;
}
function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    o.connect(ctx.destination);
    o.frequency.value = 880;
    o.start();
    setTimeout(() => {
      o.stop();
      ctx.close();
    }, 700);
  } catch {/* звук недоступен */}
}
function Countdown() {
  const t = useT();
  const [min, setMin] = useState(5);
  const [sec, setSec] = useState(0);
  const [left, setLeft] = useState(300000);
  const [run, setRun] = useState(false);
  const [done, setDone] = useState(false);
  const end = useRef(0);
  useEffect(() => {
    if (!run) return;
    const id = setInterval(() => {
      const r = end.current - Date.now();
      if (r <= 0) {
        setLeft(0);
        setRun(false);
        setDone(true);
        beep();
      } else setLeft(r);
    }, 50);
    return () => clearInterval(id);
  }, [run]);
  const total = (min * 60 + sec) * 1000;
  const start = () => {
    if (left <= 0) return;
    end.current = Date.now() + left;
    setDone(false);
    setRun(true);
  };
  const pause = () => {
    setLeft(Math.max(0, end.current - Date.now()));
    setRun(false);
  };
  const reset = () => {
    setRun(false);
    setLeft(total);
    setDone(false);
  };
  const edit = (m, s) => {
    setMin(m);
    setSec(s);
    setLeft((m * 60 + s) * 1000);
    setDone(false);
  };
  const secs = Math.ceil(left / 1000);
  return <div className="space-y-4">
      <div className={`rounded-none border-2 p-6 text-center font-mono text-5xl font-bold ${done ? "border-orange-600 bg-orange-600 text-white" : "border-zinc-900 bg-zinc-50"}`}>
        {pad(Math.floor(secs / 60))}:{pad(secs % 60)}
      </div>
      {done && <div role="status" className="font-mono text-sm font-bold">{t("Время вышло")}</div>}
      <div className="flex flex-wrap items-end gap-2">
        <div><label className="mb-1 block font-mono text-xs font-bold">{t("Минуты")}</label><input type="number" min="0" max="999" className={`${field} w-28`} value={min} disabled={run} onChange={e => edit(clamp(e.target.value, 0, 999), sec)} /></div>
        <div><label className="mb-1 block font-mono text-xs font-bold">{t("Секунды")}</label><input type="number" min="0" max="59" className={`${field} w-28`} value={sec} disabled={run} onChange={e => edit(min, clamp(e.target.value, 0, 59))} /></div>
        <button className={btnAccent} onClick={run ? pause : start}>{run ? t("Пауза") : t("Старт")}</button>
        <button className={btnPlain} onClick={reset}>{t("Сброс")}</button>
      </div>
    </div>;
}
function TimerTool() {
  const t = useT();
  const [mode, setMode] = useState("stopwatch");
  return <div className="space-y-6">
      <div className="flex gap-2">
        <Toggle on={mode === "stopwatch"} onClick={() => setMode("stopwatch")}>{t("Секундомер")}</Toggle>
        <Toggle on={mode === "timer"} onClick={() => setMode("timer")}>{t("Таймер")}</Toggle>
      </div>
      {mode === "stopwatch" ? <Stopwatch /> : <Countdown />}
    </div>;
}
export const TOOL_COMPONENTS = {
  json: JsonTool, qr: QrTool, bg: BgTool, counter: CounterTool, password: PasswordTool,
  base64: Base64Tool, compress: CompressTool, convert: ConvertTool, color: ColorTool,
  timestamp: TimestampTool, url: UrlTool, uuid: UuidTool, case: CaseTool, resize: ResizeTool,
  palette: PaletteTool, imgb64: ImgBase64Tool, translit: TranslitTool, lorem: LoremTool,
  diff: DiffTool, hash: HashTool, regex: RegexTool, jwt: JwtTool, percent: PercentTool,
  units: UnitsTool, timer: TimerTool,
};
