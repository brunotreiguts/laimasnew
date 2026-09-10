import { ImageResponse } from 'next/og'
import { getMessages } from '../i18n/getMessages'

export const alt = 'LAIMAS'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  const tagline = getMessages('lv').nav.tagline

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#15311b',
        }}
      >
        <svg viewBox="0 0 145 120" width="180" height="149" fill="none">
          <path d="M 12 76 L 60 22 L 108 76" stroke="#F1F8EE" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 46 22 L 34 8 M 74 22 L 86 8" stroke="#F1F8EE" strokeWidth="4" strokeLinecap="round" />
          <path d="M 22 72 L 22 104 L 98 104 L 98 72" stroke="#F1F8EE" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <g transform="translate(60, 52)">
            <circle cx="0" cy="0" r="3.8" fill="#D4AF37" />
            <ellipse cx="0" cy="-9.5" rx="2.6" ry="4.8" fill="#D4AF37" />
            <ellipse cx="0" cy="9.5" rx="2.6" ry="4.8" fill="#D4AF37" />
            <ellipse cx="-9.5" cy="0" rx="4.8" ry="2.6" fill="#D4AF37" />
            <ellipse cx="9.5" cy="0" rx="4.8" ry="2.6" fill="#D4AF37" />
            <ellipse cx="-6.7" cy="-6.7" rx="4.4" ry="2.4" transform="rotate(45 -6.7 -6.7)" fill="#A4C8A6" />
            <ellipse cx="6.7" cy="-6.7" rx="4.4" ry="2.4" transform="rotate(-45 6.7 -6.7)" fill="#A4C8A6" />
            <ellipse cx="-6.7" cy="6.7" rx="4.4" ry="2.4" transform="rotate(-45 -6.7 6.7)" fill="#A4C8A6" />
            <ellipse cx="6.7" cy="6.7" rx="4.4" ry="2.4" transform="rotate(45 6.7 6.7)" fill="#A4C8A6" />
          </g>
        </svg>
        <div
          style={{
            marginTop: 32,
            fontSize: 96,
            fontWeight: 800,
            letterSpacing: 12,
            color: '#FFFFFF',
          }}
        >
          LAIMAS
        </div>
        <div
          style={{
            marginTop: 16,
            fontSize: 32,
            fontWeight: 600,
            letterSpacing: 2,
            color: '#A4C8A6',
          }}
        >
          {tagline}
        </div>
      </div>
    ),
    { ...size },
  )
}
