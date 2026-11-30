import { ChevronRight } from 'lucide-react';
import type { Language } from '../types/mandi';
import { SUPPORTED_LANGUAGES } from '../utils/speechContent';
import { BrandMark } from './BrandMark';

interface WelcomeScreenProps {
  onSelectLanguage: (lang: Language) => void;
}

export function WelcomeScreen({ onSelectLanguage }: WelcomeScreenProps) {
  return (
    <main className="min-h-screen flex flex-col justify-between bg-[#F6F9F6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl mx-auto flex-1 flex flex-col justify-center">
        <section className="bg-white rounded-3xl border border-emerald-950/10 p-6 sm:p-10 shadow-xs">
          {/* Logo & Title */}
          <div className="flex flex-col items-center text-center">
            <BrandMark size="lg" />
            <h1 className="mt-5 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#112418]">
              Kisan Awaaz
            </h1>
            <p className="mt-2 text-base sm:text-lg text-[#3D5244] font-medium">
              Your voice assistant for mandi prices.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-emerald-950/10">
            <p className="text-center text-base sm:text-lg font-bold text-[#112418]">
              Choose your language / భాష ఎంచుకోండి
            </p>
            <p className="mt-1 text-center text-sm text-[#3D5244]">
              अपनी भाषा चुनें
            </p>

            {/* Two Large Language Selection Cards */}
            <div
              className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
              role="group"
              aria-label="Language selection"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onSelectLanguage(lang.code)}
                  className="group min-h-[112px] w-full rounded-2xl bg-[#F6F9F6] hover:bg-emerald-700 border-2 border-emerald-700/25 hover:border-emerald-700 p-5 sm:p-6 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/30 flex items-center justify-between gap-4"
                >
                  <div>
                    <span className="block text-2xl sm:text-3xl font-extrabold text-[#112418] group-hover:text-white leading-tight">
                      {lang.nativeName} – {lang.englishName}
                    </span>
                    <span className="mt-2 block text-sm text-[#3D5244] group-hover:text-emerald-50 font-medium leading-snug">
                      {lang.welcomeSubtitle}
                    </span>
                  </div>
                  <ChevronRight
                    className="w-6 h-6 text-emerald-700 group-hover:text-white shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      <footer className="w-full max-w-2xl mx-auto mt-8 text-center text-xs text-[#3D5244] space-y-1">
        <p>
          Browser-based voice call simulation for daily mandi prices. Does not place real phone calls or connect to WhatsApp.
        </p>
      </footer>
    </main>
  );
}
