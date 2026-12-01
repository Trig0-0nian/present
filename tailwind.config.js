/**
 * Design tokens for Present.
 *
 * The visual language borrows from the paper roll book a school office
 * already uses: ledger-green ink, pale blue ruling, red pen for absences.
 * Tier colors are always paired with a text label, never used alone.
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F6F8F6',      // page plane, cool off-white
        sheet: '#FFFFFF',      // raised surfaces (drawer, letter)
        ink: {
          DEFAULT: '#1E3B30',  // ledger green, primary text and brand
          soft: '#4F6A5F',     // secondary text
          faint: '#7F948B',    // tertiary text, axis labels
        },
        rule: {
          DEFAULT: '#D5E1EA',  // pale blue ledger ruling
          strong: '#A9BFCF',
        },
        mark: {
          absent: '#C2412D',   // red pen
          partial: '#D99A1E',  // amber, missed part of the day
          tardy: '#5B7FA6',    // blue pencil
          present: '#DDE6E0',  // quiet tick
        },
        tier: {
          ok: '#5E8F75',
          risk: '#D99A1E',
          chronic: '#C2412D',
          severe: '#7A1F2B',
        },
      },
      fontFamily: {
        sans: ['"Public Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
      },
      fontSize: {
        // Modular scale (ratio ~1.25) for a calm, legible hierarchy.
        hero: ['2.75rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
      },
      boxShadow: {
        drawer: '-12px 0 32px rgba(30, 59, 48, 0.14)',
      },
    },
  },
  plugins: [],
};
