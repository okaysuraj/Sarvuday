/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Botanical Sanctuary Tokens
        background: '#F4F6F3',
        'on-background': '#131B17',
        surface: '#FFFFFF',
        'on-surface': '#131B17',
        'on-surface-variant': '#526058',
        'surface-container': '#ECEFE9',
        'surface-container-low': '#F9FAF8',
        'surface-container-high': '#E4E9E1',
        'surface-container-lowest': '#FFFFFF',
        'surface-container-highest': '#DAE1D7',
        'surface-variant': '#EDF1EC',
        'surface-dim': '#E1E6DE',
        'surface-bright': '#FFFFFF',

        // Deep Botanical Pine Primary
        primary: '#153227',
        'on-primary': '#FFFFFF',
        'primary-hover': '#1E4637',
        'primary-container': '#12271F',
        'on-primary-container': '#F3F7F4',
        'primary-fixed': '#DCE9E1',
        'primary-fixed-dim': '#BDD3C5',

        // Therapeutic Secondary & Accent Tones
        secondary: '#265341',
        'on-secondary': '#FFFFFF',
        'secondary-container': '#E4EFE9',
        'on-secondary-container': '#1A4232',
        tertiary: '#244A5B',
        'on-tertiary': '#FFFFFF',
        'tertiary-container': '#E6F0F4',
        'on-tertiary-container': '#1F4150',

        // Calm Semantic Washes
        'accent-sage': '#E4EFE9',
        'accent-pink': '#FBEBEC',
        'accent-orange': '#F4EFE4',
        'accent-sky': '#E6F0F4',

        // Subtle Hairline Borders
        outline: '#DCE2DA',
        'outline-variant': '#E9EDE7',
        'ink-black': '#131B17',

        // Safety & Crisis
        error: '#9B2C2C',
        'on-error': '#FFFFFF',
        'error-container': '#FBEBEC',
        'on-error-container': '#8A2424',
      },
      borderRadius: {
        DEFAULT: '8px',
        sm: '6px',
        md: '10px',
        lg: '14px',
        xl: '18px',
        '2xl': '24px',
        '3xl': '28px',
        full: '9999px',
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(19, 27, 23, 0.04)',
        card: '0 1px 2px 0 rgba(19, 27, 23, 0.04), 0 12px 32px -12px rgba(19, 27, 23, 0.09)',
        elevated: '0 4px 12px -2px rgba(19, 27, 23, 0.06), 0 24px 48px -16px rgba(19, 27, 23, 0.14)',
        'inset-light': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.65)',
        'inset-dark': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.10)',
      },
      spacing: {
        gutter: '24px',
        'container-padding': '32px',
        'stack-lg': '40px',
        base: '8px',
        'stack-sm': '12px',
        'margin-mobile': '16px',
        'margin-desktop': '32px',
        'stack-md': '20px',
      },
      fontFamily: {
        'display-lg': ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        'display-lg-mobile': ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        'headline-md': ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        'headline-sm': ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        'body-lg': ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        'body-md': ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        'label-bold': ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        'label-md': ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/container-queries')],
};
