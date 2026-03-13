'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  const { t } = useLang();

  const handleLogin = (e) => {
    e.preventDefault();
    
    if (username === 'admin' && password === 'admin123') {
      document.cookie = "auth_role=admin; path=/; max-age=86400; SameSite=Lax";
      document.cookie = `auth_user=${username}; path=/; max-age=86400; SameSite=Lax`;
      router.push('/admin');
      router.refresh();
    } else if (username === 'user' && password === 'user123') {
      document.cookie = "auth_role=user; path=/; max-age=86400; SameSite=Lax";
      document.cookie = `auth_user=${username}; path=/; max-age=86400; SameSite=Lax`;
      router.push('/');
      router.refresh();
    } else {
      setError(t.login.error);
    }
  };

  return (
    <div className="container fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <div className={`glass-panel`} style={{ padding: '40px', maxWidth: '400px', width: '100%', textAlign: 'center' }}>
        <div style={{ padding: '20px', background: 'rgba(88, 166, 255, 0.1)', borderRadius: '50%', display: 'inline-block', marginBottom: '24px' }}>
          <Lock size={48} color="var(--primary-color)" />
        </div>
        <h2 style={{ marginBottom: '8px', color: 'var(--text-color)' }}>{t.login.title}</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>{t.login.subtitle}</p>
        
        {error && (
          <div style={{ padding: '12px', background: 'rgba(218, 54, 51, 0.1)', border: '1px solid var(--error-color)', color: '#ff7b72', borderRadius: '8px', marginBottom: '24px', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ textAlign: 'left' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-color)', fontSize: '0.95rem', fontWeight: 500 }}>{t.login.username}</label>
            <input 
              type="text" 
              placeholder={t.login.usernamePlaceholder}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
              style={{ width: '100%', padding: '12px' }}
            />
          </div>
          <div style={{ textAlign: 'left' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-color)', fontSize: '0.95rem', fontWeight: 500 }}>{t.login.password}</label>
            <input 
              type="password" 
              placeholder={t.login.passwordPlaceholder}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ width: '100%', padding: '12px', letterSpacing: '2px' }}
            />
          </div>
          <button type="submit" className="btn-primary" style={{ padding: '14px', marginTop: '10px' }}>{t.login.button}</button>
        </form>
      </div>
    </div>
  );
}
