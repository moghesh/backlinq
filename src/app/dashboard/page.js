'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Download, ExternalLink, Network } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/client';
import { useMe } from '@/lib/useMe';

const TIER_NAMES = { 1: 'Beta Spark', 2: 'Authority Blast', 3: 'Elite Takeover' };

export default function DashboardPage() {
  const { data, error, isLoading } = useMe();
  const [filter, setFilter] = useState('all'); // 'all' | 'submitted'
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // hasOrder but no listing yet means they paid but never finished onboarding
  useEffect(() => {
    if (data && !data.signedOut && data.hasOrder && !data.listing) {
      window.location.href = '/onboarding';
    }
  }, [data]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const status = isLoading ? 'checking'
    : error ? 'error'
    : data?.signedOut ? 'signed-out'
    : 'ready';

  const handleSignOut = async () => {
    await supabaseBrowser.auth.signOut();
    window.location.href = '/';
  };

  const downloadCSVReport = () => {
    if (!data) return;
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Directory Name,Domain Authority (DR),Category,Status\n';
    data.directories.forEach((d) => {
      csvContent += `"${d.name}","${d.dr}","${d.category}","${d.status}"\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `BackLinq-${(data.listing?.app_name || 'listing').replace(/\s+/g, '')}-Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="grid-overlay" />

      <header>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 24px', display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center' }}>
          <div />
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'var(--gradient-neon)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0' }}>
              <Network size={18} color="#0a0a12" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: '1.5rem', fontWeight: '800', background: 'var(--gradient-neon)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontFamily: 'var(--font-title)' }}>
              BackLinq
            </span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '16px' }}>
            {status === 'ready' && (
              <div
                ref={menuRef}
                style={{ position: 'relative' }}
                onMouseEnter={() => setMenuOpen(true)}
                onMouseLeave={() => setMenuOpen(false)}
              >
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  style={{
                    width: '36px', height: '36px', borderRadius: '50%', border: 'none', cursor: 'pointer',
                    padding: '0', overflow: 'hidden',
                    background: data.listing?.logo_url ? 'transparent' : 'var(--gradient-neon)',
                    color: '#0a0a12', fontWeight: '800', fontSize: '0.9rem',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  {data.listing?.logo_url ? (
                    <Image src={data.listing.logo_url} alt="" width={36} height={36} unoptimized style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    data.email?.[0]?.toUpperCase() || '?'
                  )}
                </button>

                {menuOpen && (
                  <div style={{ position: 'absolute', top: '100%', paddingTop: '10px', right: '0', minWidth: '220px', zIndex: '50' }}>
                    <div className="glass-panel" style={{ padding: '8px', background: 'var(--bg-main)' }}>
                      <div style={{ padding: '8px 12px', fontSize: '0.8rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {data.email}
                      </div>
                      {data.listing && (
                        <Link
                          href="/submission"
                          onClick={() => setMenuOpen(false)}
                          style={{ display: 'block', padding: '10px 12px', borderRadius: '6px', fontSize: '0.85rem', color: 'var(--text-primary)', textDecoration: 'none' }}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          Edit Submission
                        </Link>
                      )}
                      <button
                        onClick={handleSignOut}
                        style={{ display: 'block', width: '100%', textAlign: 'left', padding: '10px 12px', borderRadius: '6px', fontSize: '0.85rem', color: '#f87171', background: 'none', border: 'none', cursor: 'pointer' }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main style={{ flex: '1 0 auto', maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '40px 24px' }}>

        {status === 'checking' && (
          <div className="fade-in-up" style={{ textAlign: 'center', maxWidth: '400px', margin: '80px auto' }}>
            <div className="spinner" style={{ width: '40px', height: '40px', margin: '0 auto 16px auto', borderColor: 'var(--border-color)', borderTopColor: 'var(--accent-violet)' }}></div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading your dashboard...</p>
          </div>
        )}

        {status === 'signed-out' && (
          <div className="fade-in-up glass-panel glass-panel-glow" style={{ maxWidth: '440px', margin: '80px auto', padding: '32px', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>You&apos;re not logged in</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Log in with the email you used to purchase a package to view your dashboard.
            </p>
            <Link href="/login" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-flex' }}>
              Go to Log In
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="fade-in-up glass-panel" style={{ maxWidth: '440px', margin: '80px auto', padding: '32px', textAlign: 'center', borderColor: '#f87171' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>Something went wrong</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{error?.message}</p>
          </div>
        )}

        {status === 'ready' && !data.hasOrder && (
          <div className="fade-in-up glass-panel glass-panel-glow" style={{ maxWidth: '440px', margin: '80px auto', padding: '32px', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>No orders yet</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
              We don&apos;t see a purchase on this account yet. Pick a package to get started.
            </p>
            <Link href="/" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-flex' }}>
              Browse Packages
            </Link>
          </div>
        )}

        {status === 'ready' && data.hasOrder && data.listing && (
          <div className="fade-in-up" style={{ width: '100%' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
              <div className="glass-panel" style={{ padding: '24px' }}>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>Target Site Coverage</span>
                <h3 style={{ fontSize: '2rem', margin: '4px 0', background: 'var(--gradient-neon)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  {data.directories.length} Platforms
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Tier package: {TIER_NAMES[data.tier] || data.tier}</p>
              </div>

              <div className="glass-panel" style={{ padding: '24px' }}>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>Submitted</span>
                <h3 style={{ fontSize: '2rem', margin: '4px 0' }}>
                  {data.directories.filter((d) => d.status === 'Submitted' || d.status === 'Live').length} / {data.directories.length}
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Directories filed so far</p>
              </div>

              <div className="glass-panel" style={{ padding: '24px' }}>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>Live Backlinks</span>
                <h3 style={{ fontSize: '2rem', margin: '4px 0', color: 'var(--accent-cyan)' }}>
                  {data.listing?.backlink_count ?? 0}
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {data.listing?.last_scraped_at
                    ? `Last checked ${new Date(data.listing.last_scraped_at).toLocaleString()}`
                    : 'Not checked yet'}
                </p>
              </div>

              <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <button onClick={downloadCSVReport} className="btn-primary" style={{ width: '100%', gap: '8px', padding: '12px' }}>
                  <Download size={18} />
                  Spreadsheet Report
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.25rem' }}>Submission Targets</h3>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setFilter('all')}
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.75rem', background: filter === 'all' ? 'rgba(255,255,255,0.1)' : 'transparent' }}
                >
                  All ({data.directories.length})
                </button>
                <button
                  onClick={() => setFilter('submitted')}
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.75rem', background: filter === 'submitted' ? 'rgba(255,255,255,0.1)' : 'transparent' }}
                >
                  Submitted ({data.directories.filter((d) => d.status === 'Submitted' || d.status === 'Live').length})
                </button>
              </div>
            </div>

            <div className="glass-panel custom-table-container" style={{ maxHeight: '480px', overflowY: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Directory</th>
                    <th>DR</th>
                    <th>Category</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.directories
                    .filter((d) => filter === 'all' || d.status === 'Submitted' || d.status === 'Live')
                    .map((d) => (
                      <tr key={d.id}>
                        <td>
                          <a href={d.url} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fff', textDecoration: 'underline' }}>
                            {d.name}
                            <ExternalLink size={12} style={{ opacity: 0.5 }} />
                          </a>
                        </td>
                        <td>
                          <span style={{ color: d.dr > 80 ? 'var(--accent-pink)' : d.dr > 60 ? 'var(--accent-purple)' : 'var(--text-secondary)' }}>
                            {d.dr}
                          </span>
                        </td>
                        <td>{d.category}</td>
                        <td>
                          {d.status === 'Live' ? (
                            <span className="badge badge-teal" style={{ fontSize: '0.65rem' }}>Live ✅</span>
                          ) : d.status === 'Submitted' ? (
                            <span className="badge badge-cyan" style={{ fontSize: '0.65rem' }}>Submitted</span>
                          ) : (
                            <span className="badge" style={{ fontSize: '0.65rem', background: 'rgba(255,255,255,0.02)', color: 'var(--text-muted)' }}>{d.status}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
