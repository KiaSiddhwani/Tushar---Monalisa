import React, { useState } from 'react';
import { Check, Link2, MessageCircle } from 'lucide-react';
import { ThemePalette, FontPair } from '../data/themes';
import { InvitationData } from '../types/invitation';
import { formatReadableDate, getOrderedCouple } from '../utils/helpers';
import { FloralCluster, GoldDivider, WaveDivider } from './Ornaments';

interface FooterProps {
  couple: InvitationData['couple'];
  wedding: InvitationData['wedding'];
  isDateRevealed: boolean;
  palette: ThemePalette;
  fontPair: FontPair;
}

export const Footer: React.FC<FooterProps> = ({
  couple,
  wedding,
  isDateRevealed,
  palette,
  fontPair,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const ordered = getOrderedCouple(couple);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const datePart = isDateRevealed ? ` on ${formatReadableDate(wedding.date)}` : '';
  const shareText = `You are warmly invited to the wedding of ${ordered.firstName} & ${ordered.secondName}${datePart} in ${wedding.city}. View our invitation: ${shareUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  return (
    <footer
      className="relative overflow-hidden py-20 sm:py-24 px-5 sm:px-8 text-center text-amber-50"
      style={{
        background: 'linear-gradient(155deg, #3E0C19 0%, #6B1D2F 52%, #A6652A 100%)',
      }}
    >
      <div className="absolute top-0 left-0 right-0 -translate-y-[1px] rotate-180 pointer-events-none">
        <WaveDivider fill={palette.bg} />
      </div>

      <FloralCluster
        accentColor="#E7C675"
        className="w-28 h-28 sm:w-44 sm:h-44 absolute bottom-0 left-0 -rotate-90 pointer-events-none opacity-80"
      />
      <FloralCluster
        accentColor="#E7C675"
        className="w-28 h-28 sm:w-44 sm:h-44 absolute bottom-0 right-0 rotate-180 pointer-events-none opacity-80"
      />

      <div className="relative z-10 max-w-2xl mx-auto">
        <p className="text-xs uppercase tracking-[0.28em] mb-3 text-amber-200/90">
          With Love &amp; Gratitude
        </p>

        <h2
          className="text-3xl sm:text-4xl font-normal"
          style={{ fontFamily: fontPair.scriptFont }}
        >
          <span className="gold-foil-text">{ordered.firstName}</span>{' '}
          <span className="text-amber-200">&amp;</span>{' '}
          <span className="gold-foil-text">{ordered.secondName}</span>
        </h2>

        {couple.hashtag && (
          <p className="mt-3 text-sm sm:text-base tracking-widest text-amber-100/85">
            {couple.hashtag}
          </p>
        )}

        <GoldDivider color="#E7C675" />

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[46px] px-7 py-2.5 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-transform hover:scale-[1.03]"
            style={{
              background: 'linear-gradient(135deg, #D4AF37 0%, #F1D37A 100%)',
              color: '#231308',
            }}
          >
            <MessageCircle className="w-4 h-4" />
            <span>Share on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            className="min-h-[46px] px-7 py-2.5 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white backdrop-blur-sm transition-colors cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="w-4 h-4 text-amber-200" />
                <span>Invitation Link Copied</span>
              </>
            ) : (
              <>
                <Link2 className="w-4 h-4" />
                <span>Copy Invitation Link</span>
              </>
            )}
          </button>
        </div>

        {/* Event Curated Credit & Logos */}
        <div className="mt-12 pt-8 border-t border-amber-200/20">
          <p className="text-xs sm:text-sm tracking-wider text-amber-100/90 mb-4">
            Event Curated by – H2O Events
          </p>
          <div className="flex items-center justify-center gap-4 sm:gap-6 flex-wrap">
            <div className="rounded-xl bg-[#FAF7F2] px-3 py-2 shadow-md flex items-center justify-center">
              <img
                src="/assets/aistudio/h20_logo_5b76e56b.jpg"
                alt="H2O Events logo"
                loading="lazy"
                className="h-14 sm:h-[72px] w-auto object-contain mix-blend-multiply"
              />
            </div>
            <div className="rounded-xl bg-[#FAF7F2] px-3 py-2 shadow-md flex items-center justify-center">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-11-30_at_5.08.39_PM_384f57c7.jpeg"
                alt="InviteVid logo"
                loading="lazy"
                className="h-14 sm:h-[72px] w-auto object-contain rounded-lg mix-blend-multiply"
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
