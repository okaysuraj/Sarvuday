import { useState } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../../utils/axiosInstance';

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [status, setStatus] = useState({
    submitted: false,
    success: false,
    message: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setStatus({
        submitted: true,
        success: false,
        message: 'Sending your inquiry…',
      });

      await axiosInstance.post('/contact', formData);

      setStatus({
        submitted: true,
        success: true,
        message: 'Thank you. Your message has been received.',
      });

      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
      });
    } catch (error) {
      console.error('Error sending message:', error);
      setStatus({
        submitted: true,
        success: false,
        message:
          'There was a problem sending your message. Please try again or email support directly.',
      });
    }
  };

  return (
    <div className="bg-[#F4F6F3] text-[#131B17] min-h-[calc(100dvh-68px)] py-14 sm:py-20">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 space-y-10">
        {/* Header */}
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E4EFE9] text-[#1A4232] text-xs font-medium border border-[#C6DBD0]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#265341]" aria-hidden="true" />
            We are here to listen
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#131B17]">
            Get in Touch with SarvUday
          </h1>
          <p className="text-sm sm:text-base text-[#526058] leading-relaxed">
            Questions about appointments, account support, or partnerships? Send a note below or
            reach our team directly.
          </p>
        </div>

        {/* Emergency Callout */}
        <div className="bg-[#FBEBEC] border border-[#EFCFD1] rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className="material-symbols-rounded text-[#8A2424] text-[22px] mt-0.5"
              aria-hidden="true"
            >
              emergency
            </span>
            <div>
              <span className="text-xs font-semibold text-[#8A2424] block">Crisis Notice</span>
              <p className="text-xs sm:text-sm text-[#8A2424]/90 mt-0.5">
                This form is for non-emergency inquiries only. If you are in immediate distress,
                please call or text <strong>988</strong>.
              </p>
            </div>
          </div>
          <Link
            to="/emergency"
            className="px-4 py-2 rounded-full bg-[#8A2424] text-white text-xs font-medium shrink-0 whitespace-nowrap hover:bg-[#741D1D] transition-colors"
          >
            Emergency Resources
          </Link>
        </div>

        {/* Form & Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          <div className="lg:col-span-7 bg-white border border-[#DCE2DA] rounded-[24px] p-7 sm:p-9 shadow-subtle">
            <h2 className="text-xl font-semibold text-[#131B17] mb-6">Send an Inquiry</h2>

            {status.submitted && (
              <div
                role="status"
                aria-live="polite"
                className={`p-4 rounded-xl border mb-6 text-xs sm:text-sm ${
                  status.success
                    ? 'bg-[#E4EFE9] text-[#1A4232] border-[#C6DBD0]'
                    : 'bg-[#FBEBEC] text-[#8A2424] border-[#EFCFD1]'
                }`}
              >
                {status.message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#131B17]" htmlFor="name">
                  Your Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Your name…"
                  className="input-field h-11"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#131B17]" htmlFor="email">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  autoComplete="email"
                  spellCheck={false}
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="you@example.com…"
                  className="input-field h-11"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#131B17]" htmlFor="subject">
                  Subject
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="input-field h-11"
                >
                  <option value="">Select a topic</option>
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Counselling Services">Therapist &amp; Booking Support</option>
                  <option value="Technical Support">Technical &amp; Account Support</option>
                  <option value="Feedback">Feedback or Partnership</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#131B17]" htmlFor="message">
                  Your Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows="4"
                  placeholder="How can we help you today…"
                  className="input-field resize-none"
                />
              </div>

              <button
                type="submit"
                className="btn-forest w-full h-11"
                disabled={status.submitted && status.success}
              >
                Send Inquiry
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-1.5">
              <span className="text-xs font-semibold text-[#526058]">Direct Email</span>
              <p className="text-sm font-semibold text-[#131B17]">support@sarvuday.com</p>
              <p className="text-xs text-[#526058]">
                General inquiries &amp; confidential feedback
              </p>
            </div>

            <div className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-1.5">
              <span className="text-xs font-semibold text-[#526058]">Support Hours</span>
              <p className="text-sm font-semibold text-[#131B17]">
                Monday – Friday, 9:00 AM – 6:00 PM IST
              </p>
              <p className="text-xs text-[#526058]">
                Submit non-emergency questions using the form; for urgent help, visit Urgent Support.
              </p>
            </div>

            <div className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-1.5">
              <span className="text-xs font-semibold text-[#526058]">Location</span>
              <p className="text-sm font-semibold text-[#131B17]">SarvUday Digital Care</p>
              <p className="text-xs text-[#526058]">Guwahati, Assam, India</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
