/**
 * Company logo: the gear-and-chart mark (public/logo-mark.png) with the name set like the
 * original lockup (navy, monospace). The mark sits on a white tile so it stays visible in dark mode.
 */
export default function Logo({ size = 'md', sub }: { size?: 'sm' | 'md'; sub?: string }) {
  const tile = size === 'sm' ? 'h-9 w-11' : 'h-10 w-12';
  return (
    <span className="flex items-center gap-2.5">
      <span className={`flex shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-mat-1 ring-1 ring-black/5 ${tile}`}>
        <img src="/logo-mark.png" alt="" width={72} height={51} className="h-full w-full object-contain" />
      </span>
      <span className="leading-tight">
        <span className="block font-mono text-[15px] font-semibold tracking-tight text-[#000066] dark:text-white">
          Stratascend <span className="text-primary dark:text-indigo-300">Analytics</span>
        </span>
        {sub && <span className="block text-[11px] text-ink-faint">{sub}</span>}
      </span>
    </span>
  );
}
