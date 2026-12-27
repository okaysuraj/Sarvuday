import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import sarvudayLogo from '../../assets/sarvuday_logo.webp';

const Splash = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const redirectTimer = window.setTimeout(() => {
      navigate('/');
    }, 2400);
    return () => window.clearTimeout(redirectTimer);
  }, [navigate]);

  return (
    <div className="bg-[#12271F] min-h-[100dvh] w-full flex flex-col items-center justify-center px-6 text-white">
      <div className="flex flex-col items-center gap-6 motion-enter">
        <div className="w-24 h-24 rounded-3xl bg-white p-3 flex items-center justify-center shadow-elevated">
          <img
            src={sarvudayLogo}
            alt="SarvUday"
            width="96"
            height="96"
            className="w-full h-full object-contain"
          />
        </div>

        <div className="text-center space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-white">
            SarvUday
          </h1>
          <p className="text-sm text-[#BDD3C5]">Clarity. Balance. Daily Care.</p>
        </div>
      </div>
    </div>
  );
};

export default Splash;
