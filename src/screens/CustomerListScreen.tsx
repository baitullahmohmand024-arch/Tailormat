import React from 'react';
import { ChevronLeft, ChevronRight, Search, UserPlus, X } from 'lucide-react';
import { isRtl, t } from '../i18n/translations';
import { Customer, Gender, Language } from '../types/models';

interface CustomerListScreenProps {
  language: Language;
  customers: Customer[];
  searchQuery: string;
  genderFilter: 'all' | Gender;
  onSearchChange: (q: string) => void;
  onGenderFilterChange: (g: 'all' | Gender) => void;
  onOpenCustomer: (customerId: string) => void;
  onAddCustomer: () => void;
}

export const CustomerListScreen: React.FC<CustomerListScreenProps> = ({
  language,
  customers,
  searchQuery,
  genderFilter,
  onSearchChange,
  onGenderFilterChange,
  onOpenCustomer,
  onAddCustomer,
}) => {
  const rtl = isRtl(language);
  const Chevron = rtl ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-4">
      {/* Search + Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#8C96A5] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t(language, 'searchCustomersPlaceholder')}
            className="w-full min-h-[48px] rounded-2xl bg-white dark:bg-[#101C30] border border-[#0B1424]/12 dark:border-white/12 ps-10 pe-10 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute top-1/2 -translate-y-1/2 end-2 min-h-[36px] min-w-[36px] flex items-center justify-center text-[#8C96A5] hover:text-[#0B1424] dark:hover:text-white"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-black/5 dark:bg-white/10">
            {(['all', 'male', 'female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onGenderFilterChange(g)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  genderFilter === g
                    ? 'bg-[#0B1424] text-[#D6A64B] dark:bg-[#D6A64B] dark:text-[#0B1424] shadow-sm'
                    : 'text-[#4B5565] dark:text-[#CBD2DC]'
                }`}
              >
                {g === 'all' ? (language === 'ur' ? 'سب' : 'All') : t(language, g)}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onAddCustomer}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] px-4 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-4 w-4" />
            <span>{t(language, 'addCustomer')}</span>
          </button>
        </div>
      </div>

      {/* Customer Cards List matching Reference Image */}
      {customers.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-10 text-center">
          <p className="text-base font-bold text-[#0B1424] dark:text-white">
            {searchQuery ? t(language, 'noSearchMatches') : t(language, 'noCustomersTitle')}
          </p>
          <p className="mt-1.5 text-sm text-[#8C96A5]">
            {searchQuery ? '' : t(language, 'noCustomersSub')}
          </p>
          {!searchQuery && (
            <button
              type="button"
              onClick={onAddCustomer}
              className="mt-5 min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#D6A64B] text-[#0B1424] px-5 py-2.5 text-sm font-bold hover:bg-[#E7C170] transition-colors"
            >
              <UserPlus className="h-4 w-4" />
              <span>{t(language, 'addCustomer')}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {customers.map((customer, index) => {
            const isTopHighlight = index === 0 && !searchQuery;
            return (
              <button
                key={customer.id}
                type="button"
                onClick={() => onOpenCustomer(customer.id)}
                className={`min-h-[72px] rounded-2xl border px-4 py-3.5 flex items-center justify-between gap-3 text-start transition-all ${
                  isTopHighlight
                    ? 'bg-[#F5E4B8] dark:bg-[#D6A64B]/20 border-[#D6A64B]/60 text-[#0B1424] dark:text-white shadow-sm'
                    : 'bg-white dark:bg-[#101C30] border-[#0B1424]/8 dark:border-white/10 hover:border-[#D6A64B]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {customer.avatarDataUrl ? (
                    <img
                      src={customer.avatarDataUrl}
                      alt={customer.fullName}
                      className="h-12 w-12 rounded-full object-cover shrink-0 border border-[#D6A64B]/50"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-[#0B1424] text-[#D6A64B] flex items-center justify-center font-bold text-base shrink-0">
                      {customer.fullName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="text-sm sm:text-base font-bold text-[#0B1424] dark:text-[#F8F7F3] truncate">
                      {customer.fullName}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-[#4B5565] dark:text-[#CBD2DC] tabular-nums">
                      <span className="truncate">{customer.phone || '—'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">
                        {customer.measurementCount ?? 0} {t(language, 'measurements')}
                      </span>
                    </div>
                  </div>
                </div>
                <Chevron className="h-5 w-5 text-[#4B5565] dark:text-[#CBD2DC] shrink-0" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
