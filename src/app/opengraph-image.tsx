import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';

// Share image for link previews (Open Graph and X). It mirrors the app: dark
// spotlight background, the monospace timer, glass mode pills and the glossy play
// button. twitter-image.tsx re-exports this file.

export const alt = 'Trackydoro: a 25:00 focus timer with Focus, Short Break and Long Break modes';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const fontDir = join(process.cwd(), 'node_modules/geist/dist/fonts');

const WHITE = '#fafafa';
const MUTED = '#a3a3a3';
const GLASS_BORDER = 'rgba(255,255,255,0.12)';

export default async function Image() {
  const [sans, sansSemi, monoBold] = await Promise.all([
    readFile(join(fontDir, 'geist-sans/Geist-Regular.ttf')),
    readFile(join(fontDir, 'geist-sans/Geist-SemiBold.ttf')),
    readFile(join(fontDir, 'geist-mono/GeistMono-Bold.ttf')),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        backgroundColor: '#1c1c1c',
        backgroundImage:
          'radial-gradient(ellipse 70% 65% at 50% 42%, #333333 0%, #1d1d1d 50%, #0f0f0f 100%)',
        fontFamily: 'Geist',
        color: WHITE,
      }}
    >
      {/* Brand, top left */}
      <div
        style={{
          position: 'absolute',
          top: 52,
          left: 64,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <svg
          width="34"
          height="34"
          viewBox="0 0 24 24"
          fill="none"
          stroke={WHITE}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16.5 12" />
        </svg>
        <div style={{ fontSize: 32, fontWeight: 600, letterSpacing: -0.5 }}>Trackydoro</div>
      </div>

      {/* Centre: timer, modes, play */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 40,
        }}
      >
        <div
          style={{
            fontFamily: 'Geist Mono',
            fontSize: 196,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: -4,
          }}
        >
          25:00
        </div>

        <div style={{ display: 'flex', gap: 14, marginTop: 40 }}>
          {/* Selected: glossy glass */}
          <div
            style={{
              display: 'flex',
              padding: '12px 30px',
              borderRadius: 999,
              fontSize: 22,
              color: WHITE,
              border: '1.5px solid rgba(255,255,255,0.28)',
              backgroundImage:
                'linear-gradient(180deg, rgba(255,255,255,0.18), rgba(255,255,255,0.03))',
              boxShadow:
                'inset 0 1px 0 rgba(255,255,255,0.25), 0 0 24px -6px rgba(255,255,255,0.25)',
            }}
          >
            Focus
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              width: 170,
              padding: '12px 0',
              borderRadius: 999,
              fontSize: 22,
              color: MUTED,
              border: `1.5px solid ${GLASS_BORDER}`,
            }}
          >
            Short Break
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              width: 340,
              padding: '12px 0',
              borderRadius: 999,
              fontSize: 22,
              color: MUTED,
              border: `1.5px solid ${GLASS_BORDER}`,
            }}
          >
            Looooong Break
          </div>
        </div>

        {/* Glossy play circle with a silver edge light */}
        <div
          style={{
            marginTop: 40,
            width: 104,
            height: 104,
            borderRadius: 999,
            padding: 2,
            display: 'flex',
            backgroundImage:
              'linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.15) 35%, rgba(255,255,255,0.08) 65%, rgba(255,255,255,0.6) 100%)',
            boxShadow: '0 0 36px -8px rgba(255,255,255,0.3), 0 18px 40px -16px rgba(0,0,0,0.9)',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundImage: 'linear-gradient(180deg, #3a3a3a 0%, #1e1e1e 100%)',
            }}
          >
            <svg width="40" height="40" viewBox="0 0 24 24" style={{ marginLeft: 5 }}>
              <path
                d="M6 3.5v17a1 1 0 0 0 1.5.86l14-8.5a1 1 0 0 0 0-1.72l-14-8.5A1 1 0 0 0 6 3.5Z"
                fill={WHITE}
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Tagline, bottom right */}
      <div
        style={{
          position: 'absolute',
          bottom: 52,
          right: 64,
          fontSize: 24,
          color: MUTED,
        }}
      >
        Pomodoro Timer & Habit Tracker
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: 'Geist', data: sans, weight: 400, style: 'normal' },
        { name: 'Geist', data: sansSemi, weight: 600, style: 'normal' },
        { name: 'Geist Mono', data: monoBold, weight: 700, style: 'normal' },
      ],
    },
  );
}
