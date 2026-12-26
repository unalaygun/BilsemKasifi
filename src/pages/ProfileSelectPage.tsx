import { type FormEvent, useState } from 'react';
import { Rocket, UserPlus, Trash2, Check, Star, ArrowLeft, GraduationCap } from 'lucide-react';
import { type AvatarBaseId, type ExplorerProfile, type GradeLevel } from '../types/profile';
import { CaptainPiko } from '../components/theme/CaptainPiko';
import { AstronautAvatar, AVATAR_PALETTES } from '../components/avatar/AstronautAvatar';

const AVATAR_STYLES: Array<{
  id: AvatarBaseId;
  label: string;
  bg: string;
  accent: string;
}> = [
  { id: 'astronaut-cyan', label: 'Turkuaz Kaşif', bg: '#00B8D9', accent: '#67E8F9' },
  { id: 'astronaut-gold', label: 'Yıldız Sarısı', bg: '#FFB800', accent: '#FDE68A' },
  { id: 'astronaut-violet', label: 'Nebula Moru', bg: '#8B5CF6', accent: '#DDD6FE' },
  { id: 'astronaut-emerald', label: 'Gezegen Yeşili', bg: '#10B981', accent: '#A7F3D0' },
];

interface ProfileSelectPageProps {
  profiles: ExplorerProfile[];
  activeProfileId: string | null;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (name: string, avatarBaseId: AvatarBaseId, gradeLevel?: GradeLevel) => void;
  onDeleteProfile: (profileId: string) => void;
  onGraduateProfile?: (profileId: string) => void;
  onCancel?: () => void;
}

export function ProfileSelectPage({
  profiles,
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
  onGraduateProfile,
  onCancel,
}: ProfileSelectPageProps) {
  const [name, setName] = useState('');
  const [selectedBase, setSelectedBase] = useState<AvatarBaseId>('astronaut-cyan');
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(2);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmGradId, setConfirmGradId] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMsg('Lütfen kaşif adını yaz (örneğin: Elif veya Deniz).');
      return;
    }
    setErrorMsg(null);
    onCreateProfile(trimmed, selectedBase, selectedGrade);
    setName('');
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-7 space-y-5 shadow-xl">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#67E8F9]">
              Çoklu Yerel Profil
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-[#F4F7FF]">
              Uzay Kaşifini Seç
            </h1>
          </div>
          {onCancel && activeProfileId && (
            <button
              type="button"
              onClick={onCancel}
              className="touch-target px-4 py-2 rounded-2xl border-2 border-[#283566] bg-[#0B1026]/80 text-[#F4F7FF] font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Üsse Dön
            </button>
          )}
        </div>

        <CaptainPiko
          mood="happy"
          message={
            profiles.length === 0
              ? 'Hoş geldin! İlk uzay kaşifini oluştur ve maceraya hemen başla.'
              : 'Hangi kaşif bugün uçuşa çıkıyor? Seçebilir veya yeni kaşif ekleyebilirsin.'
          }
        />

        {profiles.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-base sm:text-lg font-extrabold text-[#F4F7FF]">
              Kayıtlı Kaşifler ({profiles.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {profiles.map((profile) => {
                const isActive = profile.id === activeProfileId;
                const isConfirming = confirmDeleteId === profile.id;

                return (
                  <div
                    key={profile.id}
                    className={`rounded-2xl border-2 p-4 flex flex-col gap-3 transition ${
                      isActive
                        ? 'bg-[#00B8D9]/15 border-[#00B8D9]'
                        : 'bg-[#0B1026]/75 border-[#283566]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <AstronautAvatar avatar={profile.avatar} name={profile.name} size="md" />
                        <div className="min-w-0">
                          <p className="text-lg font-black text-[#F4F7FF] truncate">
                            {profile.name}
                          </p>
                          <p className="text-xs font-extrabold text-[#67E8F9]">
                            {profile.gradeLevel}. Sınıf
                          </p>
                          <p className="text-xs font-bold text-[#FFB800] inline-flex items-center gap-1 tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            {profile.stars} Yıldız Tozu
                          </p>
                        </div>
                      </div>

                      {!isConfirming ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(profile.id)}
                          aria-label={`${profile.name} profilini sil`}
                          className="touch-target px-3 rounded-xl border border-[#283566] text-[#A5B4DF] hover:text-[#FDE68A] hover:border-[#F59E0B] inline-flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteProfile(profile.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-3 py-2 rounded-xl bg-[#F59E0B] text-[#1A2238] text-xs font-extrabold cursor-pointer"
                          >
                            Evet, Sil
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-3 py-2 rounded-xl bg-[#162044] text-[#F4F7FF] text-xs font-bold cursor-pointer"
                          >
                            Vazgeç
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProfile(profile.id)}
                      className="touch-target w-full rounded-xl bg-[#FFB800] hover:bg-[#F59E0B] text-[#1A2238] font-extrabold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Check className="w-5 h-5" />
                      {isActive ? 'Bu Kaşifle Devam Et' : 'Kaşifi Seç'}
                    </button>

                    {onGraduateProfile && profile.gradeLevel < 3 && (
                      confirmGradId === profile.id ? (
                        <div className="rounded-xl bg-[#162044] border border-[#00B8D9] p-2.5 space-y-2 text-xs">
                          <p className="font-bold text-[#C7D2FE]">
                            Puanlar sıfırlanır, avatar/ekipmanlar korunur. {profile.gradeLevel + 1}. sınıfa geçilsin mi?
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onGraduateProfile(profile.id);
                                setConfirmGradId(null);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#10B981] text-[#0B1026] font-black cursor-pointer"
                            >
                              Evet, Mezun Ol
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmGradId(null)}
                              className="px-3 py-1.5 rounded-lg bg-[#0B1026] text-[#F4F7FF] font-bold cursor-pointer"
                            >
                              Vazgeç
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmGradId(profile.id)}
                          className="min-h-[40px] w-full rounded-xl border border-[#283566] bg-[#162044]/80 hover:border-[#10B981] text-[#6EE7B7] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <GraduationCap className="w-4 h-4" />
                          {profile.gradeLevel + 1}. Sınıfa Mezun Ol
                        </button>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Create New Profile Card (Bright clear input area) */}
      <section className="rounded-3xl bg-[#FAFBFD] text-[#1A2238] border-2 border-[#D8E2F3] p-5 sm:p-7 shadow-lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2 text-base font-extrabold text-[#00B8D9]">
              <UserPlus className="w-5 h-5" />
              <span>Yeni Kaşif Oluştur</span>
            </div>
            <div className="flex items-center gap-2.5">
              <AstronautAvatar
                avatar={{
                  baseId: selectedBase,
                  helmetId: 'helmet-classic',
                  suitId: 'suit-classic',
                  companionId: null,
                }}
                name={name.trim() || 'Yeni Kaşif'}
                size="md"
              />
              <span className="text-xs font-extrabold text-[#475569]">
                {AVATAR_PALETTES[selectedBase].label}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="explorer-name" className="block text-base font-extrabold">
              Kaşifin Adı
            </label>
            <input
              id="explorer-name"
              type="text"
              maxLength={24}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Örn: Zeynep, Kerem..."
              className="w-full min-h-[56px] px-4 rounded-2xl border-2 border-[#D8E2F3] bg-white text-lg font-bold text-[#1A2238] focus:outline-none focus:border-[#00B8D9]"
            />
            {errorMsg && (
              <p role="alert" className="text-sm font-bold text-[#B45309] bg-[#FEF3C7] px-3 py-2 rounded-xl">
                {errorMsg}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <span className="block text-base font-extrabold">Sınıfını Seç</span>
            <div className="grid grid-cols-3 gap-2.5">
              {([1, 2, 3] as GradeLevel[]).map((g) => {
                const active = selectedGrade === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSelectedGrade(g)}
                    aria-pressed={active}
                    className={`touch-target rounded-2xl border-2 px-3 py-2.5 font-extrabold text-sm sm:text-base cursor-pointer transition ${
                      active
                        ? 'border-[#00B8D9] bg-[#E6F9FC] text-[#1A2238]'
                        : 'border-[#D8E2F3] bg-white hover:border-[#94A3B8] text-[#1A2238]'
                    }`}
                  >
                    {g}. Sınıf
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-base font-extrabold">Uzay Rengini Seç</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {AVATAR_STYLES.map((style) => {
                const active = selectedBase === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setSelectedBase(style.id)}
                    aria-pressed={active}
                    className={`touch-target rounded-2xl border-2 px-3 py-2.5 flex items-center gap-2.5 font-extrabold text-sm cursor-pointer transition ${
                      active
                        ? 'border-[#00B8D9] bg-[#E6F9FC]'
                        : 'border-[#D8E2F3] bg-white hover:border-[#94A3B8]'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full shrink-0 border border-[#1A2238]/20"
                      style={{ backgroundColor: style.bg }}
                    />
                    <span className="truncate">{style.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="touch-target btn-3d w-full sm:w-auto px-8 py-3 rounded-2xl bg-[#FFB800] hover:bg-[#F59E0B] text-[#1A2238] text-lg font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Rocket className="w-5 h-5" />
            Uzaya Katıl
          </button>
        </form>
      </section>
    </div>
  );
}
