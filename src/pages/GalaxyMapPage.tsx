import { Lock, Play, Star, Flame, CalendarCheck, Brain, Zap, Swords, GraduationCap } from 'lucide-react';
import {
  ALL_CATEGORIES,
  type CategoryProgress,
  type DifficultyLevel,
  type QuestionCategory,
} from '../types/profile';
import { CATEGORY_META } from '../types/question';
import { CaptainPiko } from '../components/theme/CaptainPiko';
import {
  DIFFICULTY_META,
  DIFFICULTY_ORDER,
  getCategoryTotalStars,
  getGalaxyTotalStars,
  getStarsForDifficulty,
  isDifficultyUnlocked,
} from '../gamification/progression';
import { getDailyCategories, getLocalDateKey } from '../gamification/dailyTasks';

interface GalaxyMapPageProps {
  explorerName: string;
  progress: Record<QuestionCategory, CategoryProgress>;
  streakDays?: number;
  dailyTasksDate?: string | null;
  dailyTasksCompleted?: number;
  onStartMission: (category: QuestionCategory, difficulty: DifficultyLevel) => void;
  onStartSmartTraining?: () => void;
  onStartSpeedArena?: () => void;
  onStartDuel?: () => void;
  onStartStage2?: () => void;
}

function PlanetBadge({ color, index }: { color: string; index: number }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className="w-14 h-14 shrink-0"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="32" cy="32" r="22" fill={color} />
      <circle cx="24" cy="24" r="6" fill="#FFFFFF" opacity="0.25" />
      {index % 2 === 0 && (
        <ellipse
          cx="32"
          cy="32"
          rx="30"
          ry="8"
          fill="none"
          stroke="#FFB800"
          strokeWidth="3.5"
          transform="rotate(-20 32 32)"
        />
      )}
    </svg>
  );
}

export function GalaxyMapPage({
  explorerName,
  progress,
  streakDays = 0,
  dailyTasksDate = null,
  dailyTasksCompleted = 0,
  onStartMission,
  onStartSmartTraining,
  onStartSpeedArena,
  onStartDuel,
  onStartStage2,
}: GalaxyMapPageProps) {
  const totalStars = getGalaxyTotalStars(progress);
  const maxStars = ALL_CATEGORIES.length * 9;
  const percent = Math.round((totalStars / maxStars) * 100);
  const todayKey = getLocalDateKey();
  const dailyDone = dailyTasksDate === todayKey ? Math.min(3, dailyTasksCompleted) : 0;
  const dailyCategories = getDailyCategories(todayKey);

  return (
    <div className="space-y-6">
      {/* Galaxy Header & Progress */}
      <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-7 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#67E8F9]">
              Hazırlık Dünyası • 10 Gezegen
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-[#F4F7FF]">
              Galaksi Haritası
            </h1>
          </div>

          <div className="px-4 py-2 rounded-2xl bg-[#0B1026]/80 border border-[#283566] flex items-center gap-2 text-sm sm:text-base font-extrabold tabular-nums">
            <Star className="w-5 h-5 text-[#FFB800] fill-current" />
            <span className="text-[#F4F7FF]">
              {totalStars} / {maxStars}
            </span>
            <span className="text-xs text-[#A5B4DF]">({percent}%)</span>
          </div>
        </div>

        <div className="w-full h-3.5 rounded-full bg-[#0B1026] border border-[#283566] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#00B8D9] to-[#FFB800] transition-all duration-300"
            style={{ width: `${Math.max(4, percent)}%` }}
          />
        </div>

        <CaptainPiko
          mood="happy"
          message={`Hazır mısın ${explorerName}? Bir gezegen seç ve Çaylak seviyesinden başlayarak yıldızları topla!`}
        />
      </section>

      {/* Daily 3 Space Tasks & Streak */}
      <section
        aria-label="Günlük Uzay Görevleri"
        className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-6 space-y-4 shadow-lg"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CalendarCheck className="w-6 h-6 text-[#67E8F9]" />
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#F4F7FF]">
                Bugünün 3 Uzay Görevi
              </h2>
              <p className="text-xs sm:text-sm font-bold text-[#A5B4DF]">
                3 görevi tamamla, +25 Yıldız Tozu ve Yıldız Sandığı kazan!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold tabular-nums">
            <span className="px-3 py-1.5 rounded-xl bg-[#0B1026]/80 border border-[#283566] text-[#FFB800] inline-flex items-center gap-1.5">
              <Flame className="w-4 h-4 fill-current" />
              {streakDays} Günlük Seri
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-[#00B8D9]/20 border border-[#00B8D9]/50 text-[#67E8F9]">
              {dailyDone}/3 Tamamlandı
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {dailyCategories.map((cat, i) => {
            const meta = CATEGORY_META[cat];
            const isCompleted = i < dailyDone;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onStartMission(cat, 'rookie')}
                className={`touch-target rounded-2xl border-2 p-3.5 text-left flex items-center justify-between gap-3 cursor-pointer transition ${
                  isCompleted
                    ? 'bg-[#16A34A]/15 border-[#16A34A]/60 text-[#F4F7FF]'
                    : 'bg-[#0B1026]/80 border-[#283566] hover:border-[#FFB800] text-[#F4F7FF]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#67E8F9]">
                    {i + 1}. Görev {isCompleted ? '✓' : ''}
                  </p>
                  <p className="text-sm sm:text-base font-black truncate">{meta.planetName}</p>
                </div>
                <Play className="w-5 h-5 text-[#FFB800] fill-current shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Smart Weak-Planet Training */}
      {onStartSmartTraining && (
        <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#00B8D9]/60 p-5 flex flex-wrap items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#00B8D9]/20 border border-[#00B8D9] text-[#67E8F9] flex items-center justify-center shrink-0">
              <Brain className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-[#F4F7FF]">
                Kaptan Piko’nun Özel Antrenmanı
              </h2>
              <p className="text-xs sm:text-sm font-bold text-[#C7D2FE]">
                En çok gelişim gerektiren gezegenlerden senin için 5 karma soru seçer.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onStartSmartTraining}
            className="touch-target btn-3d px-5 py-2.5 rounded-2xl bg-[#00B8D9] text-[#0B1026] font-black text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            Özel Antrenmana Başla
          </button>
        </section>
      )}

      {/* Speed & Attention Arena */}
      {onStartSpeedArena && (
        <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#FFB800]/60 p-5 flex flex-wrap items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#FFB800]/20 border border-[#FFB800] text-[#FFB800] flex items-center justify-center shrink-0">
              <Zap className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-[#F4F7FF]">
                Meteor Yağmuru (60 Sn Hız &amp; Dikkat)
              </h2>
              <p className="text-xs sm:text-sm font-bold text-[#C7D2FE]">
                Farklı olan şekli hızla yakala, görsel tarama hızını artır!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onStartSpeedArena}
            className="touch-target btn-3d px-5 py-2.5 rounded-2xl bg-[#FFB800] text-[#1A2238] font-black text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Zap className="w-4 h-4" />
            Hız Arenasına Gir
          </button>
        </section>
      )}

      {/* 1v1 Friendly Space Duel */}
      {onStartDuel && (
        <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#EC4899]/60 p-5 flex flex-wrap items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#EC4899]/20 border border-[#EC4899] text-[#F9A8D4] flex items-center justify-center shrink-0">
              <Swords className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-[#F4F7FF]">
                1v1 Dostça Uzay Düellosu
              </h2>
              <p className="text-xs sm:text-sm font-bold text-[#C7D2FE]">
                Kozmik Ada ile 5 soruluk eğlenceli zeka yarışına çık!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onStartDuel}
            className="touch-target btn-3d px-5 py-2.5 rounded-2xl bg-[#EC4899] text-white font-black text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Swords className="w-4 h-4" />
            Düelloya Başla
          </button>
        </section>
      )}

      {/* Stage 2: Individual Evaluation Hub */}
      {onStartStage2 && (
        <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#10B981]/60 p-5 flex flex-wrap items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#10B981]/20 border border-[#10B981] text-[#6EE7B7] flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-[#F4F7FF]">
                2. Aşama: Uzman Galaksisi (ASİS / WISC)
              </h2>
              <p className="text-xs sm:text-sm font-bold text-[#C7D2FE]">
                Ters sayı dizisi, küplerle desen kurma, olay sıralama ve sözel muhakeme!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onStartStage2}
            className="touch-target btn-3d px-5 py-2.5 rounded-2xl bg-[#10B981] text-[#0B1026] font-black text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <GraduationCap className="w-4 h-4" />
            2. Aşamaya Geç
          </button>
        </section>
      )}

      {/* 10 Planets Grid */}
      <section aria-label="Gezegen Listesi" className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {ALL_CATEGORIES.map((category, index) => {
          const meta = CATEGORY_META[category];
          const catProgress = progress[category];
          const catStars = getCategoryTotalStars(catProgress);

          return (
            <article
              key={category}
              className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 flex flex-col gap-4 shadow-lg"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <PlanetBadge color={meta.accent} index={index} />
                  <div className="min-w-0">
                    <span className="text-xs font-extrabold uppercase tracking-wide text-[#67E8F9]">
                      {meta.title}
                    </span>
                    <h2 className="text-lg sm:text-xl font-black text-[#F4F7FF] truncate">
                      {meta.planetName}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#C7D2FE] line-clamp-2">
                      {meta.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 px-3 py-1.5 rounded-xl bg-[#0B1026]/85 border border-[#283566] text-xs font-extrabold text-[#FFB800] inline-flex items-center gap-1 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {catStars}/9
                </div>
              </div>

              {/* 3 Difficulty Launch Buttons */}
              <div className="grid grid-cols-3 gap-2.5">
                {DIFFICULTY_ORDER.map((diff) => {
                  const unlocked = isDifficultyUnlocked(catProgress, diff);
                  const earned = getStarsForDifficulty(catProgress, diff);
                  const diffInfo = DIFFICULTY_META[diff];

                  return (
                    <button
                      key={diff}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onStartMission(category, diff)}
                      aria-label={`${meta.planetName} ${diffInfo.label} seviyesi${
                        unlocked ? '' : ' (Kilitli)'
                      }`}
                      className={`touch-target rounded-2xl border-2 px-2.5 py-2.5 flex flex-col items-center justify-center gap-1 transition ${
                        unlocked
                          ? 'bg-[#0B1026]/90 border-[#283566] hover:border-[#00B8D9] text-[#F4F7FF] cursor-pointer btn-3d'
                          : 'bg-[#0B1026]/40 border-[#1E293B] text-[#64748B] cursor-not-allowed opacity-70'
                      }`}
                    >
                      <span className="text-xs sm:text-sm font-black inline-flex items-center gap-1">
                        {unlocked ? (
                          <Play className="w-3.5 h-3.5 text-[#FFB800] fill-current" />
                        ) : (
                          <Lock className="w-3.5 h-3.5" />
                        )}
                        {diffInfo.label}
                      </span>

                      <div className="flex items-center gap-0.5" aria-hidden="true">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= earned
                                ? 'text-[#FFB800] fill-current'
                                : 'text-[#334155]'
                            }`}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
