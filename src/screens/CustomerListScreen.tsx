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
      {/* Search + Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#9BA8BA] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="text"
            enterKeyHint="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t(language, 'searchCustomersPlaceholder')}
            className="tm-input min-h-[46px] ps-10 pe-10"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute top-1/2 -translate-y-1/2 end-1.5 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#9BA8BA] hover:text-[#0B1424] dark:hover:text-[#F8F7F3]"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label={t(language, 'gender')}
            className="flex items-center gap-0.5 p-1 rounded-xl bg-[#0B1424]/[0.05] dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10"
          >
            {(['all', 'male', 'female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={genderFilter === g}
                onClick={() => onGenderFilterChange(g)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  genderFilter === g
                    ? 'bg-[#0B1424] text-[#F8F7F3] dark:bg-[#17263B] dark:text-[#D6A64B] border border-transparent dark:border-[#D6A64B]/35'
                    : 'text-[#515C6E] dark:text-[#9BA8BA] hover:text-[#0B1424] dark:hover:text-[#F8F7F3] border border-transparent'
                }`}
              >
                {g === 'all' ? (language === 'ur' ? 'سب' : 'All') : t(language, g)}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onAddCustomer}
            className="tm-btn-primary min-h-[44px] px-4 text-xs sm:text-sm whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-4 w-4" />
            <span>{t(language, 'addCustomer')}</span>
          </button>
        </div>
      </div>

      {/* Customer Directory Grid */}
      {customers.length === 0 ? (
        <div className="tm-card p-10 text-center">
          <p className="text-base font-semibold text-[#0B1424] dark:text-[#F8F7F3]">
            {searchQuery ? t(language, 'noSearchMatches') : t(language, 'noCustomersTitle')}
          </p>
          {!searchQuery && (
            <>
              <p className="mt-1.5 text-sm text-[#647082] dark:text-[#9BA8BA]">
                {t(language, 'noCustomersSub')}
              </p>
              <button
                type="button"
                onClick={onAddCustomer}
                className="tm-btn-primary mt-5 min-h-[44px] px-5 text-sm"
              >
                <UserPlus className="h-4 w-4" />
                <span>{t(language, 'addCustomer')}</span>
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {customers.map((customer) => (
            <button
              key={customer.id}
              type="button"
              onClick={() => onOpenCustomer(customer.id)}
              className="tm-card min-h-[70px] px-4 py-3 flex items-center justify-between gap-3 text-start hover:border-[#D6A64B]/55 transition-colors active:scale-[0.985]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {customer.avatarDataUrl ? (
                  <img
                    src={customer.avatarDataUrl}
                    alt={customer.fullName}
                    className="h-11 w-11 rounded-full object-cover shrink-0 border border-[#D6A64B]/35"
                  />
                ) : (
                  <div className="h-11 w-11 rounded-full bg-[#0B1424] dark:bg-[#17263B] border border-transparent dark:border-white/10 text-[#D6A64B] flex items-center justify-center font-semibold text-sm shrink-0">
                    {customer.fullName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="text-sm sm:text-[15px] font-semibold text-[#0B1424] dark:text-[#F8F7F3] truncate">
                    {customer.fullName}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#647082] dark:text-[#9BA8BA] tabular-nums">
                    <span className="truncate">{customer.phone || '—'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0">
                      {customer.measurementCount ?? 0} {t(language, 'measurements')}
                    </span>
                  </div>
                </div>
              </div>
              <Chevron className="h-4.5 w-4.5 text-[#9BA8BA] shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
