'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import {
  ArrowRight, ArrowLeft, Upload, Sparkles, Layers, HelpCircle, Zap, Network, Plus, X,
} from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/client';
import { useMe } from '@/lib/useMe';
import { isValidUrlShape, normalizeUrl } from '@/lib/url';
import TagPicker from '@/components/TagPicker';

const TIER_NAMES = { 1: 'Beta Spark', 2: 'Authority Blast', 3: 'Elite Takeover' };

export default function OnboardingPage() {
  const { data, error, isLoading, mutate } = useMe();
  const tier = data?.tier;

  useEffect(() => {
    if (!data) return;
    if (data.signedOut) { window.location.href = '/login'; return; }
    if (!data.hasOrder) { window.location.href = '/'; return; }
    if (data.listing) { window.location.href = '/dashboard'; }
  }, [data]);

  const status = isLoading ? 'checking' : error ? 'error' : 'ready';

  const [onboardingStep, setOnboardingStep] = useState(1);
  const [appName, setAppName] = useState('');
  const [tagline, setTagline] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [logoPreview, setLogoPreview] = useState('');
  const logoInputRef = useRef(null);

  const [additionalLinks, setAdditionalLinks] = useState(['']);
  const [galleryImages, setGalleryImages] = useState([]);
  const galleryInputRef = useRef(null);
  const [videoUrl, setVideoUrl] = useState('');

  const [deepPitch, setDeepPitch] = useState('');
  const [reformattedCopy, setReformattedCopy] = useState(null);
  const [reformattingLoading, setReformattingLoading] = useState(false);

  const [pricingModel, setPricingModel] = useState('freemium');
  const [targetCategories, setTargetCategories] = useState('AI Tools, SaaS, Automation');
  const [twitterUrl, setTwitterUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [companyTwitterUrl, setCompanyTwitterUrl] = useState('');
  const [companyLinkedinUrl, setCompanyLinkedinUrl] = useState('');

  const [onboardingSubmitting, setOnboardingSubmitting] = useState(false);
  const [onboardingError, setOnboardingError] = useState('');

  const hasInvalidUrl = [
    websiteUrl, videoUrl, twitterUrl, linkedinUrl, companyTwitterUrl, companyLinkedinUrl,
    ...additionalLinks,
  ].some((url) => url && !isValidUrlShape(url));

  const applyLogoFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => setLogoPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleLogoDrop = (e) => {
    e.preventDefault();
    applyLogoFile(e.dataTransfer.files?.[0]);
  };

  const handleLogoFileChange = (e) => {
    applyLogoFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const updateAdditionalLink = (index, value) => {
    setAdditionalLinks((links) => links.map((l, i) => (i === index ? value : l)));
  };

  const addAdditionalLink = () => {
    setAdditionalLinks((links) => [...links, '']);
  };

  const removeAdditionalLink = (index) => {
    setAdditionalLinks((links) => links.filter((_, i) => i !== index));
  };

  const applyGalleryFiles = (files) => {
    Array.from(files || []).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => setGalleryImages((imgs) => [...imgs, reader.result]);
      reader.readAsDataURL(file);
    });
  };

  const handleGalleryFileChange = (e) => {
    applyGalleryFiles(e.target.files);
    e.target.value = '';
  };

  const handleGalleryDrop = (e) => {
    e.preventDefault();
    applyGalleryFiles(e.dataTransfer.files);
  };

  const removeGalleryImage = (index) => {
    setGalleryImages((imgs) => imgs.filter((_, i) => i !== index));
  };

  const handleAIReformat = async () => {
    if (!deepPitch || deepPitch.length < 30) {
      alert('Please write at least a few sentences about your product.');
      return;
    }

    setReformattingLoading(true);
    try {
      const res = await fetch('/api/reformat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: appName, description: deepPitch }),
      });
      const data = await res.json();
      if (data.success) {
        setReformattedCopy(data.variations);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setReformattingLoading(false);
    }
  };

  const applyAIAdaptations = () => {
    if (reformattedCopy) {
      setTagline(reformattedCopy.tagline);
      setShortDesc(reformattedCopy.short);
      alert('Applied AI copies to Tagline and Short Description!');
    }
  };

  const handleOnboardingComplete = async () => {
    setOnboardingSubmitting(true);
    setOnboardingError('');

    try {
      const { data: { session } } = await supabaseBrowser.auth.getSession();
      if (!session) {
        setOnboardingError('Your login session expired. Please log in again to finish setup.');
        setOnboardingSubmitting(false);
        return;
      }

      const res = await fetch('/api/complete-onboarding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          appName, tagline, shortDesc, logoUrl: logoPreview, websiteUrl,
          pricingModel, targetCategories, twitterUrl, linkedinUrl,
          companyTwitterUrl, companyLinkedinUrl,
          additionalLinks: additionalLinks.filter((l) => l.trim()),
          galleryImages, videoUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong saving your listing.');

      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
      window.location.href = '/dashboard';
    } catch (err) {
      setOnboardingError(err.message);
      setOnboardingSubmitting(false);
    }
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
          <div />
        </div>
      </header>

      <main style={{ flex: '1 0 auto', maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '40px 24px' }}>

        {status === 'checking' && (
          <div className="fade-in-up" style={{ textAlign: 'center', maxWidth: '400px', margin: '80px auto' }}>
            <div className="spinner" style={{ width: '40px', height: '40px', margin: '0 auto 16px auto', borderColor: 'var(--border-color)', borderTopColor: 'var(--accent-violet)' }}></div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading...</p>
          </div>
        )}

        {status === 'error' && (
          <div className="fade-in-up glass-panel" style={{ maxWidth: '440px', margin: '80px auto', padding: '32px', textAlign: 'center', borderColor: '#f87171' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>Something went wrong</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{error?.message}</p>
          </div>
        )}

        {status === 'ready' && (
          <div className="fade-in-up" style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>

            {tier && (
              <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                Package: <span style={{ color: 'var(--accent-cyan)', fontWeight: '700' }}>{TIER_NAMES[tier] || tier}</span>
              </p>
            )}

            {/* Step Indicators */}
            <div className="steps-indicator">
              <div className="steps-indicator-bar" style={{ width: `${(onboardingStep - 1) * 50}%` }} />
              <div className={`step-node ${onboardingStep >= 1 ? 'active' : ''} ${onboardingStep > 1 ? 'completed' : ''}`}>1</div>
              <div className={`step-node ${onboardingStep >= 2 ? 'active' : ''} ${onboardingStep > 2 ? 'completed' : ''}`}>2</div>
              <div className={`step-node ${onboardingStep >= 3 ? 'active' : ''} ${onboardingStep > 3 ? 'completed' : ''}`}>3</div>
            </div>

            <div className="glass-panel" style={{ padding: '32px' }}>

              {/* STEP 1: IDENTITY */}
              {onboardingStep === 1 && (
                <div className="fade-in-up">
                  <h2 style={{ fontSize: '1.75rem', marginBottom: '8px' }}>1. App Identity</h2>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                    Describe your startup. This represents the basic profile directories display to validation filters.
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Product Name</label>
                        <input
                          type="text"
                          placeholder="e.g. BackLinq"
                          className="glow-input"
                          value={appName}
                          onChange={(e) => setAppName(e.target.value)}
                        />
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Website URL</label>
                        <input
                          type="text"
                          placeholder="e.g. mycoolapp.com"
                          className="glow-input"
                          value={websiteUrl}
                          onChange={(e) => setWebsiteUrl(e.target.value)}
                          onBlur={(e) => setWebsiteUrl(normalizeUrl(e.target.value))}
                        />
                        {websiteUrl && !isValidUrlShape(websiteUrl) && (
                          <p style={{ fontSize: '0.75rem', color: '#f87171' }}>That doesn&apos;t look like a valid URL.</p>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Short Tagline (Max 60 chars)</label>
                          <span style={{ fontSize: '0.75rem', color: tagline.length > 60 ? '#f87171' : 'var(--text-muted)' }}>{tagline.length}/60</span>
                        </div>
                        <input
                          type="text"
                          placeholder="e.g. Auto-submit your SaaS to AI platforms."
                          className="glow-input"
                          value={tagline}
                          onChange={(e) => setTagline(e.target.value)}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Product Logo / Avatar</label>
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleLogoFileChange}
                        style={{ display: 'none' }}
                      />
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleLogoDrop}
                        onClick={() => logoInputRef.current?.click()}
                        style={{ border: '2px dashed var(--border-color)', borderRadius: '10px', height: '144px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'rgba(0,0,0,0.1)', transition: 'all 0.2s' }}
                      >
                        {logoPreview ? (
                          <img src={logoPreview} alt="Uploaded logo" style={{ width: '80px', height: '80px', borderRadius: '12px', objectFit: 'cover' }} />
                        ) : (
                          <>
                            <Upload size={28} style={{ color: 'var(--text-muted)', marginBottom: '8px' }} />
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Drag logo image here</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Square SVG, PNG (max 2MB)</span>
                          </>
                        )}
                      </div>
                      {logoPreview && (
                        <button
                          type="button"
                          onClick={() => logoInputRef.current?.click()}
                          style={{ background: 'none', border: 'none', padding: '0', color: 'var(--accent-cyan)', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer', textAlign: 'left' }}
                        >
                          Replace icon
                        </button>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Short Description (Max 500 chars)</label>
                      <span style={{ fontSize: '0.75rem', color: shortDesc.length > 500 ? '#f87171' : 'var(--text-muted)' }}>{shortDesc.length}/500</span>
                    </div>
                    <textarea
                      rows={3}
                      placeholder="What's new or different about your product? Directories utilize this for lists."
                      className="glow-input"
                      value={shortDesc}
                      onChange={(e) => setShortDesc(e.target.value)}
                      style={{ resize: 'none' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '32px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Company Twitter Profile URL</label>
                      <input
                        type="text"
                        placeholder="e.g. https://x.com/mycoolapp"
                        className="glow-input"
                        value={companyTwitterUrl}
                        onChange={(e) => setCompanyTwitterUrl(e.target.value)}
                        onBlur={(e) => setCompanyTwitterUrl(normalizeUrl(e.target.value))}
                      />
                      {companyTwitterUrl && !isValidUrlShape(companyTwitterUrl) && (
                        <p style={{ fontSize: '0.75rem', color: '#f87171' }}>That doesn&apos;t look like a valid URL.</p>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Company LinkedIn Profile URL</label>
                      <input
                        type="text"
                        placeholder="e.g. https://linkedin.com/company/mycoolapp"
                        className="glow-input"
                        value={companyLinkedinUrl}
                        onChange={(e) => setCompanyLinkedinUrl(e.target.value)}
                        onBlur={(e) => setCompanyLinkedinUrl(normalizeUrl(e.target.value))}
                      />
                      {companyLinkedinUrl && !isValidUrlShape(companyLinkedinUrl) && (
                        <p style={{ fontSize: '0.75rem', color: '#f87171' }}>That doesn&apos;t look like a valid URL.</p>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '32px' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Additional Links</label>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '-4px' }}>App Store, Google Play, Steam, Amazon, etc.</p>
                    {additionalLinks.map((link, i) => (
                      <div key={i}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                        <input
                          type="text"
                          placeholder="https://apps.apple.com/..."
                          className="glow-input"
                          value={link}
                          onChange={(e) => updateAdditionalLink(i, e.target.value)}
                          onBlur={(e) => updateAdditionalLink(i, normalizeUrl(e.target.value))}
                          style={{ flex: '1 1 auto' }}
                        />
                        {additionalLinks.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeAdditionalLink(i)}
                            className="btn-secondary"
                            style={{ padding: '8px', width: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0' }}
                          >
                            <X size={16} />
                          </button>
                        )}
                        </div>
                        {link && !isValidUrlShape(link) && (
                          <p style={{ fontSize: '0.75rem', color: '#f87171', marginTop: '4px' }}>That doesn&apos;t look like a valid URL.</p>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addAdditionalLink}
                      style={{ background: 'none', border: 'none', padding: '0', color: 'var(--accent-cyan)', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', width: 'fit-content' }}
                    >
                      <Plus size={14} /> Add more links
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '32px' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Gallery Images</label>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '-4px' }}>The first image is used as the social preview. Recommend 3 or more.</p>
                    <input
                      ref={galleryInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleGalleryFileChange}
                      style={{ display: 'none' }}
                    />
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      {galleryImages.map((img, i) => (
                        <div key={i} style={{ position: 'relative', width: '90px', height: '90px' }}>
                          <img src={img} alt={`Gallery ${i + 1}`} style={{ width: '100%', height: '100%', borderRadius: '8px', objectFit: 'cover' }} />
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(i)}
                            style={{ position: 'absolute', top: '-6px', right: '-6px', background: 'var(--bg-main)', border: '1px solid var(--border-color)', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleGalleryDrop}
                        onClick={() => galleryInputRef.current?.click()}
                        style={{ width: '90px', height: '90px', border: '2px dashed var(--border-color)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                      >
                        <Upload size={20} style={{ color: 'var(--text-muted)' }} />
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '32px' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Video / Demo URL (optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. https://youtube.com/watch?v=..."
                      className="glow-input"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      onBlur={(e) => setVideoUrl(normalizeUrl(e.target.value))}
                    />
                    {videoUrl && !isValidUrlShape(videoUrl) && (
                      <p style={{ fontSize: '0.75rem', color: '#f87171' }}>That doesn&apos;t look like a valid URL.</p>
                    )}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={() => setOnboardingStep(2)} className="btn-primary" disabled={!appName || !websiteUrl || !tagline || !shortDesc || hasInvalidUrl}>
                      Proceed to AI Copy Optimizer
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: AI OPTIMIZER */}
              {onboardingStep === 2 && (
                <div className="fade-in-up">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <h2 style={{ fontSize: '1.75rem' }}>2. AI Copy Optimizer</h2>
                    <span className="badge badge-purple"><Sparkles size={12} style={{ marginRight: '4px' }} /> LLM Pipeline</span>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                    Write your raw, comprehensive 1,000-character detailed pitch. Our backend model programmatically reformats this text into specific length restrictions.
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '32px' }}>

                    {/* Input Pitch */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Your Raw Deep Pitch (Up to 1,000 chars)</label>
                          <span style={{ fontSize: '0.75rem', color: deepPitch.length > 1000 ? '#f87171' : 'var(--text-muted)' }}>{deepPitch.length}/1000</span>
                        </div>
                        <textarea
                          rows={8}
                          placeholder="Paste your raw, detailed marketing description here. Explain target problems, technology details, and solutions. The AI handles formatting rules."
                          className="glow-input"
                          value={deepPitch}
                          onChange={(e) => setDeepPitch(e.target.value)}
                          style={{ resize: 'none', fontSize: '0.9rem', lineHeight: '1.5' }}
                        />
                      </div>

                      <button
                        onClick={handleAIReformat}
                        className="btn-primary"
                        style={{ width: '100%', gap: '10px' }}
                        disabled={reformattingLoading || !deepPitch}
                      >
                        {reformattingLoading ? (
                          <>
                            <div className="spinner"></div>
                            Reformatting copy constraints...
                          </>
                        ) : (
                          <>
                            <Sparkles size={18} />
                            Optimize Copy for Directories
                          </>
                        )}
                      </button>
                    </div>

                    {/* AI Preview panel */}
                    <div className="glass-panel" style={{ padding: '20px', background: 'rgba(0,0,0,0.2)', borderStyle: 'dashed' }}>
                      <h4 style={{ fontSize: '0.9rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Layers size={16} style={{ color: 'var(--accent-purple)' }} />
                        Format Previews
                      </h4>

                      {reformattedCopy ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.75rem' }}>
                          <div>
                            <span style={{ color: 'var(--accent-cyan)', fontWeight: '700' }}>[TAGLINE LIMIT - 60 Chars]:</span>
                            <div style={{ padding: '6px', background: 'rgba(255,255,255,0.02)', borderRadius: '4px', marginTop: '2px', border: '1px solid var(--border-color)' }}>
                              {reformattedCopy.tagline}
                            </div>
                          </div>
                          <div>
                            <span style={{ color: 'var(--accent-purple)', fontWeight: '700' }}>[SHORT LIMIT - 250 Chars]:</span>
                            <div style={{ padding: '6px', background: 'rgba(255,255,255,0.02)', borderRadius: '4px', marginTop: '2px', border: '1px solid var(--border-color)' }}>
                              {reformattedCopy.short}
                            </div>
                          </div>
                          <div>
                            <span style={{ color: 'var(--accent-pink)', fontWeight: '700' }}>[MEDIUM LIMIT - 500 Chars]:</span>
                            <div style={{ padding: '6px', background: 'rgba(255,255,255,0.02)', borderRadius: '4px', marginTop: '2px', border: '1px solid var(--border-color)' }}>
                              {reformattedCopy.medium}
                            </div>
                          </div>

                          <button onClick={applyAIAdaptations} className="btn-secondary" style={{ width: '100%', fontSize: '0.8rem', padding: '8px 12px', marginTop: '10px' }}>
                            Apply Optimized Copy to Profile
                          </button>
                        </div>
                      ) : (
                        <div style={{ height: '200px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', textAlign: 'center' }}>
                          <HelpCircle size={28} style={{ marginBottom: '8px', opacity: 0.5 }} />
                          <p style={{ fontSize: '0.8rem' }}>Write your pitch and click &quot;Optimize Copy&quot; to see real-time constraint modifications.</p>
                        </div>
                      )}
                    </div>

                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <button onClick={() => setOnboardingStep(1)} className="btn-secondary">
                      <ArrowLeft size={18} />
                      Back
                    </button>
                    <button onClick={() => setOnboardingStep(3)} className="btn-primary">
                      Configure Socials &amp; Launch
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: SOCIALS & META */}
              {onboardingStep === 3 && (
                <div className="fade-in-up">
                  <h2 style={{ fontSize: '1.75rem', marginBottom: '8px' }}>3. Launch Metadata &amp; Socials</h2>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                    Anti-spam algorithms and directories require direct founder communication. Complete metadata fields to authenticate submissions.
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '32px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Pricing Model</label>
                        <select
                          className="glow-input"
                          value={pricingModel}
                          onChange={(e) => setPricingModel(e.target.value)}
                          style={{ appearance: 'none', background: 'rgba(2, 6, 23, 0.6) url("data:image/svg+xml,%3csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3e%3cpath stroke=\'%2394a3b8\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d=\'M6 8l4 4 4-4\'/%3e%3c/svg%3e") no-repeat right 12px center/1.5em' }}
                        >
                          <option value="free">Free</option>
                          <option value="freemium">Freemium (Free tier + Paid features)</option>
                          <option value="paid">Paid Only</option>
                          <option value="open-source">Open Source</option>
                        </select>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Target Categories / Tags</label>
                        <TagPicker
                          selected={targetCategories ? targetCategories.split(',').map((s) => s.trim()).filter(Boolean) : []}
                          onChange={(tags) => setTargetCategories(tags.join(', '))}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Founder Twitter Profile URL</label>
                        <input
                          type="text"
                          placeholder="e.g. https://x.com/myname"
                          className="glow-input"
                          value={twitterUrl}
                          onChange={(e) => setTwitterUrl(e.target.value)}
                          onBlur={(e) => setTwitterUrl(normalizeUrl(e.target.value))}
                        />
                        {twitterUrl && !isValidUrlShape(twitterUrl) && (
                          <p style={{ fontSize: '0.75rem', color: '#f87171' }}>That doesn&apos;t look like a valid URL.</p>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Founder LinkedIn Profile URL</label>
                        <input
                          type="text"
                          placeholder="e.g. https://linkedin.com/in/myname"
                          className="glow-input"
                          value={linkedinUrl}
                          onChange={(e) => setLinkedinUrl(e.target.value)}
                          onBlur={(e) => setLinkedinUrl(normalizeUrl(e.target.value))}
                        />
                        {linkedinUrl && !isValidUrlShape(linkedinUrl) && (
                          <p style={{ fontSize: '0.75rem', color: '#f87171' }}>That doesn&apos;t look like a valid URL.</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {onboardingError && (
                    <p style={{ color: '#f87171', fontSize: '0.85rem', marginBottom: '16px' }}>⚠️ {onboardingError}</p>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
                    <button onClick={() => setOnboardingStep(2)} className="btn-secondary" disabled={onboardingSubmitting}>
                      <ArrowLeft size={18} />
                      Back
                    </button>
                    <button onClick={handleOnboardingComplete} className="btn-primary" style={{ gap: '8px' }} disabled={onboardingSubmitting || hasInvalidUrl}>
                      {onboardingSubmitting ? 'Submitting...' : 'Confirm & Launch Submissions'}
                      <Zap size={18} />
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}
      </main>
    </div>
  );
}
