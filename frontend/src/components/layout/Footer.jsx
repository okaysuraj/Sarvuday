import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import sarvudayLogo from '../../assets/sarvuday_logo.webp';

const Footer = () => {
  return (
    <footer className="w-full bg-[#EDF1EC] border-t border-[#DCE2DA] mt-auto text-[#131B17]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-16 pb-10">
        <div className="grid grid-cols-12 gap-x-6 gap-y-10 pb-12 border-b border-[#DCE2DA]">
          {/* Brand */}
          <div className="col-span-12 md:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white border border-[#DCE2DA] p-1 flex items-center justify-center shadow-subtle overflow-hidden">
                <img
                  src={sarvudayLogo}
                  alt="SarvUday"
                  width="36"
                  height="36"
                  loading="lazy"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-semibold text-lg tracking-[-0.025em] text-[#131B17]">
                SarvUday
              </span>
            </Link>
            <p className="text-sm text-[#526058] leading-relaxed max-w-xs">
              Confidential mental wellness care uniting licensed therapy, 24/7 AI support, and
              calm daily tracking.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E4EFE9] text-[#1A4232] text-xs font-medium border border-[#C6DBD0]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#265341]" aria-hidden="true" />
              Personal wellbeing &amp; counselling
            </div>
          </div>

          {/* Care & Therapy */}
          <div className="col-span-6 sm:col-span-4 md:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold text-[#131B17]">Care &amp; Therapy</h4>
            <ul className="space-y-2.5 text-sm text-[#526058]">
              <li>
                <Link to="/therapists" className="hover:text-[#153227] transition-colors">
                  Find Therapists
                </Link>
              </li>
              <li>
                <Link
                  to="/approved-counsellors"
                  className="hover:text-[#153227] transition-colors"
                >
                  Licensed Team
                </Link>
              </li>
              <li>
                <Link to="/assessments" className="hover:text-[#153227] transition-colors">
                  Self Assessments
                </Link>
              </li>
              <li>
                <Link to="/disorders" className="hover:text-[#153227] transition-colors">
                  Condition Guides
                </Link>
              </li>
            </ul>
          </div>

          {/* Tools */}
          <div className="col-span-6 sm:col-span-4 md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold text-[#131B17]">Daily Wellness Tools</h4>
            <ul className="space-y-2.5 text-sm text-[#526058]">
              <li>
                <Link to="/ai-chat" className="hover:text-[#153227] transition-colors">
                  24/7 AI Companion
                </Link>
              </li>
              <li>
                <Link to="/mood-tracker" className="hover:text-[#153227] transition-colors">
                  Mood Tracking
                </Link>
              </li>
              <li>
                <Link to="/journal" className="hover:text-[#153227] transition-colors">
                  Daily Reflections
                </Link>
              </li>
              <li>
                <Link to="/meditation" className="hover:text-[#153227] transition-colors">
                  Guided Breathwork
                </Link>
              </li>
              <li>
                <Link to="/community" className="hover:text-[#153227] transition-colors">
                  Support Groups
                </Link>
              </li>
            </ul>
          </div>

          {/* Ethics & Support */}
          <div className="col-span-12 sm:col-span-4 md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold text-[#131B17]">Trust &amp; Support</h4>
            <ul className="space-y-2.5 text-sm text-[#526058]">
              <li>
                <Link to="/about" className="hover:text-[#153227] transition-colors">
                  About Our Mission
                </Link>
              </li>
              <li>
                <Link to="/contact-us" className="hover:text-[#153227] transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#153227] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#153227] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/emergency" className="text-[#8A2424] font-medium hover:underline">
                  Emergency Resources
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#526058]">
          <p>&copy; {new Date().getFullYear()} SarvUday. Dedicated to quiet psychological care.</p>

          <div className="flex items-center gap-5">
            <Link to="/emergency" className="hover:text-[#131B17] transition-colors">
              Urgent support
            </Link>
            <div className="flex items-center gap-3">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="SarvUday on LinkedIn"
                className="p-1.5 rounded-full hover:bg-black/[0.05] hover:text-[#131B17] transition-colors"
              >
                <FaLinkedin size={15} aria-hidden="true" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="SarvUday on GitHub"
                className="p-1.5 rounded-full hover:bg-black/[0.05] hover:text-[#131B17] transition-colors"
              >
                <FaGithub size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
