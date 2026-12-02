import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy, Gift, QrCode } from 'lucide-react';
import { ThemePalette, FontPair } from '../data/themes';
import { InvitationData } from '../types/invitation';
import { sanitizeUrl } from '../utils/helpers';
import { GlowSpaceText, LotusBloom, useSafeReveal, useWeddingAnimation } from './animation';
import { FloralCluster, GoldDivider } from './Ornaments';

interface GiftsProps {
  gifts: InvitationData['gifts'];
  palette: ThemePalette;
  fontPair: FontPair;
}

export const Gifts: React.FC<GiftsProps> = ({ gifts, palette, fontPair }) => {
  const { isOff, prefersReducedMotion } = useWeddingAnimation();
  const contentRef = useRef<HTMLDivElement | null>(null);
  const { isRevealed, isForced } = useSafeReveal(contentRef);
  const [copied, setCopied] = useState(false);
  const [qrError, setQrError] = useState(false);

  const safeQrUrl = sanitizeUrl(gifts.qrImageUrl);

  const handleCopyUpi = async () => {
    if (!gifts.upiId) return;
    try {
      await navigator.clipboard.writeText(gifts.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const input = document.createElement('input');
      input.value = gifts.upiId;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  if (!gifts.message && !gifts.upiId && !safeQrUrl) {
    return null;
  }

  return (
    <section
      id="gifts"
      className="scene-section relative overflow-hidden flex flex-col justify-center py-20 sm:py-28 px-5 sm:px-8"
      style={{
        background: `radial-gradient(circle at 50% 45%, ${palette.accentSoft} 0%, ${palette.bg} 78%)`,
      }}
    >
      <FloralCluster
        accentColor={palette.accent}
        className="w-28 h-28 sm:w-40 sm:h-40 absolute bottom-0 left-0 -rotate-90 pointer-events-none opacity-60"
      />

      <motion.div
        ref={contentRef}
        initial={isOff || isForced ? false : { opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
        animate={isRevealed || isForced ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-2xl mx-auto text-center w-full"
        style={isForced || isOff ? { opacity: 1, transform: 'none' } : undefined}
      >
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
          style={{
            backgroundColor: palette.accentSoft,
            color: palette.accent,
          }}
        >
          <Gift className="w-6 h-6" />
        </div>

        <GlowSpaceText
          as="p"
          className="text-xs uppercase tracking-[0.26em] mb-2"
          finalLetterSpacing="0.26em"
          style={{ color: palette.accent }}
        >
          Tokens of Love
        </GlowSpaceText>

        <GlowSpaceText
          as="h2"
          delay={0.08}
          className="text-4xl sm:text-5xl font-medium tracking-tight text-balance"
          style={{ fontFamily: fontPair.headingFont, color: palette.primary }}
        >
          Blessings &amp; Shagun
        </GlowSpaceText>

        <GoldDivider color={palette.accent} />

        <p
          className="text-base sm:text-lg leading-relaxed max-w-xl mx-auto mb-10"
          style={{ color: palette.textMuted }}
        >
          {gifts.message || 'Your presence is our biggest gift.'}
        </p>

        {(safeQrUrl || gifts.upiId) && (
          <div className="flex flex-col items-center gap-6">
            {/* Decorated QR frame with gold border & corner flowers */}
            <div className="relative p-3">
              <FloralCluster
                accentColor={palette.accent}
                className="w-16 h-16 absolute -top-4 -left-4 z-20 pointer-events-none opacity-85"
              />
              <FloralCluster
                accentColor={palette.accent}
                className="w-16 h-16 absolute -bottom-4 -right-4 rotate-180 z-20 pointer-events-none opacity-85"
              />

              {safeQrUrl && !qrError ? (
                <div
                  className="p-3.5 rounded-2xl bg-white shadow-lg"
                  style={{ border: `1.5px solid ${palette.accent}88` }}
                >
                  <img
                    src={safeQrUrl}
                    alt="UPI Payment QR Code"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setQrError(true)}
                    className="w-44 h-44 object-contain"
                  />
                </div>
              ) : (
                <div
                  className="w-44 h-44 rounded-2xl flex flex-col items-center justify-center p-4"
                  style={{
                    backgroundColor: palette.bgSecondary,
                    border: `1.5px dashed ${palette.accent}70`,
                  }}
                >
                  <QrCode className="w-10 h-10 mb-2 opacity-60" style={{ color: palette.accent }} />
                  <span className="text-xs" style={{ color: palette.textMuted }}>
                    Upload UPI QR in Edit Panel
                  </span>
                </div>
              )}
            </div>

            {gifts.accountNote && (
              <p
                className="text-xl sm:text-2xl font-normal"
                style={{ fontFamily: fontPair.scriptFont, color: palette.text }}
              >
                {gifts.accountNote}
              </p>
            )}

            {gifts.upiId && (
              <div className="w-full max-w-sm flex flex-col sm:flex-row items-center justify-center gap-3">
                <span
                  className="px-4 py-2 text-sm font-mono tracking-wide border-b"
                  style={{
                    color: palette.text,
                    borderColor: palette.accent,
                  }}
                >
                  {gifts.upiId}
                </span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="min-h-[44px] px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 shrink-0 transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: palette.primary,
                    color: palette.primaryText,
                  }}
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy UPI ID</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        <LotusBloom color={palette.accent} className="mt-10" />
      </motion.div>
    </section>
  );
};
