'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Sparkles,
  Check,
  ShieldCheck,
  Zap,
  Search,
  Clock,
  RotateCcw,
  Network
} from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/client';

// Real Directory List provided by User
const TIER1_DIRS = [
  { name: 'Micro SaaS Examples', url: 'https://www.microsaasexamples.com', dr: 44, category: 'SaaS' },
  { name: 'Microlaunch', url: 'https://microlaunch.net', dr: 45, category: 'Startup' },
  { name: 'Ctrl Alt CC', url: 'https://ctrlalt.cc', dr: 37, category: 'AI Tools' },
  { name: 'LaunchingNext', url: 'https://launchingnext.com', dr: 50, category: 'Startup' },
  { name: 'StartupBuffer', url: 'https://startupbuffer.com', dr: 36, category: 'Startup' },
  { name: 'AI Hunter', url: 'https://aihunter.io', dr: 35, category: 'AI Tools' },
  { name: 'Fazier', url: 'https://fazier.com', dr: 41, category: 'Startup' },
  { name: '10Words', url: 'https://10words.io', dr: 28, category: 'General' },
  { name: 'AI Tools Hunt', url: 'https://aitoolshunt.com', dr: 28, category: 'AI Tools' },
  { name: 'AI Top Tools', url: 'https://aitoptools.com', dr: 28, category: 'AI Tools' },
  { name: 'Chat GPT Demo', url: 'https://chatgptdemo.com', dr: 38, category: 'AI Tools' },
  { name: 'Dang.ai', url: 'https://dang.ai', dr: 36, category: 'AI Tools' },
  { name: 'ToolSalad', url: 'https://toolsalad.com', dr: 23, category: 'AI Tools' },
  { name: 'AI Tool Net', url: 'https://aitoolnet.com', dr: 21, category: 'AI Tools' },
  { name: 'SAASpo', url: 'https://saaspo.com', dr: 20, category: 'SaaS' },
  { name: 'AI Tools Guru', url: 'https://aitoolsguru.com', dr: 29, category: 'AI Tools' },
  { name: 'Landings.dev', url: 'https://landings.dev', dr: 19, category: 'SaaS' },
  { name: 'Favird', url: 'https://favird.com', dr: 26, category: 'General' },
  { name: 'StartupFame', url: 'https://startupfa.me', dr: 38, category: 'Startup' },
  { name: 'Launch.cab', url: 'https://launch.cab', dr: 32, category: 'Startup' },
  { name: 'AI Scout', url: 'https://aiscout.net', dr: 40, category: 'AI Tools' },
  { name: 'Launched.io', url: 'https://launched.io', dr: 38, category: 'Startup' },
  { name: 'DiscoverCloud', url: 'https://discovercloud.com', dr: 36, category: 'General' },
  { name: 'StartupInspire', url: 'https://startupinspire.com', dr: 31, category: 'Startup' },
  { name: 'PeerPush', url: 'https://peerpush.com', dr: 33, category: 'General' },
  { name: 'TechPluto', url: 'https://techpluto.com', dr: 49, category: 'General' },
  { name: 'AI Search', url: 'https://aisearch.ovh', dr: 35, category: 'AI Tools' },
  { name: 'Easy with AI', url: 'https://easywithai.com', dr: 35, category: 'AI Tools' },
  { name: 'BoredHoard', url: 'https://boredhoard.com', dr: 30, category: 'General' },
  { name: 'ProductArena', url: 'https://productarena.com', dr: 34, category: 'Startup' },
  { name: 'Startup Tracker', url: 'https://startuptracker.io', dr: 41, category: 'Startup' },
  { name: 'ToolsNocode', url: 'https://toolsnocode.com', dr: 33, category: 'Automation' },
  { name: 'TrustMRR', url: 'https://trustmrr.com', dr: 39, category: 'SaaS' },
  { name: 'Console Dev Tools', url: 'https://console.dev', dr: 40, category: 'Developer' },
  { name: 'Aitools.directory', url: 'https://aitools.directory', dr: 40, category: 'AI Tools' },
  { name: 'AI Trendz', url: 'https://aitrendz.xyz', dr: 40, category: 'AI Tools' },
  { name: 'AI Tool Board', url: 'https://aitoolboard.com', dr: 40, category: 'AI Tools' },
  { name: 'Every AI', url: 'https://everyai.co', dr: 41, category: 'AI Tools' },
  { name: 'AI Directory', url: 'https://aidirectory.co', dr: 41, category: 'AI Tools' },
  { name: 'AI Marketing Directory', url: 'https://aimarketingdirectory.co', dr: 41, category: 'AI Tools' },
  { name: 'AI Spotter', url: 'https://aispotter.com', dr: 42, category: 'AI Tools' },
  { name: 'Faind AI', url: 'https://faind.ai', dr: 42, category: 'AI Tools' },
  { name: 'ToolScout', url: 'https://toolscout.ai', dr: 42, category: 'AI Tools' },
  { name: 'Future AGI Tools', url: 'https://futureagitools.com', dr: 42, category: 'AI Tools' },
  { name: 'Best AI Tools', url: 'https://bestaitools.com', dr: 42, category: 'AI Tools' },
  { name: 'SaaS Wheel', url: 'https://saaswheel.com', dr: 38, category: 'SaaS' },
  { name: 'SaaS Show', url: 'https://saasshow.com', dr: 42, category: 'SaaS' },
  { name: 'Insanely Cool Tools', url: 'https://insanelycooltools.com', dr: 43, category: 'General' },
  { name: 'DigiProToolz', url: 'https://digiprotoolz.com', dr: 43, category: 'Automation' },
  { name: 'The Ai Edge', url: 'https://theaiedge.io', dr: 43, category: 'AI Tools' },
  { name: 'Joinly', url: 'https://joinly.co', dr: 45, category: 'General' },
  { name: 'AI Finder', url: 'https://aifinder.io', dr: 45, category: 'AI Tools' },
  { name: 'Smol Launch', url: 'https://smollaunch.com', dr: 45, category: 'Startup' },
  { name: 'Toolspedia', url: 'https://toolspedia.io', dr: 45, category: 'AI Tools' },
  { name: 'SideHustleify', url: 'https://sidehustleify.com', dr: 32, category: 'General' },
];


const TIER2_DIRS = [
  { name: 'Crunchbase', url: 'https://crunchbase.com', dr: 90, category: 'Startup' },
  { name: "There's An AI For That (TAAFT)", url: 'https://theresanaiforthat.com', dr: 78, category: 'AI Tools' },
  { name: 'Futurepedia', url: 'https://futurepedia.io', dr: 66, category: 'AI Tools', featured: true },
  { name: 'Future Tools', url: 'https://futuretools.io', dr: 54, category: 'AI Tools' },
  { name: 'Uneed.best', url: 'https://uneed.best', dr: 74, category: 'General' },
  { name: 'SaaSHub', url: 'https://saashub.com', dr: 79, category: 'SaaS' },
  { name: 'AlternativeTo', url: 'https://alternativeto.net', dr: 79, category: 'General' },
  { name: 'Alternative.me', url: 'https://alternative.me', dr: 75, category: 'General' },
  { name: 'SourceForge', url: 'https://sourceforge.net', dr: 92, category: 'SaaS' },
  { name: 'Side Projectors', url: 'https://sideprojectors.com', dr: 67, category: 'General' },
  { name: 'SaaS AI Tools', url: 'https://saasaitools.com', dr: 53, category: 'AI Tools' },
  { name: 'TopAI.tools', url: 'https://topai.tools', dr: 52, category: 'AI Tools' },
  { name: 'Insidr.ai', url: 'https://insidr.ai', dr: 51, category: 'AI Tools' },
  { name: 'Peerlist', url: 'https://peerlist.io', dr: 77, category: 'Professional' },
  { name: 'GetLatka', url: 'https://getlatka.com', dr: 72, category: 'SaaS' },
  { name: 'SaaSGenius', url: 'https://saasgenius.com', dr: 57, category: 'SaaS' },
  { name: 'Land Book', url: 'https://land-book.com', dr: 67, category: 'Design' },
  { name: 'Aixploria', url: 'https://aixploria.com', dr: 56, category: 'AI Tools' },
  { name: 'Snapmunk', url: 'https://snapmunk.com', dr: 58, category: 'Startup' },
  { name: 'CrozDesk', url: 'https://crozdesk.com', dr: 75, category: 'SaaS' },
  { name: 'All Things AI', url: 'https://allthingsai.com', dr: 55, category: 'AI Tools' },
  { name: 'Indie Hackers (Products)', url: 'https://indiehackers.com/products', dr: 80, category: 'SaaS' },
  { name: 'Slashdot', url: 'https://slashdot.org', dr: 91, category: 'SaaS' },
  { name: 'Devpost', url: 'https://devpost.com', dr: 70, category: 'Hackathon' },
  { name: 'Inside.com', url: 'https://inside.com', dr: 72, category: 'General' },
  { name: 'AI Awesome', url: 'https://aiawesome.com', dr: 46, category: 'AI Tools' },
  { name: 'AllTopStartups', url: 'https://alltopstartups.com', dr: 52, category: 'Startup' },
  { name: 'StartupBase', url: 'https://startupbase.io', dr: 48, category: 'Startup' },
  { name: 'PitchWall', url: 'https://pitchwall.co', dr: 47, category: 'Startup' },
  { name: 'GPTE', url: 'https://gpte.ai', dr: 50, category: 'AI Tools' },
  { name: 'DevHunt', url: 'https://devhunt.org', dr: 49, category: 'Developer' },
  { name: 'Product Hunt', url: 'https://producthunt.com', dr: 91, category: 'Startup' },
  { name: 'G2 Vendor Profile', url: 'https://g2.com', dr: 91, category: 'SaaS' },
  { name: 'Capterra Free Listing', url: 'https://capterra.com', dr: 91, category: 'SaaS' },
  { name: 'Trustpilot Business', url: 'https://trustpilot.com', dr: 94, category: 'General' },
  { name: 'GetApp Listing', url: 'https://getapp.com', dr: 85, category: 'SaaS' },
  { name: 'StackShare Stack', url: 'https://stackshare.io', dr: 77, category: 'Developer' },
  { name: 'AppSumo Free Listing', url: 'https://appsumo.com', dr: 83, category: 'SaaS' },
  { name: 'SoftwareSuggest Free', url: 'https://softwaresuggest.com', dr: 73, category: 'SaaS' },
  { name: 'SaaSWorthy', url: 'https://saasworthy.com', dr: 72, category: 'SaaS' },
  { name: 'GoodFirms Profile', url: 'https://goodfirms.co', dr: 78, category: 'SaaS' },
  { name: 'Clutch.co Profile', url: 'https://clutch.co', dr: 87, category: 'Services' },
  { name: 'Slant', url: 'https://slant.co', dr: 76, category: 'Software' },
  { name: 'NoCode.tech', url: 'https://nocode.tech', dr: 56, category: 'Automation' },
  { name: 'Startuplist', url: 'https://startuplist.io', dr: 58, category: 'Startup' },
  { name: 'VentureRadar', url: 'https://ventureradar.com', dr: 56, category: 'Startup' },
  { name: 'SaaS Landing Page', url: 'https://saaslandingpage.com', dr: 55, category: 'SaaS' },
  { name: 'FoundersBeta', url: 'https://foundersbeta.com', dr: 52, category: 'Startup' },
  { name: 'NoCode Founders', url: 'https://nocodefounders.com', dr: 51, category: 'Automation' },
  { name: 'EU-Startups Directory', url: 'https://eu-startups.com', dr: 72, category: 'Startup' },
  { name: 'GPTs Hunter', url: 'https://gptshunter.com', dr: 48, category: 'AI Tools' },
  { name: 'Find My AI Tool', url: 'https://findmyaitool.com', dr: 47, category: 'AI Tools' },
  { name: 'AI Valley', url: 'https://aivalley.ai', dr: 46, category: 'AI Tools' },
  { name: 'Altern AI', url: 'https://altern.ai', dr: 46, category: 'AI Tools' },
  { name: 'AI Depot', url: 'https://aidepot.co', dr: 45, category: 'AI Tools' },
  { name: 'GPT Forge', url: 'https://gptforge.co', dr: 45, category: 'AI Tools' },
  { name: 'Favird Registry', url: 'https://favird.com', dr: 46, category: 'General' },
  { name: 'TopAI.tools Free', url: 'https://topai.tools', dr: 52, category: 'AI Tools' },
  { name: 'HubSpot Ecosystem', url: 'https://ecosystem.hubspot.com', dr: 93, category: 'SaaS' },
  { name: 'AlternativeTo Dev', url: 'https://alternativeto.net', dr: 79, category: 'Developer' },
];

const FEATURED_PLATFORMS = [
  { name: 'SourceForge', url: 'https://sourceforge.net', dr: 92, platformType: 'Free' },
  { name: 'Product Hunt', url: 'https://producthunt.com', dr: 91, platformType: 'Free' },
  { name: 'Slashdot', url: 'https://slashdot.org', dr: 91, platformType: 'Free' },
  { name: 'Indie Hackers (Products)', url: 'https://indiehackers.com/products', dr: 80, platformType: 'Free' },
  { name: 'SaaSHub', url: 'https://saashub.com', dr: 79, platformType: 'Free' },
  { name: 'AlternativeTo', url: 'https://alternativeto.net', dr: 79, platformType: 'Free' },
  { name: "There's An AI For That (TAAFT)", url: 'https://theresanaiforthat.com', dr: 78, platformType: 'Free' },
  { name: 'Peerlist', url: 'https://peerlist.io', dr: 77, platformType: 'Free' },
];

export default function Home() {
  // Navigation & view states: 'landing' | 'checkout'
  const [view, setView] = useState('landing');
  
  // App-wide state
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Website metadata fetched from scan
  const [scannedMeta, setScannedMeta] = useState(null);
  
  // Selected Pricing Tier
  const [selectedTier, setSelectedTier] = useState(2); // 1 = Beta Spark ($79), 2 = Authority Blast ($129), 3 = Elite Takeover ($199)
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [showPostPaymentModal, setShowPostPaymentModal] = useState(false);
  const [postPaymentEmail, setPostPaymentEmail] = useState('');
  const [postPaymentEmailStatus, setPostPaymentEmailStatus] = useState('sending'); // 'sending' | 'sent' | 'failed'

  // Resume the flow after redirecting to/from Stripe Checkout
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id');
    const cancelled = params.get('payment');

    if (sessionId) {
      fetch(`/api/verify-checkout-session?session_id=${encodeURIComponent(sessionId)}`)
        .then((res) => res.json())
        .then((data) => {
          window.history.replaceState({}, '', window.location.pathname);
          localStorage.removeItem('launchjet_pending_order');

          if (data.paid) {
            const email = data.email || '';
            setView('landing');
            setPostPaymentEmail(email);
            setShowPostPaymentModal(true);
            setPostPaymentEmailStatus(email ? 'sending' : 'failed');

            // Payment doesn't log them in by itself — they still need to
            // click this link to authenticate before they can finish setup.
            if (email) {
              supabaseBrowser.auth.signInWithOtp({
                email,
                options: { emailRedirectTo: `${window.location.origin}/dashboard` },
              }).then(({ error }) => {
                setPostPaymentEmailStatus(error ? 'failed' : 'sent');
              });
            }
          } else {
            setPaymentError('Payment could not be verified. Please try again.');
            setView('checkout');
          }
        })
        .catch(() => {
          window.history.replaceState({}, '', window.location.pathname);
          setPaymentError('Payment could not be verified. Please try again.');
          setView('checkout');
        });
    } else if (cancelled === 'cancelled') {
      Promise.resolve().then(() => {
        window.history.replaceState({}, '', window.location.pathname);
        setView('checkout');
      });
    }
  }, []);

  // Handle Initial website URL analysis
  const handleWebsiteScan = async (e) => {
    e.preventDefault();
    if (!websiteUrl) {
      setErrorMessage('Please enter a website URL');
      return;
    }
    
    const pattern = new RegExp('^(https?:\\/\\/)?'+ 
      '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|'+ 
      '((\\d{1,3}\\.){3}\\d{1,3}))'+ 
      '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*'+ 
      '(\\?[;&a-z\\d%_.~+=-]*)?'+ 
      '(\\#[-a-z\\d_]*)?$','i'); 
      
    if (!pattern.test(websiteUrl)) {
      setErrorMessage('Please enter a valid URL (e.g. mycoolapp.com)');
      return;
    }
    
    setLoading(true);
    setErrorMessage('');
    
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: websiteUrl })
      });
      
      const data = await res.json();
      
      if (data.success) {
        setScannedMeta(data.meta);

        setTimeout(() => {
          setView('checkout');
          setLoading(false);
        }, 600);
      } else {
        setErrorMessage(data.error || 'Failed to scan website. Please proceed manually.');
        setLoading(false);
      }
    } catch (err) {
      setErrorMessage('Unable to connect to analysis server. Proceeding manually.');
      setLoading(false);
      setView('checkout');
    }
  };

  const handleSkipScan = () => {
    setView('checkout');
  };

  const handleDirectToStripe = async () => {
    setPaymentError('');
    setPaymentLoading(true);

    localStorage.setItem('launchjet_pending_order', JSON.stringify({
      selectedTier, websiteUrl, scannedMeta,
    }));

    try {
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier: selectedTier }),
      });
      const data = await res.json();

      if (!res.ok || !data.url) {
        setPaymentError(data.error || 'Something went wrong starting checkout.');
        setPaymentLoading(false);
        return;
      }

      window.location.href = data.url;
    } catch (err) {
      setPaymentError('Unable to reach the payment server. Please try again.');
      setPaymentLoading(false);
    }
  };


  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="grid-overlay" />
      
      {/* HEADER NAV */}
      <header>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 24px', display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center' }}>
          <div />
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => setView('landing')}>
            <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'var(--gradient-neon)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0' }}>
              <Network size={18} color="#0a0a12" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: '1.5rem', fontWeight: '800', background: 'var(--gradient-neon)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontFamily: 'var(--font-title)' }}>
              BackLinq
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '16px' }}>
            <Link href="/login" className="btn-secondary" style={{ padding: '8px 18px', fontSize: '0.85rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
              Log In
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main style={{ flex: '1 0 auto', maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '40px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        
        {/* ==============================================
            1. LANDING/SEARCH VIEW 
           ============================================== */}
        {view === 'landing' && (
          <div className="fade-in-up" style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ marginBottom: '24px' }}>
              <span className="badge badge-cyan" style={{ marginBottom: '16px' }}>🚀 Boost your SEO and Sales</span>
              <h1 style={{ fontSize: '3.5rem', lineHeight: '1.1', marginBottom: '16px', background: 'linear-gradient(to right, #ffffff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Submit Your Startup to 100+ Directories
              </h1>

            </div>

            {/* URL Input Form */}
            <div className="glass-panel glass-panel-glow" style={{ padding: '32px', marginBottom: '40px', position: 'relative' }}>
              <form onSubmit={handleWebsiteScan} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 350px', position: 'relative' }}>
                    <Search style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={20} />
                    <input 
                      type="text" 
                      placeholder="Enter your website URL to get started"
                      className="glow-input"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      style={{ width: '100%', paddingLeft: '48px' }}
                      disabled={loading}
                    />
                  </div>
                  <button type="submit" className="btn-primary" style={{ flex: '0 0 auto' }} disabled={loading}>
                    {loading ? (
                      <>
                        <div className="spinner" style={{ marginRight: '8px' }}></div>
                        Scanning Metadata...
                      </>
                    ) : (
                      <>
                        Boost SEO Now
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </div>
                {errorMessage && (
                  <p style={{ color: '#f87171', fontSize: '0.875rem', textAlign: 'left' }}>⚠️ {errorMessage}</p>
                )}
              </form>
            </div>

            {/* Trust highlights */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginTop: '20px' }}>
              <div className="glass-panel" style={{ padding: '20px', textAlign: 'left' }}>
                <Zap style={{ color: 'var(--accent-cyan)', marginBottom: '8px' }} size={24} />
                <h3 style={{ fontSize: '1rem', marginBottom: '4px' }}>Aggressive DR Growth</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Secure backlinks from domains rated up to DR 98 in 48h.</p>
              </div>
              <div className="glass-panel" style={{ padding: '20px', textAlign: 'left' }}>
                <Sparkles style={{ color: 'var(--accent-pink)', marginBottom: '8px' }} size={24} />
                <h3 style={{ fontSize: '1rem', marginBottom: '4px' }}>Hand-Submitted Listings</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Real submissions, not bots — avoids spam flags and rejections.</p>
              </div>
              <div className="glass-panel" style={{ padding: '20px', textAlign: 'left' }}>
                <ShieldCheck style={{ color: 'var(--accent-teal)', marginBottom: '8px' }} size={24} />
                <h3 style={{ fontSize: '1rem', marginBottom: '4px' }}>Proof of Work</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Clean spreadsheet report with direct URLs of all submissions.</p>
              </div>
            </div>
          </div>
        )}

        {/* ==============================================
            2. CHECKOUT & TIER VIEW
           ============================================== */}
        {view === 'checkout' && (
          <div className="fade-in-up" style={{ maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
            
            {/* SEO scan banner */}
            {scannedMeta && (
              <div className="glass-panel" style={{ display: 'flex', alignItems: 'stretch', marginBottom: '32px', borderColor: 'var(--accent-teal)', background: 'rgba(20, 184, 166, 0.05)', overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 24px', flex: '1 1 auto', minWidth: '0' }}>
                  <Image
                    src={scannedMeta.logoUrl}
                    alt="logo"
                    width={40}
                    height={40}
                    unoptimized
                    style={{ width: '40px', height: '40px', borderRadius: '8px', background: '#fff', flexShrink: '0' }}
                    onError={(e) => { if (scannedMeta.logoFallbackUrl) e.currentTarget.src = scannedMeta.logoFallbackUrl; }}
                  />
                  <div style={{ minWidth: '0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <h4 style={{ fontSize: '0.95rem' }}>Successfully scanned <span style={{ color: 'var(--accent-teal)' }}>{websiteUrl}</span></h4>
                      <span className="badge badge-teal" style={{ fontSize: '0.65rem' }}>Scan Complete</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {(() => {
                        const text = scannedMeta.tagline || scannedMeta.description;
                        return text
                          ? <>{text.substring(0, 100)}{text.length > 100 ? '...' : ''}</>
                          : null;
                      })()}
                    </p>
                  </div>
                </div>
                {scannedMeta.backlinkCount !== null && scannedMeta.backlinkCount !== undefined && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '16px 28px', borderLeft: '1px solid var(--border-color)', flexShrink: '0' }}>
                    <span style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--accent-cyan)', fontFamily: 'var(--font-title)', lineHeight: '1' }}>
                      {scannedMeta.backlinkCount}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '4px', whiteSpace: 'nowrap' }}>
                      Current Backlinks
                    </span>
                  </div>
                )}
              </div>
            )}

            <h2 style={{ fontSize: '1.75rem', marginBottom: '20px' }}>Select Directory Package</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', alignItems: 'stretch' }}>

                {/* Tier 1 */}
                <div
                  className={`glass-panel ${selectedTier === 1 ? 'glass-panel-glow' : ''}`}
                  onClick={() => setSelectedTier(1)}
                  style={{
                    padding: '24px',
                    cursor: 'pointer',
                    position: 'relative',
                    transform: selectedTier === 1 ? 'scale(1.02)' : 'none',
                    border: selectedTier === 1 ? '2px solid var(--accent-purple)' : '1px solid var(--border-color)',
                    background: selectedTier === 1 ? 'rgba(99, 102, 241, 0.16)' : undefined,
                    boxShadow: selectedTier === 1 ? '0 8px 32px 0 rgba(99, 102, 241, 0.25)' : undefined
                  }}
                >
                  <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '8px' }}>The Beta Spark</h3>
                  <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                    <span style={{ fontSize: '2.25rem', fontWeight: '800', fontFamily: 'var(--font-title)' }}>$99</span>
                    <span style={{ fontSize: '1.25rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>$199</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                    Hand-submitted to <b>50+ foundational directories</b>.
                  </p>
                  <ul style={{ fontSize: '0.9rem', color: 'var(--text-primary)', listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0', marginTop: '2px' }} /> Suitable for every SaaS (API, non-AI tools, boilerplates, directories, etc.)</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0' }} /> 50+ directories</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0' }} /> Detailed Submission Report</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontWeight: '700' }}><Clock size={16} style={{ flexShrink: '0' }} /> Submitted in 7 days</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0' }} /> <span style={{ color: 'var(--accent-cyan)', fontWeight: '700' }}>50% OFF (Limited Time Offer)</span></li>
                  </ul>
                </div>

                {/* Tier 2 */}
                <div
                  className={`glass-panel ${selectedTier === 2 ? 'glass-panel-glow' : ''}`}
                  onClick={() => setSelectedTier(2)}
                  style={{
                    padding: '24px',
                    cursor: 'pointer',
                    position: 'relative',
                    transform: selectedTier === 2 ? 'scale(1.02)' : 'none',
                    border: selectedTier === 2 ? '2px solid var(--accent-purple)' : '1px solid var(--border-color)',
                    background: selectedTier === 2 ? 'rgba(99, 102, 241, 0.16)' : undefined,
                    boxShadow: selectedTier === 2 ? '0 8px 32px 0 rgba(99, 102, 241, 0.25)' : undefined
                  }}
                >
                  <span className="badge badge-purple" style={{ position: 'absolute', top: '-12px', right: '16px', zIndex: 20, background: 'var(--bg-main)' }}>Popular</span>
                  <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '8px' }}>The Authority Blast</h3>
                  <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                    <span style={{ fontSize: '2.25rem', fontWeight: '800', fontFamily: 'var(--font-title)' }}>$149</span>
                    <span style={{ fontSize: '1.25rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>$299</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                    Submission to <b>100+ directories</b>.
                  </p>
                  <ul style={{ fontSize: '0.9rem', color: 'var(--text-primary)', listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0', marginTop: '2px' }} /> Best fit for AI tools & fast-growing SaaS products</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0' }} /> 100+ directories</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0' }} /> Detailed Submission Report</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontWeight: '700' }}><Clock size={16} style={{ flexShrink: '0' }} /> Standard queue — submitted in 7 days</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0' }} /> <span style={{ color: 'var(--accent-cyan)', fontWeight: '700' }}>50% OFF (Limited Time Offer)</span></li>
                  </ul>
                </div>

                {/* Tier 3 */}
                <div
                  className={`glass-panel ${selectedTier === 3 ? 'glass-panel-glow' : ''}`}
                  onClick={() => setSelectedTier(3)}
                  style={{
                    padding: '24px',
                    cursor: 'pointer',
                    position: 'relative',
                    transform: selectedTier === 3 ? 'scale(1.02)' : 'none',
                    border: selectedTier === 3 ? '2px solid var(--accent-purple)' : '1px solid var(--border-color)',
                    background: selectedTier === 3 ? 'rgba(99, 102, 241, 0.16)' : undefined,
                    boxShadow: selectedTier === 3 ? '0 8px 32px 0 rgba(99, 102, 241, 0.25)' : undefined
                  }}
                >
                  <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '8px' }}>The Elite Takeover</h3>
                  <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                    <span style={{ fontSize: '2.25rem', fontWeight: '800', fontFamily: 'var(--font-title)' }}>$199</span>
                    <span style={{ fontSize: '1.25rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>$399</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                    Same complete coverage as Authority Blast — <b>100+ directories</b> — but jump the queue with priority handling.
                  </p>
                  <ul style={{ fontSize: '0.9rem', color: 'var(--text-primary)', listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>

                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontWeight: '700' }}><Zap size={16} style={{ flexShrink: '0' }} /> Your submissions get prioritized first</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0' }} /> <span style={{ color: 'var(--accent-cyan)', fontWeight: '700' }}>50% OFF (Limited Time Offer)</span></li>
                  </ul>
                </div>

            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '32px', gap: '12px' }}>
              {paymentError && (
                <p style={{ color: '#f87171', fontSize: '0.85rem' }}>⚠️ {paymentError}</p>
              )}
              <button onClick={handleDirectToStripe} className="btn-primary" style={{ padding: '16px 40px' }} disabled={paymentLoading}>
                {paymentLoading ? (
                  <>
                    <div className="spinner" style={{ marginRight: '8px' }}></div>
                    Redirecting to Stripe...
                  </>
                ) : (
                  <>
                    Continue to Payment
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>

            {/* Directory Platform Preview */}
            <div className="glass-panel" style={{ marginTop: '40px', padding: '32px', textAlign: 'center' }}>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '4px', fontFamily: 'var(--font-title)' }}>List of Platforms</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '28px' }}>
                We will submit your startup to 100+ directories across every tier.
              </p>

              {(() => {
                const allDirs = [...TIER1_DIRS, ...TIER2_DIRS];
                const totalCount = new Set(allDirs.map((d) => d.name)).size;
                const remaining = 100;
                return (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', textAlign: 'left' }}>
                      {FEATURED_PLATFORMS.map((d, i) => (
                        <div key={i} className="glass-panel" style={{ padding: '16px', background: 'rgba(255,255,255,0.015)' }}>
                          <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#fff', marginBottom: '6px' }}>
                            {d.name}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Domain Rating: {d.dr}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Platform Type: {d.platformType}</div>
                        </div>
                      ))}
                    </div>
                    {remaining > 0 && (
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '20px' }}>+{remaining} more platforms</p>
                    )}
                  </>
                );
              })()}
            </div>

          </div>
        )}


      </main>

      {/* POST-PAYMENT LOGIN MODAL */}
      {showPostPaymentModal && (
        <div style={{ position: 'fixed', inset: '0', background: 'rgba(3, 6, 15, 0.88)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: '100', padding: '24px' }}>
          <div className="glass-panel-glow" style={{ maxWidth: '440px', width: '100%', padding: '32px', textAlign: 'center', background: 'var(--bg-main)', border: '1px solid var(--border-color)', borderRadius: '16px', boxShadow: '0 20px 60px 0 rgba(0, 0, 0, 0.6)' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>Your launch slot is secured! 🎉</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
              {postPaymentEmailStatus === 'sending' && (
                <>Sending a secure login link to{postPaymentEmail && <> <span style={{ color: '#fff' }}>{postPaymentEmail}</span></>}...</>
              )}
              {postPaymentEmailStatus === 'sent' && (
                <>We&apos;ve sent a secure login link to your inbox{postPaymentEmail && <> (<span style={{ color: '#fff' }}>{postPaymentEmail}</span>)</>}. Click below to access your dashboard, submit your startup details, and let&apos;s get you indexed.</>
              )}
              {postPaymentEmailStatus === 'failed' && (
                <>Payment succeeded, but we couldn&apos;t send the login email automatically. Go to Log In to request one.</>
              )}
            </p>
            <Link
              href="/login"
              className="btn-primary"
              style={{ textDecoration: 'none', display: 'inline-flex', marginBottom: '12px' }}
              onClick={() => setShowPostPaymentModal(false)}
            >
              Go to Log In
            </Link>
            <div>
              <button
                onClick={() => setShowPostPaymentModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.8rem', cursor: 'pointer', marginTop: '8px' }}
              >
                I&apos;ll do this later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer style={{ flexShrink: '0', borderTop: '1px solid var(--border-color)', marginTop: '60px', padding: '24px 0', background: '#03060f' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <span>© 2026 BackLinq. An indie hacker experiment.</span>
          <div style={{ display: 'flex', gap: '20px' }}>
            <span style={{ cursor: 'pointer' }} onClick={() => setView('landing')}>Home</span>
            <a href="https://reddit.com/r/google_antigravity" target="_blank" rel="noopener noreferrer">r/google_antigravity</a>
            <span>Privacy</span>
            <span>Terms</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
