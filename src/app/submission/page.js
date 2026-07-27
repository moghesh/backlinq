'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft, Upload, Rocket, Image as ImageIcon, Sliders, Network, Plus, X,
} from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/client';
import { useMe } from '@/lib/useMe';
import { isValidUrlShape, normalizeUrl } from '@/lib/url';
import TagPicker from '@/components/TagPicker';

const TABS = [
  { id: 'main', label: 'Main Info', icon: Rocket },
  { id: 'media', label: 'Images & Media', icon: ImageIcon },
  { id: 'extras', label: 'Extras', icon: Sliders },
];

export default function SubmissionPage() {
  const { data, error, isLoading, mutate } = useMe();
  const [prefilled, setPrefilled] = useState(false);
  const [activeTab, setActiveTab] = useState('main');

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

  const [pricingModel, setPricingModel] = useState('freemium');
  const [targetCategories, setTargetCategories] = useState('');
  const [twitterUrl, setTwitterUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [companyTwitterUrl, setCompanyTwitterUrl] = useState('');
  const [companyLinkedinUrl, setCompanyLinkedinUrl] = useState('');

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [savedAt, setSavedAt] = useState(null);

  const hasInvalidUrl = [
    websiteUrl, videoUrl, twitterUrl, linkedinUrl, companyTwitterUrl, companyLinkedinUrl,
    ...additionalLinks,
  ].some((url) => url && !isValidUrlShape(url));

  useEffect(() => {
    if (!data) return;
    if (data.signedOut) { window.location.href = '/login'; return; }
    if (!data.hasOrder) { window.location.href = '/'; return; }
    if (!data.listing) { window.location.href = '/onboarding'; return; }
  }, [data]);

  // Prefill from the fetched listing exactly once. Setting state directly in
  // the render body (rather than in the effect above) avoids the extra
  // render-commit-effect cascade a setState-in-effect would cause here.
  if (data?.listing && !prefilled) {
    const l = data.listing;
    setPrefilled(true);
    setAppName(l.app_name || '');
    setTagline(l.tagline || '');
    setShortDesc(l.short_desc || '');
    setWebsiteUrl(l.website_url || '');
    setLogoPreview(l.logo_url || '');
    setAdditionalLinks(l.additional_links?.length ? l.additional_links : ['']);
    setGalleryImages(l.gallery_images || []);
    setVideoUrl(l.video_url || '');
    setPricingModel(l.pricing_model || 'freemium');
    setTargetCategories(l.target_categories || '');
    setTwitterUrl(l.twitter_url || '');
    setLinkedinUrl(l.linkedin_url || '');
    setCompanyTwitterUrl(l.company_twitter_url || '');
    setCompanyLinkedinUrl(l.company_linkedin_url || '');
  }

  const status = isLoading ? 'checking' : error ? 'error' : !prefilled ? 'checking' : 'ready';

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

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');
    setSavedAt(null);

    try {
      const { data: { session } } = await supabaseBrowser.auth.getSession();
      if (!session) {
        setSaveError('Your login session expired. Please log in again.');
        setSaving(false);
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

      setSavedAt(new Date());
      mutate(); // refresh the shared /api/me cache so dashboard reflects these edits
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="grid-overlay" />

      {saving && (
        <div style={{ position: 'fixed', inset: '0', background: 'rgba(3, 6, 15, 0.75)', backdropFilter: 'blur(2px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: '200' }}>
          <div className="spinner" style={{ width: '44px', height: '44px', marginBottom: '16px', borderColor: 'var(--border-color)', borderTopColor: 'var(--accent-violet)' }}></div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Saving your changes...</p>
        </div>
      )}

      <header>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 24px', display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center' }}>
          <div>
            <Link
              href="/dashboard"
              aria-label="Back to dashboard"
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

      <main style={{ flex: '1 0 auto', maxWidth: '1100px', width: '100%', margin: '0 auto', padding: '40px 24px' }}>

        {status === 'checking' && (
          <div className="fade-in-up" style={{ textAlign: 'center', maxWidth: '400px', margin: '80px auto' }}>
            <div className="spinner" style={{ width: '40px', height: '40px', margin: '0 auto 16px auto', borderColor: 'var(--border-color)', borderTopColor: 'var(--accent-violet)' }}></div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading your listing...</p>
          </div>
        )}

        {status === 'error' && (
          <div className="fade-in-up glass-panel" style={{ maxWidth: '440px', margin: '80px auto', padding: '32px', textAlign: 'center', borderColor: '#f87171' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>Something went wrong</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{error?.message}</p>
          </div>
        )}

        {status === 'ready' && (
          <div className="fade-in-up" style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '32px', alignItems: 'flex-start' }}>

            {/* Sidebar */}
            <div>
              <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <Image
                  src={logoPreview || 'https://api.dicebear.com/7.x/identicon/svg?seed=' + encodeURIComponent(appName || 'app')}
                  alt="logo"
                  width={36}
                  height={36}
                  unoptimized
                  style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover', flexShrink: '0' }}
                />
                <div style={{ minWidth: '0' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: '700', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{appName || 'Untitled'}</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px',
                        borderRadius: '8px', border: 'none', cursor: 'pointer', textAlign: 'left',
                        background: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                        color: isActive ? '#fff' : 'var(--text-secondary)',
                        fontWeight: isActive ? '700' : '500', fontSize: '0.85rem',
                      }}
                    >
                      <Icon size={16} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Form panel */}
            <div className="glass-panel" style={{ padding: '32px' }}>

              {activeTab === 'main' && (
                <div className="fade-in-up">
                  <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Main Info</h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                    Update your product&apos;s name, tagline, description, and links.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Product Name</label>
                      <input type="text" className="glow-input" value={appName} disabled style={{ opacity: '0.6', cursor: 'not-allowed' }} />
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Locked — this is already tied to your directory submissions. Contact support to change it.</p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Website URL</label>
                      <input
                        type="text"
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
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Tagline (Max 60 chars)</label>
                        <span style={{ fontSize: '0.75rem', color: tagline.length > 60 ? '#f87171' : 'var(--text-muted)' }}>{tagline.length}/60</span>
                      </div>
                      <input type="text" className="glow-input" value={tagline} onChange={(e) => setTagline(e.target.value)} />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Short Description (Max 500 chars)</label>
                        <span style={{ fontSize: '0.75rem', color: shortDesc.length > 500 ? '#f87171' : 'var(--text-muted)' }}>{shortDesc.length}/500</span>
                      </div>
                      <textarea rows={4} className="glow-input" value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} style={{ resize: 'none' }} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Company Twitter Profile URL</label>
                        <input
                          type="text"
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

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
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
                              <button type="button" onClick={() => removeAdditionalLink(i)} className="btn-secondary" style={{ padding: '8px', width: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0' }}>
                                <X size={16} />
                              </button>
                            )}
                          </div>
                          {link && !isValidUrlShape(link) && (
                            <p style={{ fontSize: '0.75rem', color: '#f87171', marginTop: '4px' }}>That doesn&apos;t look like a valid URL.</p>
                          )}
                        </div>
                      ))}
                      <button type="button" onClick={addAdditionalLink} style={{ background: 'none', border: 'none', padding: '0', color: 'var(--accent-cyan)', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', width: 'fit-content' }}>
                        <Plus size={14} /> Add more links
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'media' && (
                <div className="fade-in-up">
                  <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Images & Media</h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                    Update your logo, gallery screenshots, and demo video.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Product Logo / Avatar</label>
                      <input ref={logoInputRef} type="file" accept="image/*" onChange={handleLogoFileChange} style={{ display: 'none' }} />
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleLogoDrop}
                        onClick={() => logoInputRef.current?.click()}
                        style={{ width: '144px', height: '144px', border: '2px dashed var(--border-color)', borderRadius: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'rgba(0,0,0,0.1)' }}
                      >
                        {logoPreview ? (
                          <Image src={logoPreview} alt="Logo" width={80} height={80} unoptimized style={{ width: '80px', height: '80px', borderRadius: '12px', objectFit: 'cover' }} />
                        ) : (
                          <>
                            <Upload size={24} style={{ color: 'var(--text-muted)', marginBottom: '6px' }} />
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Drag logo here</span>
                          </>
                        )}
                      </div>
                      {logoPreview && (
                        <button type="button" onClick={() => logoInputRef.current?.click()} style={{ background: 'none', border: 'none', padding: '0', color: 'var(--accent-cyan)', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer', textAlign: 'left' }}>
                          Replace icon
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Gallery Images</label>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '-4px' }}>The first image is used as the social preview.</p>
                      <input ref={galleryInputRef} type="file" accept="image/*" multiple onChange={handleGalleryFileChange} style={{ display: 'none' }} />
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        {galleryImages.map((img, i) => (
                          <div key={i} style={{ position: 'relative', width: '90px', height: '90px' }}>
                            <Image src={img} alt={`Gallery ${i + 1}`} width={90} height={90} unoptimized style={{ width: '100%', height: '100%', borderRadius: '8px', objectFit: 'cover' }} />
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

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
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
                  </div>
                </div>
              )}

              {activeTab === 'extras' && (
                <div className="fade-in-up">
                  <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Extras</h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                    Pricing model, categories, and founder social links.
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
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

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', gridColumn: '1 / -1' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Target Categories / Tags</label>
                      <TagPicker
                        selected={targetCategories ? targetCategories.split(',').map((s) => s.trim()).filter(Boolean) : []}
                        onChange={(tags) => setTargetCategories(tags.join(', '))}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Founder Twitter Profile URL</label>
                      <input
                        type="text"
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
              )}

              {saveError && (
                <p style={{ color: '#f87171', fontSize: '0.85rem', marginTop: '20px' }}>⚠️ {saveError}</p>
              )}
              {savedAt && !saveError && (
                <p style={{ color: 'var(--accent-teal)', fontSize: '0.85rem', marginTop: '20px' }}>✓ Saved</p>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '24px', marginTop: '24px' }}>
                <button onClick={handleSave} className="btn-primary" disabled={saving || hasInvalidUrl}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
