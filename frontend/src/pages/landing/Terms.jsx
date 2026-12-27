const Terms = () => {
  return (
    <div className="bg-[#F4F6F3] text-[#131B17] min-h-[calc(100dvh-68px)] py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="bg-white border border-[#DCE2DA] rounded-[24px] p-7 sm:p-12 shadow-subtle space-y-8">
          <div className="border-b border-[#E9EDE7] pb-6">
            <span className="text-xs font-medium text-[#265341]">Terms of Care &amp; Access</span>
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#131B17] mt-2">
              Terms of Service
            </h1>
            <p className="text-xs text-[#526058] mt-2">
              Effective Date: September 2026
            </p>
          </div>

          <div className="space-y-6 text-sm leading-relaxed text-[#526058]">
            <div className="p-4 rounded-xl bg-[#FBEBEC] border border-[#EFCFD1] text-xs text-[#8A2424] leading-relaxed">
              <strong>Emergency Medical Disclaimer:</strong> SarvUday is a tele-counselling platform
              and supportive tool, not an emergency psychiatric facility. If you are experiencing
              thoughts of self-harm or an urgent emergency, call <strong>988</strong> or local
              emergency services immediately.
            </div>

            <div className="space-y-2">
              <h2 className="text-base font-semibold text-[#131B17]">1. Acceptance of Terms</h2>
              <p>
                By using SarvUday, you confirm your agreement to these Terms of Service.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-base font-semibold text-[#131B17]">
                2. Clinical Relationship &amp; Telehealth
              </h2>
              <p>
                Therapy sessions booked via SarvUday establish a professional relationship directly
                with the licensed provider. Counsellors maintain their own licensure and clinical
                judgment.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-base font-semibold text-[#131B17]">
                3. AI Companion Limitations
              </h2>
              <p>
                The 24/7 AI Companion provides emotional support and reflection prompts. It does not
                issue medical diagnoses, prescriptions, or replace professional clinical care.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-base font-semibold text-[#131B17]">4. Account Responsibility</h2>
              <p>
                You are responsible for keeping your login credentials secure and choosing a private
                setting during video sessions.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E9EDE7] text-xs text-[#526058]">
              For questions about these terms, contact{' '}
              <a href="mailto:legal@sarvuday.com" className="text-[#153227] font-medium underline">
                legal@sarvuday.com
              </a>
              .
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terms;
