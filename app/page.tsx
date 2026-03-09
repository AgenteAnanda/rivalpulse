import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold text-white">⚡ RivalPulse</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm text-gray-400 hover:text-white transition-colors">
            Log in
          </Link>
          <Link
            href="/signup"
            className="text-sm bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors"
          >
            Start Free Trial
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex flex-col items-center text-center px-6 pt-20 pb-16 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-sm text-gray-400 mb-8">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          14-day free trial · No credit card required
        </div>

        <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6 tracking-tight">
          Know everything your<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
            competitors did last week
          </span>
        </h1>

        <p className="text-xl text-gray-400 max-w-2xl mb-10 leading-relaxed">
          Add your competitors. Every Monday morning, get an AI-written brief with
          pricing changes, new features, blog posts, and moves — in 2 minutes flat.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/signup"
            className="bg-white text-black px-8 py-3.5 rounded-xl font-semibold text-base hover:bg-gray-100 transition-colors"
          >
            Start Free Trial →
          </Link>
          <Link
            href="#how-it-works"
            className="border border-white/20 text-white px-8 py-3.5 rounded-xl font-medium text-base hover:border-white/40 transition-colors"
          >
            See how it works
          </Link>
        </div>

        <p className="mt-6 text-sm text-gray-500">
          Join 200+ founders who stopped guessing what their competitors were up to
        </p>
      </section>

      {/* Mock screenshot */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="bg-[#111] border border-white/10 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-red-500/70"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/70"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/70"></div>
            <span className="ml-3 text-xs text-gray-500">Your weekly brief — Monday March 10, 2026</span>
          </div>
          <div className="space-y-4">
            <div className="bg-[#1a1a1a] rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-sm">🏢 Competitor A</span>
                <span className="text-xs bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full">3 changes</span>
              </div>
              <p className="text-sm text-gray-400">Raised their Pro plan from $49 to $69/mo. Launched a new "Team" tier at $149. Added a Zapier integration page. No blog activity this week.</p>
            </div>
            <div className="bg-[#1a1a1a] rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-sm">🏢 Competitor B</span>
                <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">1 change</span>
              </div>
              <p className="text-sm text-gray-400">Published a case study targeting enterprise customers. No pricing changes. Looks like they&apos;re moving upmarket.</p>
            </div>
            <div className="bg-[#1a1a1a] rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-sm">🏢 Competitor C</span>
                <span className="text-xs bg-gray-500/20 text-gray-400 px-2 py-0.5 rounded-full">No changes</span>
              </div>
              <p className="text-sm text-gray-400">Quiet week. No detected changes to pricing, product pages, or blog.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="how-it-works" className="max-w-5xl mx-auto px-6 py-20 border-t border-white/5">
        <h2 className="text-3xl font-bold text-center mb-4">How it works</h2>
        <p className="text-gray-400 text-center mb-14">Set up once. Get intel every Monday, automatically.</p>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Add your competitors",
              desc: "Paste in URLs of competitors you want to monitor — pricing pages, homepage, blog. Takes 2 minutes.",
              icon: "🎯",
            },
            {
              step: "02",
              title: "We watch them for you",
              desc: "RivalPulse checks your competitors daily. Price changes, new pages, blog posts, copy changes — all tracked.",
              icon: "👁️",
            },
            {
              step: "03",
              title: "Get your Monday brief",
              desc: "Every Monday, an AI-written summary lands in your inbox. What changed, what it means, what to do about it.",
              icon: "📬",
            },
          ].map((f) => (
            <div key={f.step} className="bg-[#111] border border-white/10 rounded-2xl p-6">
              <div className="text-3xl mb-4">{f.icon}</div>
              <div className="text-xs text-gray-500 font-mono mb-2">STEP {f.step}</div>
              <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-4xl mx-auto px-6 py-20 border-t border-white/5">
        <h2 className="text-3xl font-bold text-center mb-4">Simple pricing</h2>
        <p className="text-gray-400 text-center mb-14">Start free. Cancel anytime.</p>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Basic */}
          <div className="bg-[#111] border border-white/10 rounded-2xl p-8">
            <div className="text-sm text-gray-400 mb-2">Basic</div>
            <div className="text-4xl font-bold mb-1">$49<span className="text-lg text-gray-400 font-normal">/mo</span></div>
            <p className="text-sm text-gray-400 mb-6">Perfect for early-stage founders</p>
            <ul className="space-y-3 text-sm text-gray-300 mb-8">
              {["Up to 3 competitors", "Daily monitoring", "Weekly AI brief via email", "14-day free trial"].map(f => (
                <li key={f} className="flex items-center gap-2">
                  <span className="text-green-400">✓</span> {f}
                </li>
              ))}
            </ul>
            <Link href="/signup?plan=basic" className="block text-center border border-white/20 text-white py-3 rounded-xl hover:border-white/40 transition-colors font-medium">
              Start Free Trial
            </Link>
          </div>

          {/* Pro */}
          <div className="bg-gradient-to-b from-blue-900/30 to-purple-900/30 border border-blue-500/30 rounded-2xl p-8 relative">
            <div className="absolute top-4 right-4 text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">POPULAR</div>
            <div className="text-sm text-gray-400 mb-2">Pro</div>
            <div className="text-4xl font-bold mb-1">$99<span className="text-lg text-gray-400 font-normal">/mo</span></div>
            <p className="text-sm text-gray-400 mb-6">For teams that take competition seriously</p>
            <ul className="space-y-3 text-sm text-gray-300 mb-8">
              {["Up to 10 competitors", "Daily monitoring", "Weekly AI brief via email", "Slack integration", "Priority support", "14-day free trial"].map(f => (
                <li key={f} className="flex items-center gap-2">
                  <span className="text-green-400">✓</span> {f}
                </li>
              ))}
            </ul>
            <Link href="/signup?plan=pro" className="block text-center bg-white text-black py-3 rounded-xl hover:bg-gray-100 transition-colors font-semibold">
              Start Free Trial
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-10 text-center text-sm text-gray-500">
        <p>© 2026 RivalPulse · <Link href="/privacy" className="hover:text-gray-300">Privacy</Link> · <Link href="/terms" className="hover:text-gray-300">Terms</Link></p>
        <p className="mt-2 text-xs text-gray-600">RivalPulse is a product of Cool Earth Investments LLC · 135 W Sunrise Ave, Coral Gables, FL 33133</p>
      </footer>
    </div>
  );
}
