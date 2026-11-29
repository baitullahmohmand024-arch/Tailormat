import React, { useState } from 'react';
import { Camera, Check, User, X } from 'lucide-react';
import { t } from '../i18n/translations';
import { Customer, Gender, Language } from '../types/models';
import { readAndResizeImageFile } from '../utils/imageHelper';

interface EditCustomerScreenProps {
  language: Language;
  customer: Customer;
  onSave: (input: {
    fullName: string;
    phone: string;
    address: string;
    gender: Gender;
    notes: string;
    avatarDataUrl: string | null;
  }) => Promise<void>;
}

export const EditCustomerScreen: React.FC<EditCustomerScreenProps> = ({
  language,
  customer,
  onSave,
}) => {
  const [fullName, setFullName] = useState(customer.fullName);
  const [phone, setPhone] = useState(customer.phone);
  const [address, setAddress] = useState(customer.address ?? '');
  const [gender, setGender] = useState<Gender>(customer.gender);
  const [notes, setNotes] = useState(customer.notes);
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | null>(customer.avatarDataUrl);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndResizeImageFile(file, 256);
      setAvatarDataUrl(dataUrl);
    } catch {
      setError('Could not load selected image.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError(language === 'ur' ? 'براہ کرم گاہک کا نام درج کریں' : 'Customer name is required.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSave({
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        gender,
        notes: notes.trim(),
        avatarDataUrl,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-5 sm:p-7 shadow-sm space-y-5"
      >
        <div className="flex flex-col items-center">
          <div className="relative">
            <label className="h-24 w-24 rounded-full bg-[#0B1424]/8 dark:bg-white/10 border-2 border-dashed border-[#0B1424]/25 dark:border-white/20 flex items-center justify-center overflow-hidden cursor-pointer hover:border-[#D6A64B] transition-colors">
              {avatarDataUrl ? (
                <img src={avatarDataUrl} alt={fullName} className="h-full w-full object-cover" />
              ) : (
                <Camera className="h-7 w-7 text-[#0B1424] dark:text-[#D6A64B]" />
              )}
              <input type="file" accept="image/*" onChange={handlePhotoSelect} className="hidden" />
            </label>
            {avatarDataUrl && (
              <button
                type="button"
                onClick={() => setAvatarDataUrl(null)}
                className="absolute -top-1 -end-1 h-7 w-7 rounded-full bg-red-600 text-white flex items-center justify-center shadow"
                aria-label="Remove photo"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
            {t(language, 'customerName')} *
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full min-h-[48px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-4 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
            {t(language, 'phoneNumber')}
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full min-h-[48px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-4 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
            {t(language, 'customerAddress')}
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full min-h-[48px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-4 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
            {t(language, 'gender')}
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setGender('male')}
              className={`min-h-[48px] rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold transition-colors ${
                gender === 'male'
                  ? 'bg-[#0B1424] text-[#D6A64B] border-[#0B1424] dark:bg-[#D6A64B] dark:text-[#0B1424]'
                  : 'bg-[#F8F7F3] dark:bg-[#0B1424] text-[#4B5565] dark:text-[#CBD2DC] border-[#0B1424]/15 dark:border-white/15'
              }`}
            >
              <User className="h-4 w-4" />
              <span>{t(language, 'male')}</span>
            </button>
            <button
              type="button"
              onClick={() => setGender('female')}
              className={`min-h-[48px] rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold transition-colors ${
                gender === 'female'
                  ? 'bg-[#0B1424] text-[#D6A64B] border-[#0B1424] dark:bg-[#D6A64B] dark:text-[#0B1424]'
                  : 'bg-[#F8F7F3] dark:bg-[#0B1424] text-[#4B5565] dark:text-[#CBD2DC] border-[#0B1424]/15 dark:border-white/15'
              }`}
            >
              <User className="h-4 w-4" />
              <span>{t(language, 'female')}</span>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4B5565] dark:text-[#CBD2DC] mb-1.5">
            {t(language, 'notesOptional')}
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 p-3.5 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full min-h-[50px] flex items-center justify-center gap-2 rounded-2xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] font-bold text-base shadow-sm transition-colors disabled:opacity-60"
        >
          <Check className="h-5 w-5" />
          <span>{t(language, 'updateCustomer')}</span>
        </button>
      </form>
    </div>
  );
};
