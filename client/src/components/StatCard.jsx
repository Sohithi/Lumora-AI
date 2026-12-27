
function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-violet-400/10 bg-gradient-to-br from-[#151528] to-[#10101e] p-5 shadow-[0_8px_30px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:shadow-[0_12px_35px_rgba(139,92,246,0.12)]">

      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-violet-500/10 blur-3xl transition-all duration-300 group-hover:bg-violet-500/20" />

      <div className="relative flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-400">
          {title}
        </p>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-400/20 bg-gradient-to-br from-violet-500/20 to-purple-600/10 shadow-[0_0_18px_rgba(139,92,246,0.08)] transition-all duration-300 group-hover:shadow-[0_0_20px_rgba(139,92,246,0.2)]">
          <Icon className="text-violet-300" size={21} />
        </div>
      </div>

      <h3 className="relative mt-5 text-3xl font-bold tracking-tight text-white">
        {value}
      </h3>

      <p className="relative mt-2 text-xs leading-5 text-slate-500">
        {subtitle}
      </p>

      <div className="absolute bottom-0 left-5 right-5 h-px bg-gradient-to-r from-transparent via-violet-400/20 to-transparent" />
    </div>
  );
}

export default StatCard;
