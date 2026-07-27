'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Lock, Network } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email.');
      return;
    }

    setError('');
    setLoading(true);

    const { error: signInError } = await supabaseBrowser.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/dashboard`, shouldCreateUser: false },
    });

    setLoading(false);
    if (signInError) {
      if (signInError.code === 'over_email_send_rate_limit' || signInError.status === 429) {
        setError('Too many requests — please wait a minute before requesting another link.');
      } else if (signInError.message?.includes('Signups not allowed for otp')) {
        setError("We couldn't find an account for that email. Double-check you're using the email you purchased with.");
      } else {
        setError('Something went wrong sending your link. Please try again.');
      }
      return;
    }
    setSent(true);
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="grid-overlay" />

      <header>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 24px', display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center' }}>
          <div>
            <Link
              href="/"
              aria-label="Back to home"
              className="btn-secondary"
              style={{ padding: '8px', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0' }}
            >
              <ArrowLeft size={16} />
            </Link>
          </div>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'var(--gradient-neon)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0' }}>
              <Network size={18} color="#0a0a12" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: '1.5rem', fontWeight: '800', background: 'var(--gradient-neon)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontFamily: 'var(--font-title)' }}>
              BackLinq
            </span>
          </Link>
          <div />
        </div>
      </header>

      <main style={{ flex: '1 0 auto', maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '40px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="fade-in-up" style={{ maxWidth: '440px', margin: '0 auto', width: '100%' }}>

          <div className="glass-panel glass-panel-glow" style={{ padding: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
              <Lock size={18} style={{ color: 'var(--text-muted)' }} />
              <span style={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Log in</span>
            </div>

            {sent ? (
              <>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>Check your email</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  We sent a login link to <span style={{ color: '#fff' }}>{email}</span>. Click it to open your dashboard — no password needed.
                </p>
              </>
            ) : (
              <>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>Welcome back</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                  Enter the email you used to purchase a package. We&apos;ll email you a link — no password required.
                </p>

                {error && (
                  <p style={{ color: '#f87171', fontSize: '0.85rem', marginBottom: '16px', background: 'rgba(248, 113, 113, 0.08)', border: '1px solid rgba(248, 113, 113, 0.3)', borderRadius: '8px', padding: '10px 14px' }}>
                    ⚠️ {error}
                  </p>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="yourname@gmail.com"
                      className="glow-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                    />
                  </div>

                  <button type="submit" className="btn-primary" style={{ width: '100%', padding: '16px' }} disabled={loading}>
                    {loading ? (
                      <>
                        <div className="spinner" style={{ marginRight: '8px' }}></div>
                        Sending link...
                      </>
                    ) : (
                      <>
                        Email Me a Login Link
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
