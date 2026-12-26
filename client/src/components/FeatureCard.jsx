
function FeatureCard({ icon: Icon, title, description }) {
  return (
    <div className="group rounded-2xl border border-[#e9e3f5] bg-white p-6 shadow-[0_5px_20px_rgba(48,35,91,0.05)] transition duration-200 hover:-translate-y-1 hover:border-[#cfc1f2] hover:shadow-[0_10px_25px_rgba(118,86,214,0.10)]">

      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eee9ff] transition group-hover:bg-[#7656d6]">
        <Icon
          size={26}
          className="text-[#7656d6] transition group-hover:text-white"
        />
      </div>

      <h4 className="mt-5 font-bold text-[#292342]">
        {title}
      </h4>

      <p className="mt-2 text-sm leading-6 text-[#77738c]">
        {description}
      </p>

    </div>
  );
}

export default FeatureCard;
