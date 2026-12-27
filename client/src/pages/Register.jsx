
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Sparkles,
  Eye,
  EyeOff,
  ArrowRight,
  Brain,
  GraduationCap,
  ShieldCheck,
  Zap
} from "lucide-react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/register", formData);

      login(response.data.user, response.data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080914] px-4 py-10 text-white">

      {/* Ambient Background */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[550px] w-[550px] rounded-full bg-violet-700/[0.15] blur-[150px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[550px] w-[550px] rounded-full bg-cyan-600/[0.09] blur-[150px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-600/[0.04] blur-[130px]" />

      <div className="relative z-10 grid w-full max-w-6xl overflow-hidden rounded-[32px] border border-white/[0.09] bg-[#111222]/90 shadow-[0_30px_100px_rgba(0,0,0,0.5)] backdrop-blur-2xl lg:grid-cols-2">

        {/* Left Branding Panel */}
        <div className="relative hidden min-h-[740px] flex-col justify-between overflow-hidden border-r border-white/[0.07] bg-gradient-to-br from-[#211747] via-[#17152f] to-[#101827] p-10 lg:flex">

          <div className="pointer-events-none absolute -right-28 top-10 h-80 w-80 rounded-full bg-violet-500/[0.18] blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-cyan-500/[0.10] blur-[100px]" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-300/20 bg-violet-400/10 shadow-[0_0_30px_rgba(139,92,246,0.18)]">
              <Sparkles size={25} className="text-violet-200" />
            </div>

            <span className="text-2xl font-extrabold tracking-tight text-white">
              Lumora<span className="text-violet-300"> AI</span>
            </span>
          </div>

          <div className="relative z-10 my-12">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/[0.08] px-4 py-2 text-[10px] font-bold tracking-[0.2em] text-violet-200">
              <Zap size={13} />
              YOUR JOURNEY STARTS HERE
            </div>

            <h2 className="max-w-lg text-4xl font-extrabold leading-[1.2] tracking-tight text-white xl:text-5xl">
              Start something
              <span className="block bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-300 bg-clip-text text-transparent">
                extraordinary.
              </span>
            </h2>

            <p className="mt-6 max-w-md text-sm leading-7 text-slate-300/75">
              Create your Lumora account and step into an intelligent learning
              experience designed to help you discover, improve and achieve more.
            </p>

            {/* Feature Highlights */}
            <div className="mt-10 space-y-5">
              <FeatureHighlight
                icon={Brain}
                title="Learn with Intelligence"
                description="Explore smarter ways to understand new concepts."
                color="violet"
              />

              <FeatureHighlight
                icon={GraduationCap}
                title="Track Your Growth"
                description="See your progress and celebrate every milestone."
                color="cyan"
              />

              <FeatureHighlight
                icon={ShieldCheck}
                title="Your Personal Space"
                description="Build your learning journey in one place."
                color="pink"
              />
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/[0.09] pt-6 text-xs text-slate-400">
            <span>Learn smarter. Grow stronger.</span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
              Lumora AI
            </span>
          </div>
        </div>

        {/* Right Registration Panel */}
        <div className="relative flex items-center justify-center p-7 sm:p-10 lg:p-12">

          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-500/[0.08] blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-cyan-500/[0.05] blur-[90px]" />

          <div className="relative z-10 w-full max-w-md">

            {/* Mobile Logo */}
            <div className="mb-9 flex items-center justify-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-400/10">
                <Sparkles className="text-violet-200" size={23} />
              </div>
              <span className="text-2xl font-extrabold text-white">
                Lumora<span className="text-violet-300"> AI</span>
              </span>
            </div>

            <div className="mb-8">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 shadow-[0_0_35px_rgba(139,92,246,0.13)]">
                <Sparkles size={25} className="text-violet-300" />
              </div>

              <p className="mb-3 text-xs font-bold tracking-[0.22em] text-violet-300">
                CREATE YOUR ACCOUNT
              </p>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Join the
                <span className="block mt-1 bg-gradient-to-r from-violet-300 to-cyan-300 bg-clip-text text-transparent">
                  Lumora universe.
                </span>
              </h1>

              <p className="mt-4 text-sm leading-6 text-slate-400">
                Create your account and start building a smarter future.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Full Name */}
              <div>
                <label className="mb-2.5 block text-sm font-semibold text-slate-300">
                  Full Name
                </label>

                <div className="group flex items-center gap-3 rounded-xl border border-white/[0.09] bg-[#191a2d] px-4 transition duration-300 focus-within:border-violet-400/50 focus-within:bg-[#1c1b34] focus-within:shadow-[0_0_25px_rgba(139,92,246,0.10)]">
                  <User
                    size={19}
                    className="shrink-0 text-slate-500 transition group-focus-within:text-violet-300"
                  />

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    required
                    minLength={2}
                    maxLength={50}
                    autoComplete="name"
                    className="w-full border-0 bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-600 focus:ring-0"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2.5 block text-sm font-semibold text-slate-300">
                  Email Address
                </label>

                <div className="group flex items-center gap-3 rounded-xl border border-white/[0.09] bg-[#191a2d] px-4 transition duration-300 focus-within:border-violet-400/50 focus-within:bg-[#1c1b34] focus-within:shadow-[0_0_25px_rgba(139,92,246,0.10)]">
                  <Mail
                    size={19}
                    className="shrink-0 text-slate-500 transition group-focus-within:text-violet-300"
                  />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    maxLength={254}
                    autoComplete="email"
                    className="w-full border-0 bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-600 focus:ring-0"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-2.5 block text-sm font-semibold text-slate-300">
                  Password
                </label>

                <div className="group flex items-center gap-3 rounded-xl border border-white/[0.09] bg-[#191a2d] px-4 transition duration-300 focus-within:border-violet-400/50 focus-within:bg-[#1c1b34] focus-within:shadow-[0_0_25px_rgba(139,92,246,0.10)]">
                  <Lock
                    size={19}
                    className="shrink-0 text-slate-500 transition group-focus-within:text-violet-300"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    required
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    className="w-full border-0 bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-600 focus:ring-0"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="shrink-0 text-slate-500 transition hover:text-violet-300"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                <p className="mt-2 text-[11px] text-slate-500">
                  Use at least 8 characters for your password.
                </p>
              </div>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-500/[0.08] p-4 text-sm text-rose-300"
                >
                  <ShieldCheck size={18} className="mt-0.5 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 py-4 text-sm font-bold text-white shadow-[0_10px_30px_rgba(109,40,217,0.25)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_35px_rgba(139,92,246,0.35)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.12] to-transparent transition-transform duration-700 group-hover:translate-x-full" />

                <span className="relative">
                  {loading ? "Creating account..." : "Create Account"}
                </span>

                {!loading && (
                  <ArrowRight
                    size={18}
                    className="relative transition-transform duration-300 group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            {/* Login Link */}
            <div className="mt-7 border-t border-white/[0.07] pt-6 text-center">
              <p className="text-sm text-slate-400">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-bold text-violet-300 transition hover:text-cyan-300"
                >
                  Sign in
                </Link>
              </p>
            </div>

            <p className="mt-7 text-center text-[11px] tracking-wide text-slate-600">
              POWERED BY LUMORA AI · LEARN BEYOND LIMITS
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureHighlight({ icon: Icon, title, description, color }) {
  const styles = {
    violet: {
      box: "border-violet-400/20 bg-violet-500/10",
      icon: "text-violet-300"
    },
    cyan: {
      box: "border-cyan-400/20 bg-cyan-400/10",
      icon: "text-cyan-300"
    },
    pink: {
      box: "border-pink-400/20 bg-pink-500/10",
      icon: "text-pink-300"
    }
  };

  const style = styles[color] || styles.violet;

  return (
    <div className="flex items-center gap-4">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${style.box}`}>
        <Icon size={20} className={style.icon} />
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-200">{title}</h3>
        <p className="mt-1 text-xs text-slate-400">{description}</p>
      </div>
    </div>
  );
}

export default Register;
