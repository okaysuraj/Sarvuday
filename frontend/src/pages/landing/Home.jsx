import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import heroSanctuary from '../../assets/hero-sanctuary.webp';
import therapySpace from '../../assets/therapy-space.webp';

const BREATH_PHASES = [
  { key: 'inhale', label: 'Inhale gently', duration: 4, hint: 'Breathe in through your nose' },
  { key: 'hold', label: 'Hold softly', duration: 7, hint: 'Keep your shoulders relaxed' },
  { key: 'exhale', label: 'Exhale slowly', duration: 8, hint: 'Release tension through your mouth' },
];

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Check in privately',
    description:
      'Take a brief self-assessment or talk with the 24/7 AI companion to put words to how you feel.',
  },
  {
    step: '02',
    title: 'Match with a counsellor',
    description:
      'Browse verified practitioners, pick a slot that fits your week, and join confidential video sessions.',
  },
  {
    step: '03',
    title: 'Build steady clarity',
    description:
      'Log mood, sleep, and journal notes over time so you and your therapist see real patterns.',
  },
];

const Home = () => {
  const [breathingActive, setBreathingActive] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(BREATH_PHASES[0].duration);

  useEffect(() => {
    if (!breathingActive) {
      setPhaseIndex(0);
      setSecondsLeft(BREATH_PHASES[0].duration);
      return undefined;
    }

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIndex((idx) => {
          const nextIdx = (idx + 1) % BREATH_PHASES.length;
          return nextIdx;
        });
        return BREATH_PHASES[(phaseIndex + 1) % BREATH_PHASES.length].duration;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [breathingActive, phaseIndex]);

  const currentPhase = BREATH_PHASES[phaseIndex];

  return (
    <div className="bg-[#F4F6F3] text-[#131B17] selection:bg-[#153227] selection:text-white">
      {/* 1. HERO SECTION */}
      <section className="relative pt-8 pb-16 md:pt-12 md:pb-20 border-b border-[#DCE2DA]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6 motion-enter">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E4EFE9] text-[#1A4232] text-xs font-medium border border-[#C6DBD0]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#265341]" aria-hidden="true" />
                Confidential tele-counselling &amp; wellbeing
              </div>

              <h1 className="text-[clamp(2.35rem,4.6vw,3.9rem)] font-semibold tracking-[-0.035em] text-[#131B17] leading-[1.06]">
                A calmer place for therapy, reflection, and daily care.
              </h1>

              <p className="text-base sm:text-[17px] text-[#526058] leading-relaxed max-w-[50ch]">
                Meet licensed counsellors, track your emotional rhythm, and reach a supportive 24/7
                companion whenever you need space to breathe.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/register" className="btn-forest btn-forest-icon group">
                  <span>Begin Your Journey</span>
                  <span className="btn-icon-circle bg-white/15">
                    <span className="material-symbols-rounded text-[16px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </span>
                </Link>

                <Link to="/therapists" className="btn-ghost-surface">
                  <span
                    className="material-symbols-rounded text-[18px] text-[#265341]"
                    aria-hidden="true"
                  >
                    stethoscope
                  </span>
                  <span>Browse Therapists</span>
                </Link>
              </div>
            </div>

            {/* Right Editorial Hero Frame + Docked Interactive 4-7-8 Breathing Card */}
            <div className="lg:col-span-6 motion-enter motion-delay-1">
              <div className="surface-shell">
                <div className="relative rounded-[22px] overflow-hidden bg-[#12271F] border border-[#153227]/10 shadow-card">
                  <img
                    src={heroSanctuary}
                    alt="Sunlit quiet room with pale sage plaster wall, oak armchair, and botanical branch"
                    width="1152"
                    height="864"
                    fetchPriority="high"
                    className="w-full aspect-[4/3] object-cover object-center"
                  />

                  {/* Subtle bottom scrim for desktop overlay */}
                  <div
                    className="hidden sm:block absolute inset-0 bg-gradient-to-t from-[#0D1E17]/70 via-transparent to-transparent pointer-events-none"
                    aria-hidden="true"
                  />

                  {/* Live 4-7-8 Breathing Control: docked below image on mobile, glass card on sm+ */}
                  <div className="sm:absolute sm:inset-x-4 sm:bottom-4">
                    <div className="sm:rounded-2xl bg-[#12271F] sm:bg-[#12271F]/90 sm:border sm:border-white/15 p-4 text-white sm:shadow-elevated">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                            <span
                              aria-hidden="true"
                              className={`absolute inset-0 rounded-full border border-[#BDD3C5]/60 bg-[#E4EFE9]/15 transition-transform ease-out ${
                                breathingActive
                                  ? currentPhase.key === 'inhale'
                                    ? 'duration-[4000ms] scale-110'
                                    : currentPhase.key === 'hold'
                                      ? 'duration-500 scale-110'
                                      : 'duration-[8000ms] scale-75'
                                  : 'duration-500 scale-95'
                              }`}
                            />
                            <span className="relative text-[13px] font-semibold tabular-nums text-white">
                              {breathingActive ? `${secondsLeft}s` : '4·7·8'}
                            </span>
                          </div>

                          <div className="min-w-0" aria-live="polite">
                            <p className="text-sm font-semibold text-white leading-snug">
                              {breathingActive ? currentPhase.label : 'Take a 1-minute reset'}
                            </p>
                            <p className="text-xs text-[#D1DFD6] leading-snug mt-0.5">
                              {breathingActive
                                ? currentPhase.hint
                                : 'Guided 4-7-8 breathing to settle your pulse.'}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setBreathingActive((active) => !active)}
                          className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors active:scale-[0.97] ${
                            breathingActive
                              ? 'bg-[#FBEBEC] text-[#8A2424] hover:bg-[#F6DADC]'
                              : 'bg-white text-[#12271F] hover:bg-[#E4EFE9]'
                          }`}
                        >
                          {breathingActive ? 'Stop' : 'Start'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CAPABILITIES STRIP */}
      <section className="border-b border-[#DCE2DA] bg-white">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-7">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4 lg:divide-x lg:divide-[#E9EDE7]">
            {[
              {
                icon: 'verified_user',
                title: 'Verified counsellors',
                desc: 'Licensed professionals reviewed by our team',
              },
              {
                icon: 'lock',
                title: 'Encrypted sessions',
                desc: 'Private video rooms & personal records',
              },
              {
                icon: 'smart_toy',
                title: '24/7 AI support',
                desc: 'Calm conversation between appointments',
              },
              {
                icon: 'support',
                title: 'Crisis readiness',
                desc: 'Direct helpline links & saved contacts',
              },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3 lg:px-5 first:lg:pl-0">
                <div className="w-9 h-9 rounded-xl bg-[#E4EFE9] text-[#1A4232] border border-[#C6DBD0]/60 flex items-center justify-center shrink-0">
                  <span className="material-symbols-rounded text-[19px]" aria-hidden="true">
                    {item.icon}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#131B17] leading-snug">{item.title}</p>
                  <p className="text-xs text-[#526058] mt-0.5 leading-snug">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ASYMMETRICAL BENTO PILLARS */}
      <section className="py-20 md:py-24 max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10 md:mb-12">
          <h2 className="text-3xl sm:text-[40px] font-semibold tracking-[-0.03em] text-[#131B17] leading-[1.12]">
            Four pillars built for calm, lasting progress.
          </h2>
          <p className="text-sm sm:text-base text-[#526058] mt-3 max-w-[56ch]">
            Everything you need to speak with a therapist, understand your triggers, and stay
            supported day to day lives in one quiet workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Pillar 1: Dark Forest Hero Card with Editorial Photo (7 cols) */}
          <article className="md:col-span-7 rounded-[24px] overflow-hidden bg-[#12271F] text-white border border-[#1E3B2F] shadow-card flex flex-col justify-between group">
            <div className="relative overflow-hidden">
              <img
                src={therapySpace}
                alt="Sunlit oak desk with tea mug, open linen journal, and garden pine trees outside"
                width="1200"
                height="675"
                loading="lazy"
                className="w-full h-52 sm:h-60 object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#12271F] via-[#12271F]/25 to-transparent pointer-events-none"
                aria-hidden="true"
              />
            </div>

            <div className="p-7 sm:p-8 pt-2 flex flex-col justify-between flex-grow gap-6">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#BDD3C5]">
                  <span className="material-symbols-rounded text-[17px]" aria-hidden="true">
                    videocam
                  </span>
                  <span>One-on-One Tele-Counselling</span>
                </div>
                <h3 className="text-2xl font-semibold text-white tracking-[-0.02em]">
                  Private sessions with verified therapists
                </h3>
                <p className="text-sm text-[#D1DFD6] leading-relaxed max-w-[52ch]">
                  Book open slots directly from your counsellor&apos;s calendar and meet over
                  private video rooms with confidential session notes.
                </p>
              </div>

              <div className="pt-5 border-t border-white/[0.14] flex items-center justify-between gap-4">
                <span className="text-xs text-[#BDD3C5]">Verified practitioners</span>
                <Link
                  to="/therapists"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#12271F] text-xs font-semibold whitespace-nowrap hover:bg-[#E4EFE9] active:scale-[0.97] transition-colors"
                >
                  <span>Browse Therapists</span>
                  <span className="material-symbols-rounded text-[15px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>
          </article>

          {/* Pillar 2: Soft Sage Card with Real Mini Dialogue Preview (5 cols) */}
          <article className="md:col-span-5 rounded-[24px] bg-[#E4EFE9] border border-[#C6DBD0] p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-subtle hover-lift">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-white text-[#1A4232] border border-[#C6DBD0] flex items-center justify-center shadow-subtle">
                <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
                  smart_toy
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-[#131B17]">24/7 AI Companion</h3>
                <p className="text-sm text-[#395146] leading-relaxed">
                  Work through restless nights with gentle reflection prompts whenever your
                  counsellor is offline.
                </p>
              </div>

              {/* Compact calm preview */}
              <div className="space-y-2 pt-2" aria-hidden="true">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#153227] text-white px-3.5 py-2 text-xs leading-relaxed">
                  My mind will not slow down before tomorrow.
                </div>
                <div className="mr-auto max-w-[90%] rounded-2xl rounded-tl-sm bg-white border border-[#C6DBD0] text-[#131B17] px-3.5 py-2 text-xs leading-relaxed shadow-subtle">
                  Let&apos;s break tomorrow into one small step. What feels heaviest right now?
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-[#C6DBD0] flex items-center justify-between gap-4">
              <span className="text-xs text-[#395146]">Always ready</span>
              <Link
                to="/ai-chat"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#153227] hover:underline whitespace-nowrap"
              >
                <span>Open Companion</span>
                <span className="material-symbols-rounded text-[15px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>
          </article>

          {/* Pillar 3: Crisp White Card with Mini Rhythm Line (5 cols) */}
          <article className="md:col-span-5 rounded-[24px] bg-white border border-[#DCE2DA] p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-subtle hover-lift">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-[#F4EFE4] text-[#5D4A22] border border-[#E5DAC2] flex items-center justify-center">
                <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
                  query_stats
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-[#131B17]">Mood &amp; Sleep Rhythm</h3>
                <p className="text-sm text-[#526058] leading-relaxed">
                  Track daily check-ins, rest duration, and recurring stress triggers in one quiet
                  timeline.
                </p>
              </div>

              {/* Minimal illustrative trend line */}
              <div className="rounded-xl bg-[#F9FAF8] border border-[#E9EDE7] p-3.5" aria-hidden="true">
                <div className="flex items-center justify-between text-[11px] text-[#526058] mb-2">
                  <span>Weekly balance</span>
                  <span className="font-medium text-[#1A4232] tabular-nums">7 days</span>
                </div>
                <svg
                  viewBox="0 0 220 44"
                  className="w-full h-11 overflow-visible"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 34 C 28 32, 42 18, 68 22 S 110 30, 138 14 S 184 18, 216 8"
                    stroke="#265341"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <circle cx="68" cy="22" r="3" fill="#FFFFFF" stroke="#265341" strokeWidth="2" />
                  <circle cx="138" cy="14" r="3" fill="#FFFFFF" stroke="#265341" strokeWidth="2" />
                  <circle cx="216" cy="8" r="3.5" fill="#153227" />
                </svg>
              </div>
            </div>

            <div className="pt-5 border-t border-[#E9EDE7] flex items-center justify-between gap-4">
              <span className="text-xs text-[#526058]">Personal records</span>
              <Link
                to="/mood-tracker"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#153227] hover:underline whitespace-nowrap"
              >
                <span>Track Mood</span>
                <span className="material-symbols-rounded text-[15px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>
          </article>

          {/* Pillar 4: Mist-Sky Card with Community Topics (7 cols) */}
          <article className="md:col-span-7 rounded-[24px] bg-[#E6F0F4] border border-[#CADCE4] p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-subtle hover-lift">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-white text-[#1F4150] border border-[#CADCE4] flex items-center justify-center shadow-subtle">
                <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
                  groups
                </span>
              </div>
              <div className="space-y-2 max-w-[54ch]">
                <h3 className="text-xl font-semibold text-[#131B17]">
                  Moderated Circles &amp; Safety Protocol
                </h3>
                <p className="text-sm text-[#314A56] leading-relaxed">
                  Join peer support groups with optional anonymous posting, and keep a trusted
                  emergency contact one tap away in your profile.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {['Anxiety relief', 'Sleep habits', 'Burnout recovery', 'New parents', 'Grief support'].map(
                  (topic) => (
                    <span
                      key={topic}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-white/85 text-[#1F4150] border border-[#CADCE4]"
                    >
                      {topic}
                    </span>
                  ),
                )}
              </div>
            </div>

            <div className="pt-5 border-t border-[#CADCE4] flex items-center justify-between gap-4">
              <span className="text-xs text-[#314A56]">Anonymous option included</span>
              <Link
                to="/community"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F4150] hover:underline whitespace-nowrap"
              >
                <span>Explore Circles</span>
                <span className="material-symbols-rounded text-[15px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* 4. HOW IT WORKS (3-step sequence) */}
      <section className="py-16 md:py-20 bg-white border-y border-[#DCE2DA]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="max-w-xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#131B17]">
              How care unfolds at your own pace.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {JOURNEY_STEPS.map((item) => (
              <div
                key={item.step}
                className="pt-5 border-t border-[#DCE2DA] space-y-2.5 flex flex-col"
              >
                <span className="text-xs font-mono font-medium text-[#265341] tabular-nums">
                  {item.step}
                </span>
                <h3 className="text-lg font-semibold text-[#131B17]">{item.title}</h3>
                <p className="text-sm text-[#526058] leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PHILOSOPHY QUOTE */}
      <section className="py-20 bg-[#EDF1EC] border-b border-[#DCE2DA]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <blockquote className="text-2xl sm:text-[30px] font-medium italic tracking-[-0.02em] text-[#131B17] leading-[1.32] pb-1">
            &ldquo;Mental health care shouldn&apos;t feel like an impersonal maze. We designed
            SarvUday as a quiet space where care begins with dignity and real listening.&rdquo;
          </blockquote>
          <p className="text-xs font-medium text-[#526058]">
            SarvUday Clinical Standards
          </p>
        </div>
      </section>

      {/* 6. CRISIS REASSURANCE */}
      <section className="py-12 bg-[#F4F6F3]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-white border border-[#EFCFD1] p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-subtle">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[#FBEBEC] text-[#8A2424] border border-[#EFCFD1] flex items-center justify-center shrink-0">
                <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
                  emergency
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-base text-[#131B17]">
                  In immediate distress or feeling unsafe?
                </h3>
                <p className="text-sm text-[#526058] mt-0.5">
                  Free, confidential crisis support is available 24 hours a day.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full sm:w-auto">
              <a
                href="tel:988"
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-full bg-[#8A2424] text-white text-xs sm:text-sm font-medium whitespace-nowrap hover:bg-[#741D1D] text-center transition-colors"
              >
                Call or Text 988
              </a>
              <Link
                to="/emergency"
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-full border border-[#DCE2DA] bg-white text-xs sm:text-sm font-medium whitespace-nowrap text-[#131B17] hover:bg-[#F4F6F3] text-center transition-colors"
              >
                SOS Guide
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CLOSING DARK FOREST CTA ISLAND */}
      <section className="pt-4 pb-20 md:pb-24">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="rounded-[28px] bg-[#12271F] text-white border border-[#1E3B2F] px-6 py-14 sm:px-12 sm:py-16 text-center shadow-elevated">
            <div className="max-w-xl mx-auto space-y-5">
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-white leading-[1.12]">
                Start when you feel ready.
              </h2>
              <p className="text-sm sm:text-base text-[#D1DFD6] leading-relaxed">
                Create a private account in under two minutes, or explore a brief self-assessment
                first.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#12271F] text-sm font-semibold whitespace-nowrap hover:bg-[#E4EFE9] active:scale-[0.97] transition-colors"
                >
                  <span>Create Free Account</span>
                </Link>
                <Link
                  to="/assessments"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 border border-white/30 text-white text-sm font-medium whitespace-nowrap hover:bg-white/20 active:scale-[0.97] transition-colors"
                >
                  <span>Take Assessment</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
