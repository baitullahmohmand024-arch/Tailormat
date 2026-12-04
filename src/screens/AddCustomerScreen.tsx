import React, { useRef, useState } from 'react';
import { Camera, Check, MessageSquare, User, X } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { t } from '../i18n/translations';
import { Customer, Gender, Language } from '../types/models';
import { readAndResizeImageFile } from '../utils/imageHelper';
import { validateCustomerPhone } from '../utils/smsUtils';

interface AddCustomerScreenProps {
  language: Language;
  welcomeSmsEnabled?: boolean;
  welcomeSmsLanguage?: Language;
  onCheckDuplicate: (name: string, phone: string) => Promise<Customer | null>;
  onSave: (input: {
    fullName: string;
    phone: string;
    address: string;
    gender: Gender;
    notes: string;
    avatarDataUrl: string | null;
    smsConsent: boolean;
  }) => Promise<void>;
  onOpenExistingCustomer: (customerId: string) => void;
}

export const AddCustomerScreen: React.FC<AddCustomerScreenProps> = ({
  language,
  welcomeSmsEnabled = false,
  welcomeSmsLanguage = 'en',
  onCheckDuplicate,
  onSave,
  onOpenExistingCustomer,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [notes, setNotes] = useState('');
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | null>(null);
  const [smsConsent, setSmsConsent] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [duplicateCustomer, setDuplicateCustomer] = useState<Customer | null>(null);
  const submitLockRef = useRef(false);

  const isUrdu = language === 'ur';
  const phoneCheck = validateCustomerPhone(phone);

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

  const commitSave = async () => {
    if (submitLockRef.current) return;
    submitLockRef.current = true;
    setSaving(true);
    try {
      await onSave({
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        gender,
        notes: notes.trim(),
        avatarDataUrl,
        smsConsent: Boolean(welcomeSmsEnabled && smsConsent && phoneCheck.valid),
      });
    } finally {
      setSaving(false);
      submitLockRef.current = false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current) return;
    if (!fullName.trim()) {
      setError(isUrdu ? 'براہ کرم گاہک کا نام درج کریں' : 'Customer name is required.');
      return;
    }
    setError('');
    const dup = await onCheckDuplicate(fullName, phone);
    if (dup) {
      setDuplicateCustomer(dup);
      return;
    }
    await commitSave();
  };

  return (
    <div className="max-w-xl mx-auto">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white dark:bg-[#101C30] border border-[#0B1424]/8 dark:border-white/10 p-5 sm:p-7 shadow-sm space-y-5"
      >
        {/* Circular Camera Avatar Picker matching Reference Image */}
        <div className="flex flex-col items-center">
          <div className="relative">
            <label className="h-24 w-24 rounded-full bg-[#0B1424]/8 dark:bg-white/10 border-2 border-dashed border-[#0B1424]/25 dark:border-white/20 flex items-center justify-center overflow-hidden cursor-pointer hover:border-[#D6A64B] transition-colors">
              {avatarDataUrl ? (
                <img src={avatarDataUrl} alt="Customer avatar" className="h-full w-full object-cover" />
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
            placeholder="e.g. Bait Ullah"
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
            placeholder="0300-1234567"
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
            placeholder={isUrdu ? 'شہر یا محلہ (اختیاری)' : 'e.g. Mohmand, KPK'}
            className="w-full min-h-[48px] rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 px-4 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
          />
        </div>

        {/* Gender Segmented Toggle matching Reference Image */}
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
                  ? 'bg-[#0B1424] text-[#D6A64B] border-[#0B1424] dark:bg-[#D6A64B] dark:text-[#0B1424] dark:border-[#D6A64B]'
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
                  ? 'bg-[#0B1424] text-[#D6A64B] border-[#0B1424] dark:bg-[#D6A64B] dark:text-[#0B1424] dark:border-[#D6A64B]'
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
            placeholder={isUrdu ? 'خاص ہدایات یا فٹنگ نوٹ...' : 'e.g. Special size, collar preference...'}
            className="w-full rounded-xl bg-[#F8F7F3] dark:bg-[#0B1424] border border-[#0B1424]/15 dark:border-white/15 p-3.5 text-sm text-[#0B1424] dark:text-white focus:outline-none focus:border-[#D6A64B]"
          />
        </div>

        {/* Explicit Customer Consent for Automatic Welcome SMS */}
        {welcomeSmsEnabled && (
          <div className="rounded-2xl bg-[#0B1424]/[0.03] dark:bg-[#0B1424] border border-[#D6A64B]/40 p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#9F7422] dark:text-[#D6A64B]">
              <MessageSquare className="h-4 w-4 shrink-0" />
              <span>
                {isUrdu
                  ? `خودکار خوش آمدید ایس ایم ایس (${welcomeSmsLanguage === 'ur' ? 'اردو' : 'English'})`
                  : `Automatic Welcome SMS (${welcomeSmsLanguage === 'ur' ? 'اردو' : 'English'})`}
              </span>
            </div>

            <label
              className={`flex items-start gap-3 text-xs leading-relaxed ${
                phoneCheck.valid
                  ? 'cursor-pointer text-[#0B1424] dark:text-[#F8F7F3]'
                  : 'opacity-60 cursor-not-allowed text-[#647082] dark:text-[#9BA8BA]'
              }`}
            >
              <input
                type="checkbox"
                checked={smsConsent && phoneCheck.valid}
                disabled={!phoneCheck.valid}
                onChange={(e) => setSmsConsent(e.target.checked)}
                className="mt-0.5 h-4.5 w-4.5 rounded border-[#D6A64B] accent-[#D6A64B] shrink-0"
              />
              <span>
                {isUrdu
                  ? 'گاہک نے ایس ایم ایس وصول کرنے کی اجازت دی ہے۔ محفوظ کرنے کے بعد اس نمبر پر میرے موبائل سم سے خوش آمدید پیغام بھیجیں (سم ایس ایم ایس چارجز لاگو ہو سکتے ہیں)۔'
                  : 'Customer agreed to receive SMS communication. Send the personalized welcome SMS via my SIM after saving (standard carrier SMS charges may apply).'}
              </span>
            </label>

            {!phoneCheck.valid && (
              <p className="text-[11px] text-[#647082] dark:text-[#9BA8BA]">
                {isUrdu
                  ? 'خوش آمدید پیغام بھیجنے کے لیے درست فون نمبر درج کریں۔'
                  : 'Enter a valid phone number above to enable the welcome SMS.'}
              </p>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full min-h-[50px] flex items-center justify-center gap-2 rounded-2xl bg-[#D6A64B] hover:bg-[#E7C170] text-[#0B1424] font-bold text-base shadow-sm transition-colors disabled:opacity-60"
        >
          <Check className="h-5 w-5" />
          <span>{t(language, 'saveCustomer')}</span>
        </button>
      </form>

      <ConfirmDialog
        open={Boolean(duplicateCustomer)}
        title={t(language, 'duplicateWarningTitle')}
        message={`${t(language, 'duplicateWarningBody')} (${duplicateCustomer?.fullName ?? ''}${
          duplicateCustomer?.phone ? ` · ${duplicateCustomer.phone}` : ''
        })`}
        confirmLabel={t(language, 'openExisting')}
        cancelLabel={t(language, 'saveAnyway')}
        onConfirm={() => {
          if (duplicateCustomer) {
            const id = duplicateCustomer.id;
            setDuplicateCustomer(null);
            onOpenExistingCustomer(id);
          }
        }}
        onCancel={() => {
          setDuplicateCustomer(null);
          void commitSave();
        }}
      />
    </div>
  );
};
