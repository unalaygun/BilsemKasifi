import { useState } from 'react';
import { Trophy, Award, Star, Lock, FileBadge } from 'lucide-react';
import { type ExplorerProfile } from '../types/profile';
import { BADGE_CATALOG } from '../gamification/badges';
import { buildWeeklyLeague, LEAGUE_META } from '../gamification/league';
import { CaptainPiko } from '../components/theme/CaptainPiko';
import { CertificateModal } from '../components/modals/CertificateModal';

interface LeagueBadgesPageProps {
  profile: ExplorerProfile;
}

export function LeagueBadgesPage({ profile }: LeagueBadgesPageProps) {
  const [showCert, setShowCert] = useState(false);
  const { tier, entries } = buildWeeklyLeague(profile.name, profile.stars);
  const leagueInfo = LEAGUE_META[tier];
  const unlockedCount = profile.badges.length;

  return (
    <div className="space-y-6">
      {/* Weekly Space League */}
      <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-7 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-[#0B1026]"
              style={{ backgroundColor: leagueInfo.color }}
            >
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#67E8F9]">
                Haftalık Uzay Ligi
              </p>
              <h1 className="text-2xl sm:text-3xl font-black text-[#F4F7FF]">
                {leagueInfo.name}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCert(true)}
            className="touch-target btn-3d px-4 py-2.5 rounded-2xl bg-[#FFB800] text-[#1A2238] text-sm font-black inline-flex items-center gap-2 cursor-pointer"
          >
            <FileBadge className="w-4 h-4" />
            Başarı Belgesi Oluştur
          </button>
        </div>

        <CaptainPiko
          mood="happy"
          message="Kendi rekorunu geçerek yıldız tozu biriktir ve bir üst uzay ligine yüksel!"
        />

        {/* Top 3 Podium */}
        {entries.length >= 3 && (
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-1" aria-label="İlk 3 Podyumu">
            {[entries[1], entries[0], entries[2]].map((podiumEntry, pIdx) => {
              const medal = pIdx === 1 ? '🥇' : pIdx === 0 ? '🥈' : '🥉';
              const heightClass = pIdx === 1 ? 'bg-[#FFB800]/20 border-[#FFB800]' : 'bg-[#0B1026]/85 border-[#283566]';
              return (
                <div
                  key={podiumEntry.id}
                  className={`rounded-2xl border-2 p-3 text-center space-y-1 ${heightClass}`}
                >
                  <div className="text-2xl">{medal}</div>
                  <p className="text-xs sm:text-sm font-black text-[#F4F7FF] truncate">
                    {podiumEntry.name}
                  </p>
                  <p className="text-xs font-extrabold text-[#FFB800] tabular-nums">
                    {podiumEntry.stars} ⭐
                  </p>
                </div>
              );
            })}
          </div>
        )}

        <div className="space-y-2.5" aria-label="Lig Sıralaması">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className={`rounded-2xl border-2 px-4 py-3 flex items-center justify-between gap-3 ${
                entry.isPlayer
                  ? 'bg-[#00B8D9]/20 border-[#00B8D9] text-[#F4F7FF]'
                  : 'bg-[#0B1026]/75 border-[#283566] text-[#C7D2FE]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-[#162044] flex items-center justify-center text-sm font-black tabular-nums text-[#FFB800]">
                  #{entry.rank}
                </span>
                <span className="text-base font-black truncate">
                  {entry.name} {entry.isPlayer ? '(Sen)' : ''}
                </span>
              </div>
              <span className="text-sm sm:text-base font-extrabold text-[#FFB800] inline-flex items-center gap-1 tabular-nums shrink-0">
                <Star className="w-4 h-4 fill-current" />
                {entry.stars}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Badges Cabinet */}
      <section className="rounded-3xl bg-[#162044]/95 border-2 border-[#283566] p-5 sm:p-7 space-y-5 shadow-xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Award className="w-6 h-6 text-[#FFB800]" />
            <h2 className="text-xl sm:text-2xl font-black text-[#F4F7FF]">
              Rozet Dolabı ({unlockedCount}/{BADGE_CATALOG.length})
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {BADGE_CATALOG.map((badge) => {
            const earned = profile.badges.includes(badge.id);
            return (
              <article
                key={badge.id}
                className={`rounded-2xl border-2 p-4 flex items-start gap-3 ${
                  earned
                    ? 'bg-[#FFB800]/12 border-[#FFB800]/70 text-[#F4F7FF]'
                    : 'bg-[#0B1026]/55 border-[#283566] text-[#94A3B8] opacity-80'
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-[#0B1026] border border-[#283566] flex items-center justify-center text-xl shrink-0">
                  {earned ? badge.icon : <Lock className="w-5 h-5 text-[#64748B]" />}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-black">{badge.title}</h3>
                  <p className="text-xs font-bold leading-snug mt-0.5">
                    {badge.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {showCert && (
        <CertificateModal profile={profile} onClose={() => setShowCert(false)} />
      )}
    </div>
  );
}
