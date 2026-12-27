import { useState, useEffect } from 'react';
import { theme, getTheme, setTheme } from '../theme';

export default function ThemeToggle() {
  const [mode, setMode] = useState(getTheme());

  useEffect(() => {
    document.body.setAttribute('data-theme', mode);
  }, [mode]);

  const toggle = () => {
    const baru = mode === 'dark' ? 'light' : 'dark';
    setMode(baru);
    setTheme(baru);
    window.dispatchEvent(new Event('theme-changed'));
  };

  return (
    <button onClick={toggle} style={{
      position: 'fixed', top: 16, right: 16, zIndex: 1000,
      padding: '8px 14px', borderRadius: 20,
      background: theme[mode].card, color: theme[mode].text,
      border: `1px solid ${theme[mode].border}`,
      cursor: 'pointer', fontSize: 14, fontWeight: 600,
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
    }}>
      {mode === 'dark' ? '☀️ Terang' : '🌙 Gelap'}
    </button>
  );
}