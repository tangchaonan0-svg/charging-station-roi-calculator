/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#172033',
        muted: '#64748b',
        line: '#dbe4ee',
        panel: '#ffffff',
        soft: '#f5f8fb',
        primary: '#0f766e',
        accent: '#0ea5e9'
      },
      boxShadow: {
        panel: '0 10px 30px rgba(15, 23, 42, 0.06)'
      }
    }
  },
  plugins: []
};
