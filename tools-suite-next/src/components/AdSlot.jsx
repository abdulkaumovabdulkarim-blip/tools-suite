export default function AdSlot({ className = "", label }) {
  return (
    <div className={`flex items-center justify-center rounded-none border border-dashed border-zinc-400 bg-zinc-200/50 font-mono text-xs text-zinc-500 ${className}`}>
      {label}
    </div>
  );
}
