export const theme = {
  light: {
    bg: '#eef1f5',
    card: '#ffffff',
    text: '#1e293b',
    textSoft: '#64748b',
    border: '#cbd5e1',
    inputBg: '#f8fafc',
    btn: '#1e293b',
    btnText: '#ffffff',
    danger: '#b91c1c',
    dangerBg: '#fee2e2',
    success: '#15803d',
    successBg: '#f0fdf4'
  },
  dark: {
    bg: '#0f172a',
    card: '#1e293b',
    text: '#f1f5f9',
    textSoft: '#94a3b8',
    border: '#334155',
    inputBg: '#0f172a',
    btn: '#3b82f6',
    btnText: '#ffffff',
    danger: '#f87171',
    dangerBg: '#450a0a',
    success: '#4ade80',
    successBg: '#052e16'
  }
};

export function getTheme() {
  return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
}

export function setTheme(mode) {
  localStorage.setItem('theme', mode);
}