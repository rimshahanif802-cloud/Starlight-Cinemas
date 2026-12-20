import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquare, Server } from 'lucide-react';
import { CINEMA_ASSETS } from '../lib/assets';
import { CinemaImage } from '../components/CinemaImage';
import { Footer } from '../components/Footer';

const BOOKING_STAGES = [
  {
    number: '01.',
    title: 'Explore live listings in conversation',
    description:
      'Ask our AI Assistant in English, Urdu, or Roman Urdu to browse currently listed films, showtimes, cinema policies, and snack combos directly from our connected records.',
  },
  {
    number: '02.',
    title: 'Select tickets and confirm your total',
    description:
      'Choose your movie, preferred date, showtime, ticket count, and refreshments. Our backend calculates the itemized bill and asks for your approval before recording anything.',
  },
  {
    number: '03.',
    title: 'Automated booking, calendar, and email',
    description:
      'Once you share your contact details and confirm, the connected MCP tools save your booking, create a Google Calendar event, and dispatch a Gmail confirmation.',
  },
];

export function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0B1120]">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative min-h-[600px] lg:min-h-[84vh] flex items-center overflow-hidden border-b border-[#F8FAFC]/8">
          <div className="absolute inset-0">
            <CinemaImage
              src={CINEMA_ASSETS.heroAuditorium}
              alt="Starlight Cinema luxury auditorium with midnight navy velvet seats and gold aisle lighting"
              className="w-full h-full object-cover object-center"
              fallbackLabel="Starlight Cinema Auditorium"
            />
            {/* Measured gradient scrim for WCAG AA contrast */}
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#0B1120] via-[#0B1120]/82 to-[#0B1120]/25"
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-transparent to-[#0B1120]/45"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28 w-full">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#D4AF37] tracking-wide mb-4">
                Welcome to Starlight Cinema · Islamabad, Pakistan
              </p>

              <h1
                className="font-display font-semibold text-[#F8FAFC] leading-[1.08] tracking-tight"
                style={{ fontSize: 'clamp(2.5rem, 5vw, 4.25rem)', textWrap: 'balance' }}
              >
                Your Cinema. Your Experience.
              </h1>

              <p className="mt-6 text-base sm:text-lg text-[#CBD5E1] leading-relaxed max-w-xl">
                Plan your evening effortlessly through our conversational AI ticket booking
                system. Powered by an n8n AI Agent, MCP Client-Server architecture, and a
                RAG knowledge base, every inquiry draws directly from live cinema workflows.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-4">
                <Link
                  to="/chatbot"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B1120] bg-[#D4AF37] hover:bg-[#E5C76B] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1120] focus-visible:ring-[#D4AF37]"
                >
                  <MessageSquare className="w-4 h-4" />
                  Book Your Tickets
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-[#F8FAFC] bg-[#111827]/75 hover:bg-[#161F33] border border-[#F8FAFC]/20 hover:border-[#D4AF37]/60 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                >
                  <Server className="w-4 h-4 text-[#D4AF37]" />
                  Explore Our Services
                </Link>
              </div>

              <div className="mt-10 pt-6 border-t border-[#F8FAFC]/12 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#94A3B8]">
                <span>English, Urdu & Roman Urdu</span>
                <span aria-hidden="true">·</span>
                <span>Live n8n AI Agent</span>
                <span aria-hidden="true">·</span>
                <span>Calendar & Gmail Automation</span>
              </div>
            </div>
          </div>
        </section>

        {/* Cinema Experience Highlights — Asymmetric Editorial Grid */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-[#D4AF37] mb-2">The Starlight Standard</p>
              <h2
                className="font-display text-3xl sm:text-4xl font-semibold text-[#F8FAFC] leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Designed for quiet comfort from lobby arrival to closing credits
              </h2>
            </div>
            <p className="text-sm text-[#94A3B8] max-w-sm leading-relaxed">
              For live movie listings, showtimes, and current ticket pricing, consult our
              connected AI Assistant directly.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Large Primary Feature Card */}
            <article className="lg:col-span-7 bg-[#111827] border border-[#F8FAFC]/10 rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#0B1120]">
                <CinemaImage
                  src={CINEMA_ASSETS.lobbyIslamabad}
                  alt="Starlight Cinema evening foyer and waiting lounge in Islamabad"
                  className="w-full h-full object-cover"
                  fallbackLabel="Islamabad Flagship Lounge"
                  loading="lazy"
                />
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#94A3B8] mb-2">Islamabad, Pakistan · Flagship Venue</p>
                  <h3 className="font-display text-2xl font-semibold text-[#F8FAFC]">
                    An evening destination built around atmosphere
                  </h3>
                  <p className="mt-3 text-sm sm:text-[15px] text-[#94A3B8] leading-relaxed">
                    Fluted walnut interiors, subdued champagne lighting, and calm waiting lounges
                    set the pace before every screening. Ask our AI Assistant for venue directions,
                    accessibility details, or cinema guidelines stored in our RAG knowledge base.
                  </p>
                </div>
                <div className="mt-6">
                  <Link
                    to="/chatbot"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D4AF37] hover:text-[#E5C76B] transition-colors"
                  >
                    Ask about cinema details
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </article>

            {/* Two Stacked Companion Cards */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <article className="bg-[#111827] border border-[#F8FAFC]/10 rounded-xl overflow-hidden flex-1 flex flex-col">
                <div className="aspect-[16/9] lg:aspect-[4/3] w-full overflow-hidden bg-[#0B1120]">
                  <CinemaImage
                    src={CINEMA_ASSETS.acousticHall}
                    alt="Midnight navy velvet cinema recliner with brushed champagne gold armrests"
                    className="w-full h-full object-cover"
                    fallbackLabel="Auditorium Seating"
                    loading="lazy"
                  />
                </div>
                <div className="p-6">
                  <p className="text-xs text-[#94A3B8] mb-1.5">Projection & Seating</p>
                  <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                    Acoustic clarity & plush seating
                  </h3>
                  <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                    Deep midnight velvet recliners, calibrated surround sound, and generous sightlines
                    tailored for uninterrupted screenings.
                  </p>
                </div>
              </article>

              <article className="bg-[#111827] border border-[#F8FAFC]/10 rounded-xl overflow-hidden flex-1 flex flex-col">
                <div className="aspect-[16/9] lg:aspect-[4/3] w-full overflow-hidden bg-[#0B1120]">
                  <CinemaImage
                    src={CINEMA_ASSETS.gourmetConcessions}
                    alt="Cinema gourmet popcorn and sparkling beverage on dark slate counter"
                    className="w-full h-full object-cover"
                    fallbackLabel="Snacks and Combos"
                    loading="lazy"
                  />
                </div>
                <div className="p-6">
                  <p className="text-xs text-[#94A3B8] mb-1.5">Concessions</p>
                  <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                    Curated snacks and combo pairings
                  </h3>
                  <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                    Add refreshments during your booking chat and let the backend calculate your
                    updated total automatically before confirmation.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* How AI-Powered Booking Works */}
        <section className="border-t border-[#F8FAFC]/8 bg-[#111827]/40">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-medium text-[#D4AF37] mb-2">Conversational Booking</p>
              <h2
                className="font-display text-3xl sm:text-4xl font-semibold text-[#F8FAFC] leading-tight"
                style={{ textWrap: 'balance' }}
              >
                From movie discovery to confirmed ticket in one conversation
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {BOOKING_STAGES.map((stage) => (
                <div
                  key={stage.number}
                  className="pt-6 border-t border-[#D4AF37]/35 flex flex-col"
                >
                  <span className="font-display text-2xl font-semibold text-[#D4AF37] tabular-nums">
                    {stage.number}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-[#F8FAFC]">{stage.title}</h3>
                  <p className="mt-2.5 text-sm text-[#94A3B8] leading-relaxed">
                    {stage.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-14 pt-8 border-t border-[#F8FAFC]/8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <h3 className="text-lg font-semibold text-[#F8FAFC]">
                  Inspect the MCP Server architecture behind the assistant
                </h3>
                <p className="mt-1 text-sm text-[#94A3B8]">
                  Explore read-only backend queries, the RAG knowledge base, and the full n8n workflow diagram on our dedicated services page.
                </p>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-[#F8FAFC] border border-[#F8FAFC]/20 hover:border-[#D4AF37] hover:text-[#D4AF37] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Explore MCP Services
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
