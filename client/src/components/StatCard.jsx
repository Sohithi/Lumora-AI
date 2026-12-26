
function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-[#e9e3f5] bg-white p-5 shadow-[0_5px_20px_rgba(48,35,91,0.05)] transition hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(118,86,214,0.10)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#77738c]">
          {title}
        </p>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eee9ff]">
          <Icon className="text-[#7656d6]" size={21} />
        </div>
      </div>

      <h3 className="mt-5 text-3xl font-bold text-[#292342]">
        {value}
      </h3>

      <p className="mt-2 text-xs leading-5 text-[#89849b]">
        {subtitle}
      </p>
    </div>
  );
}

export default StatCard;
