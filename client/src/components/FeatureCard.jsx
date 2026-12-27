
function FeatureCard({ icon: Icon, title, description }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-violet-400/10 bg-gradient-to-br from-[#161629] to-[#10101e] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:shadow-[0_12px_35px_rgba(139,92,246,0.13)]">

      {/* Ambient glow */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-violet-500/10 blur-3xl transition-all duration-300 group-hover:bg-violet-500/20" />

      {/* Icon */}
      <div className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-violet-400/20 bg-gradient-to-br from-violet-500/20 to-purple-600/10 shadow-[0_0_18px_rgba(139,92,246,0.08)] transition-all duration-300 group-hover:border-violet-400/40 group-hover:from-violet-500 group-hover:to-purple-600 group-hover:shadow-[0_0_22px_rgba(139,92,246,0.25)]">
        <Icon
          size={25}
          className="text-violet-300 transition-colors duration-300 group-hover:text-white"
        />
      </div>

      {/* Content */}
      <h4 className="relative mt-5 font-bold tracking-wide text-slate-100 transition-colors group-hover:text-violet-200">
        {title}
      </h4>

      <p className="relative mt-2 text-sm leading-6 text-slate-400 transition-colors group-hover:text-slate-300">
        {description}
      </p>

      {/* Bottom accent */}
      <div className="absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-violet-400/20 to-transparent" />
    </div>
  );
}

export default FeatureCard;
