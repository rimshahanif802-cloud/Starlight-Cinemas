import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';

export function Footer() {
  return (
    <footer className="border-t border-[#F8FAFC]/8 bg-[#0B1120]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-10">
          <div className="max-w-sm">
            <Link to="/" className="inline-flex items-center gap-2.5 text-[#F8FAFC]">
              <BrandMark className="w-5 h-5" />
              <span className="font-display text-lg font-semibold tracking-tight">Starlight Cinema</span>
            </Link>
            <p className="mt-3 text-sm text-[#94A3B8] leading-relaxed">
              Your Cinema. Your Experience. Automated movie inquiry and ticket reservation
              experience located in Islamabad, Pakistan.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:gap-16 text-sm">
            <div>
              <h3 className="font-medium text-[#F8FAFC] mb-3">Navigation</h3>
              <ul className="space-y-2.5 text-[#94A3B8]">
                <li>
                  <Link to="/" className="hover:text-[#D4AF37] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/chatbot" className="hover:text-[#D4AF37] transition-colors">
                    AI Assistant
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-[#D4AF37] transition-colors">
                    MCP Services
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-[#F8FAFC] mb-3">Location</h3>
              <p className="text-[#94A3B8] leading-relaxed">
                Islamabad, Pakistan
                <br />
                English · Urdu · Roman Urdu
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#F8FAFC]/8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#94A3B8]">
          <p>© {new Date().getFullYear()} Starlight Cinema. AI Ticket Booking System.</p>
          <p>Powered by n8n AI Agent · MCP Client-Server Architecture · RAG</p>
        </div>
      </div>
    </footer>
  );
}
