import { Link } from 'react-router-dom';
import therapySpace from '../../assets/therapy-space.webp';

const About = () => {
  return (
    <div className="bg-[#F4F6F3] text-[#131B17] min-h-[calc(100dvh-68px)] py-14 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Header */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E4EFE9] text-[#1A4232] text-xs font-medium border border-[#C6DBD0]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#265341]" aria-hidden="true" />
            Our Mission &amp; Purpose
          </div>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[#131B17] leading-[1.08]">
            A quiet digital harbor for mental wellness and human healing.
          </h1>
          <p className="text-base sm:text-lg text-[#526058] leading-relaxed max-w-[58ch]">
            SarvUday was created to lower the barrier between people facing emotional distress and
            the licensed clinical care they deserve.
          </p>
        </div>

        {/* Visual Frame */}
        <div className="surface-shell">
          <img
            src={therapySpace}
            alt="Sunlit wooden desk with tea mug and open journal looking out onto pine trees"
            width="1200"
            height="675"
            className="w-full h-64 sm:h-80 object-cover rounded-[22px] border border-[#153227]/10"
          />
        </div>

        {/* Narrative Card */}
        <div className="bg-white border border-[#DCE2DA] rounded-[24px] p-7 sm:p-10 shadow-subtle space-y-4 text-sm sm:text-base text-[#526058] leading-relaxed">
          <h2 className="text-xl font-semibold text-[#131B17]">Why SarvUday Exists</h2>
          <p>
            Navigating psychological struggles is often accompanied by isolation and unnecessary
            friction. Traditional care models are frequently hard to reach, difficult to schedule,
            or intimidating to begin.
          </p>
          <p>
            SarvUday brings private tele-counselling rooms, a supportive 24/7 AI companion, and
            thoughtful daily tracking into one calm workspace—helping you notice emotional patterns
            and connect with verified practitioners from home.
          </p>
        </div>

        {/* Values Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: 'favorite',
              bg: 'bg-[#E4EFE9] text-[#1A4232] border-[#C6DBD0]',
              title: 'Deep Empathy',
              text: 'Every interaction, from check-in prompts to session notes, is designed with gentleness and respect.',
            },
            {
              icon: 'lock',
              bg: 'bg-[#E6F0F4] text-[#1F4150] border-[#CADCE4]',
              title: 'Privacy First',
              text: 'Your personal wellness records stay strictly scoped to your account and encrypted in transit.',
            },
            {
              icon: 'psychology',
              bg: 'bg-[#F4EFE4] text-[#5D4A22] border-[#E5DAC2]',
              title: 'Clinical Integrity',
              text: 'Tools grounded in evidence-informed principles and reviewed alongside licensed counsellors.',
            },
          ].map((val) => (
            <div
              key={val.title}
              className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-3 hover-lift"
            >
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center ${val.bg}`}
              >
                <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
                  {val.icon}
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#131B17]">{val.title}</h3>
              <p className="text-sm text-[#526058] leading-relaxed">{val.text}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="rounded-[24px] bg-[#12271F] text-white border border-[#1E3B2F] p-8 sm:p-10 text-center space-y-4 shadow-card">
          <h2 className="text-2xl font-semibold text-white">Ready to take the first step?</h2>
          <p className="text-sm text-[#D1DFD6] max-w-md mx-auto">
            Browse verified counsellors or begin a quiet conversation with the 24/7 AI companion.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/register"
              className="px-5 py-2.5 rounded-full bg-white text-[#12271F] text-sm font-semibold hover:bg-[#E4EFE9] transition-colors"
            >
              Join SarvUday
            </Link>
            <Link
              to="/contact-us"
              className="px-5 py-2.5 rounded-full bg-white/10 border border-white/30 text-white text-sm font-medium hover:bg-white/20 transition-colors"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
