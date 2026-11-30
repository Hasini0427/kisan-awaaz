import { Calendar, MapPin } from 'lucide-react';
import type { Language, MandiRecord } from '../types/mandi';
import { formatRupees } from '../services/mandiApi';
import {
  UI_COPY,
  formatReportDateForLanguage,
  getLocalizedStateName,
} from '../utils/speechContent';

interface MandiCardProps {
  record: MandiRecord;
  isTopModalPrice: boolean;
  language: Language;
}

export function MandiCard({ record, isTopModalPrice, language }: MandiCardProps) {
  const copy = UI_COPY[language];
  const marketName = record.market?.trim() || (language === 'te' ? 'మార్కెట్' : 'मंडी');
  const district = record.district?.trim();
  const localizedState = record.state?.trim()
    ? getLocalizedStateName(record.state.trim(), language)
    : '';
  const locationLine = [district, localizedState].filter(Boolean).join(', ');
  const variety = record.variety?.trim() || copy.notReportedText;
  const grade = record.grade?.trim() || copy.notReportedText;
  const formattedDate =
    formatReportDateForLanguage(record.date, language) ||
    record.date?.trim() ||
    copy.notReportedText;

  const modalFormatted = formatRupees(record.modal_price, copy.notReportedText);
  const minFormatted = formatRupees(record.min_price, copy.notReportedText);
  const maxFormatted = formatRupees(record.max_price, copy.notReportedText);

  return (
    <article
      className={`rounded-2xl bg-white p-5 border transition-colors ${
        isTopModalPrice
          ? 'border-emerald-700/45 bg-emerald-50/30'
          : 'border-emerald-950/10'
      }`}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            {isTopModalPrice && (
              <p className="text-xs font-bold text-emerald-800 mb-1">
                {copy.highestModalLabel}
              </p>
            )}
            <h3 className="text-lg font-bold text-[#112418] leading-snug break-words">
              {marketName}
            </h3>
            {locationLine && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-[#3D5244]">
                <MapPin className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>{locationLine}</span>
              </p>
            )}
          </div>

          <div className="text-left sm:text-right shrink-0">
            <p className="text-xs font-semibold text-[#3D5244]">{copy.modalPriceLabel}</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-800 tabular-nums tracking-tight">
              {modalFormatted}
            </p>
            <p className="text-xs text-[#3D5244]">{copy.perQuintalUnit}</p>
          </div>
        </div>

        <div className="pt-3 border-t border-emerald-950/10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <span className="block text-xs text-[#3D5244]">{copy.minMaxLabel}</span>
            <span className="font-semibold text-[#112418] tabular-nums">
              {minFormatted} – {maxFormatted}
            </span>
          </div>

          <div>
            <span className="block text-xs text-[#3D5244]">{copy.varietyGradeLabel}</span>
            <span className="font-medium text-[#112418]">
              {variety} <span aria-hidden="true">·</span> {grade}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[#3D5244]">
          <Calendar className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>
            {copy.reportDateLabel}:{' '}
            <strong className="font-semibold text-[#112418] tabular-nums">
              {formattedDate}
            </strong>
          </span>
        </div>
      </div>
    </article>
  );
}
