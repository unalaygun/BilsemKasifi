import { Award, Printer, X } from 'lucide-react';
import { type ExplorerProfile } from '../../types/profile';
import { AstronautAvatar } from '../avatar/AstronautAvatar';

interface CertificateModalProps {
  profile: ExplorerProfile;
  onClose: () => void;
}

export function CertificateModal({ profile, onClose }: CertificateModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Başarı Sertifikası"
      className="fixed inset-0 z-50 bg-[#0B1026]/85 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-xl rounded-3xl bg-[#FAFBFD] text-[#1A2238] border-4 border-[#FFB800] p-6 sm:p-8 text-center space-y-5 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Sertifikayı Kapat"
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-black uppercase tracking-wider">
          <Award className="w-4 h-4" />
          BİLSEM Kaşifi Başarı Belgesi
        </div>

        <div className="flex justify-center">
          <AstronautAvatar avatar={profile.avatar} name={profile.name} size="lg" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-black text-[#1A2238]">{profile.name}</h2>
          <p className="text-sm sm:text-base font-bold text-[#475569]">
            {profile.gradeLevel}. Sınıf Uzay Zeka Macerasında gösterdiği üstün dikkat ve mantık başarısı nedeniyle bu belgeyi almaya hak kazanmıştır.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
          <div className="rounded-2xl bg-[#F1F5F9] p-3">
            <p className="text-xs font-bold text-[#64748B]">Toplam Yıldız Tozu</p>
            <p className="text-xl font-black text-[#D97706] tabular-nums">{profile.stars}</p>
          </div>
          <div className="rounded-2xl bg-[#F1F5F9] p-3">
            <p className="text-xs font-bold text-[#64748B]">Kazanılan Rozet</p>
            <p className="text-xl font-black text-[#00869E] tabular-nums">
              {profile.badges.length}
            </p>
          </div>
        </div>

        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="touch-target btn-3d px-6 py-3 rounded-2xl bg-[#FFB800] text-[#1A2238] font-black text-base inline-flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-5 h-5" />
            Yazdır / PDF Kaydet
          </button>
        </div>
      </div>
    </div>
  );
}
