const PrivacyPolicy = () => {
  return (
    <div className="bg-[#F4F6F3] text-[#131B17] min-h-[calc(100dvh-68px)] py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="bg-white border border-[#DCE2DA] rounded-[24px] p-7 sm:p-12 shadow-subtle space-y-8">
          <div className="border-b border-[#E9EDE7] pb-6">
            <span className="text-xs font-medium text-[#265341]">Confidentiality Standards</span>
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#131B17] mt-2">
              Privacy &amp; Data Ethics Policy
            </h1>
            <p className="text-xs text-[#526058] mt-2">
              Last updated: September 2026
            </p>
          </div>

          <div className="space-y-6 text-sm leading-relaxed text-[#526058]">
            <p className="text-base text-[#131B17] font-medium">
              Protecting your mental wellness data is central to how SarvUday works.
              Confidentiality is the foundation for safe care.
            </p>

            <div className="space-y-2">
              <h2 className="text-base font-semibold text-[#131B17]">1. Information We Collect</h2>
              <p>
                We collect only what is needed to coordinate care and personal tracking:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Account credentials (name, verified email, phone number).</li>
                <li>
                  Self-reported mood check-ins, journal reflections, and intake history.
                </li>
                <li>
                  Telehealth connection metadata for scheduled video sessions.
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h2 className="text-base font-semibold text-[#131B17]">
                2. How We Use and Protect Your Data
              </h2>
              <p>
                Your records are used solely to coordinate appointments with your licensed
                counsellor and generate personal summaries. We never sell your emotional or clinical
                data to advertisers or third parties.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-base font-semibold text-[#131B17]">
                3. AI Companion Safeguards
              </h2>
              <p>
                Conversations with the AI companion are processed through secure backend endpoints
                and kept strictly scoped to your account.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-base font-semibold text-[#131B17]">4. Your Controls</h2>
              <p>
                You can review your saved records and manage account privacy settings at any time
                from Account Settings.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E9EDE7] text-xs text-[#526058]">
              For privacy inquiries, contact{' '}
              <a href="mailto:privacy@sarvuday.com" className="text-[#153227] font-medium underline">
                privacy@sarvuday.com
              </a>
              .
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
