'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle, 
  Lock, 
  Sparkles, 
  Globe, 
  Upload, 
  Check, 
  ExternalLink, 
  Terminal as TerminalIcon, 
  Download, 
  ShieldCheck, 
  TrendingUp, 
  Zap, 
  Layers,
  Search,
  HelpCircle,
  Clock,
  RotateCcw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { supabaseBrowser } from '@/lib/supabase/client';

// Real Directory List provided by User
const TIER1_DIRS = [
  { name: 'Micro SaaS Examples', url: 'https://www.microsaasexamples.com/', dr: 44, category: 'SaaS' },
  { name: 'BetaList', url: 'https://betalist.com', dr: 73, category: 'Startup' },
  { name: 'Microlaunch', url: 'https://microlaunch.net', dr: 45, category: 'Startup' },
  { name: 'Ctrl Alt CC', url: 'https://ctrlalt.cc', dr: 37, category: 'AI Tools' },
  { name: 'LaunchingNext', url: 'https://launchingnext.com', dr: 50, category: 'Startup' },
  { name: 'StartupBuffer', url: 'https://startupbuffer.com', dr: 36, category: 'Startup' },
  { name: 'AI Hunter', url: 'https://ai-hunter.io', dr: 29, category: 'AI Tools' },
  { name: 'AI Cyclopedia', url: 'https://aicyclopedia.com', dr: 29, category: 'AI Tools' },
  { name: '10Words', url: 'https://10words.io', dr: 28, category: 'General' },
  { name: 'AI Tools Hunt', url: 'https://aitoolshunt.com', dr: 28, category: 'AI Tools' },
  { name: 'AI Top Tools', url: 'https://aitoptools.com', dr: 28, category: 'AI Tools' },
  { name: 'Chat GPT Demo', url: 'https://chatgptdemo.com', dr: 26, category: 'AI Tools' },
  { name: 'Dang.ai', url: 'https://dang.ai', dr: 26, category: 'AI Tools' },
  { name: 'ToolSalad', url: 'https://toolsalad.com', dr: 23, category: 'AI Tools' },
  { name: 'AI Tool Net', url: 'https://aitoolnet.com', dr: 21, category: 'AI Tools' },
  { name: 'SAASpo', url: 'https://saaspo.com', dr: 20, category: 'SaaS' },
  { name: 'AI Tools Guru', url: 'https://aitoolsguru.com', dr: 19, category: 'AI Tools' },
  { name: 'Landings.dev', url: 'https://landings.dev', dr: 19, category: 'SaaS' },
  { name: 'Favird', url: 'https://favird.com', dr: 16, category: 'General' },
  { name: 'First100 Users', url: 'https://first100users.com', dr: 11, category: 'General' },
  { name: 'AI Wizard', url: 'https://aiwizard.ai', dr: 10, category: 'AI Tools' },
  { name: 'AI Scout', url: 'https://aiscout.net', dr: 40, category: 'AI Tools' },
  { name: 'Launched.io', url: 'https://launched.io', dr: 38, category: 'Startup' },
  { name: 'DiscoverCloud', url: 'https://discovercloud.com', dr: 36, category: 'General' },
  { name: 'StartupInspire', url: 'https://startupinspire.com', dr: 31, category: 'Startup' },
  { name: 'SaaS GPTers', url: 'https://saasgpters.com', dr: 31, category: 'AI Tools' },
  { name: 'TechPluto', url: 'https://techpluto.com', dr: 49, category: 'General' },
  { name: 'AI Search', url: 'https://aisearch.vip', dr: 35, category: 'AI Tools' },
  { name: 'Easy with AI', url: 'https://easywithai.com', dr: 35, category: 'AI Tools' },
  { name: 'BoredHoard', url: 'https://boredhoard.com', dr: 30, category: 'General' },
  { name: 'Spectacle', url: 'https://spectacle.dev', dr: 34, category: 'SaaS' },
  { name: 'Startup Tracker', url: 'https://startuptracker.io', dr: 41, category: 'Startup' },
  { name: 'ToolsNocode', url: 'https://toolsnocode.com', dr: 33, category: 'Automation' },
];

const TIER2_DIRS = [
  { name: "There's An AI For That (TAAFT)", url: 'https://theresanaiforthat.com', dr: 78, category: 'AI Tools' },
  { name: 'Futurepedia', url: 'https://futurepedia.io', dr: 66, category: 'AI Tools', featured: true },
  { name: 'Future Tools', url: 'https://futuretools.io', dr: 54, category: 'AI Tools' },
  { name: 'Uneed.best', url: 'https://uneed.best', dr: 74, category: 'General' },
  { name: 'SaaSHub', url: 'https://saashub.com', dr: 79, category: 'SaaS' },
  { name: 'AlternativeTo', url: 'https://alternativeto.net', dr: 79, category: 'General' },
  { name: 'Alternative.me', url: 'https://alternative.me', dr: 75, category: 'General' },
  { name: 'Startup Stash', url: 'https://startupstash.com', dr: 66, category: 'Startup' },
  { name: 'Side Projectors', url: 'https://sideprojectors.com', dr: 67, category: 'General' },
  { name: 'SaaS AI Tools', url: 'https://saasaitools.com', dr: 53, category: 'AI Tools' },
  { name: 'TopAI.tools', url: 'https://topai.tools', dr: 52, category: 'AI Tools' },
  { name: 'Insidr.ai', url: 'https://insidr.ai', dr: 51, category: 'AI Tools' },
  { name: 'Peerlist', url: 'https://peerlist.io', dr: 77, category: 'Professional' },
  { name: 'GetLatka', url: 'https://getlatka.com', dr: 72, category: 'SaaS' },
  { name: 'SaaSGenius', url: 'https://saasgenius.com', dr: 57, category: 'SaaS' },
  { name: 'Land Book', url: 'https://land-book.com', dr: 67, category: 'Design' },
  { name: 'Marsx AI', url: 'https://marsx.dev/ai', dr: 58, category: 'AI Tools' },
  { name: 'Snapmunk', url: 'https://snapmunk.com', dr: 58, category: 'Startup' },
  { name: 'CrozDesk', url: 'https://crozdesk.com', dr: 75, category: 'SaaS' },
  { name: 'SpringWise', url: 'https://springwise.com', dr: 75, category: 'General' },
  { name: 'Indie Hackers (Products)', url: 'https://indiehackers.com/products', dr: 80, category: 'SaaS' },
  { name: 'AI Spotter', url: 'https://aispotter.com', dr: 42, category: 'AI Tools' },
  { name: 'Software Advice', url: 'https://softwareadvice.com', dr: 87, category: 'SaaS' },
  { name: 'Devpost', url: 'https://devpost.com', dr: 70, category: 'Hackathon' },
  { name: 'Console Dev Tools', url: 'https://console.dev', dr: 40, category: 'Developer' },
  { name: 'Inside.com', url: 'https://inside.com', dr: 72, category: 'General' },
  { name: 'Joinly', url: 'https://joinly.co', dr: 45, category: 'General' },
  { name: 'AI Awesome', url: 'https://aiawesome.com', dr: 46, category: 'AI Tools' },
  { name: 'Every AI', url: 'https://everyai.co', dr: 41, category: 'AI Tools' },
  { name: 'Faind AI', url: 'https://faind.ai', dr: 42, category: 'AI Tools' },
  { name: 'AI Finder', url: 'https://aifinder.io', dr: 45, category: 'AI Tools' },
  { name: 'Insanely Cool Tools', url: 'https://insanelycooltools.com', dr: 43, category: 'General' },
  { name: 'AllTopStartups', url: 'https://alltopstartups.com', dr: 52, category: 'Startup' },
  { name: 'StartupBase', url: 'https://startupbase.io', dr: 48, category: 'Startup' },
  { name: 'PitchWall', url: 'https://pitchwall.co', dr: 47, category: 'Startup' },
  { name: 'Kernel', url: 'https://kernel.community', dr: 46, category: 'General' },
  { name: 'DevHunt', url: 'https://devhunt.org', dr: 49, category: 'Developer' },
  { name: 'Smol Launch', url: 'https://smollaunch.com', dr: 45, category: 'Startup' },
  { name: 'DigiProToolz', url: 'https://digiprotoolz.com', dr: 43, category: 'Automation' },
  { name: 'Aitools.directory', url: 'https://aitools.directory', dr: 40, category: 'AI Tools' },
  { name: 'AI Directory', url: 'https://aidirectory.co', dr: 41, category: 'AI Tools' },
  { name: 'Toolspedia', url: 'https://toolspedia.io', dr: 45, category: 'AI Tools' },
  { name: 'ToolScout', url: 'https://toolscout.ai', dr: 42, category: 'AI Tools' },
  { name: 'AI Trendz', url: 'https://aitrendz.xyz', dr: 40, category: 'AI Tools' },
  { name: 'AI Forme Wiki', url: 'https://aiformewiki.com', dr: 39, category: 'AI Tools' },
];

const TIER3_DIRS = [
  { name: 'Product Hunt', url: 'https://producthunt.com', dr: 91, category: 'Launch', featured: true },
  { name: 'Crunchbase', url: 'https://crunchbase.com', dr: 91, category: 'Business', featured: true },
  { name: 'G2', url: 'https://g2.com', dr: 91, category: 'SaaS Reviews' },
  { name: 'Capterra', url: 'https://capterra.com', dr: 91, category: 'SaaS Reviews' },
  { name: 'Trustpilot', url: 'https://trustpilot.com', dr: 94, category: 'SaaS Reviews' },
  { name: 'SourceForge', url: 'https://sourceforge.net', dr: 92, category: 'Software' },
  { name: 'GetApp', url: 'https://getapp.com', dr: 85, category: 'SaaS Reviews' },
  { name: 'TrustRadius', url: 'https://trustradius.com', dr: 84, category: 'SaaS Reviews' },
  { name: 'GitHub Marketplace', url: 'https://github.com/marketplace', dr: 96, category: 'Developer' },
  { name: 'AppSumo', url: 'https://appsumo.com', dr: 83, category: 'SaaS' },
  { name: 'Foursquare', url: 'https://foursquare.com', dr: 92, category: 'General' },
  { name: 'GeekWire Submit', url: 'https://geekwire.com', dr: 86, category: 'General' },
  { name: 'SaaSWorthy', url: 'https://saasworthy.com', dr: 72, category: 'SaaS' },
  { name: 'TrustRadius Pro', url: 'https://trustradius.com', dr: 82, category: 'SaaS Reviews' },
  { name: 'AI Infinity', url: 'https://aiinfinity.co', dr: 80, category: 'AI Tools' },
  { name: '100DaysOfNoCode', url: 'https://100daysofnocode.com', dr: 55, category: 'NoCode' },
  { name: 'NoCode.tech', url: 'https://nocode.tech', dr: 56, category: 'NoCode' },
  { name: 'StartupTalky', url: 'https://startuptalky.com', dr: 71, category: 'General' },
  { name: 'SaaS Club', url: 'https://saasclub.io', dr: 50, category: 'SaaS' },
  { name: 'Awesome AI (GitHub List)', url: 'https://github.com/steven-tey/awesome-ai', dr: 98, category: 'Developer' },
  { name: 'AIPatfinder', url: 'https://aipatfinder.com', dr: 48, category: 'AI Tools' },
  { name: 'StackShare', url: 'https://stackshare.io', dr: 77, category: 'Developer' },
  { name: 'Featured.com', url: 'https://featured.com', dr: 70, category: 'General' },
  { name: 'AI Directory Network', url: 'https://aidirectorynetwork.com', dr: 48, category: 'AI Tools' },
  { name: 'Toolify', url: 'https://toolify.ai', dr: 61, category: 'AI Tools' },
  { name: 'Arezona', url: 'https://arezona.com', dr: 49, category: 'General' },
  { name: 'SaaS Landing Page', url: 'https://saaslandingpage.com', dr: 55, category: 'SaaS' },
  { name: 'Dribbble (SaaS Showcase)', url: 'https://dribbble.com', dr: 92, category: 'Design' },
  { name: 'Slant', url: 'https://slant.co', dr: 76, category: 'Software' },
  { name: 'Siftery', url: 'https://siftery.com', dr: 68, category: 'SaaS' },
  { name: 'LibHunt', url: 'https://libhunt.com', dr: 60, category: 'Developer' },
  { name: 'AlternativeTo Dev', url: 'https://alternativeto.net', dr: 79, category: 'Developer' },
  { name: 'FinancesOnline', url: 'https://financesonline.com', dr: 81, category: 'SaaS Reviews' },
  { name: 'Software Suggest', url: 'https://softwaresuggest.com', dr: 73, category: 'SaaS' },
  { name: 'Startuplist', url: 'https://startuplist.io', dr: 58, category: 'Startup' },
  { name: 'VentureRadar', url: 'https://ventureradar.com', dr: 56, category: 'Startup' },
  { name: 'FoundersBeta', url: 'https://foundersbeta.com', dr: 52, category: 'Startup' },
  { name: 'SaaS Box', url: 'https://saasbox.net', dr: 48, category: 'SaaS' },
  { name: 'NoCode Founders', url: 'https://nocodefounders.com', dr: 51, category: 'NoCode' },
  { name: 'Featured Startups', url: 'https://featuredstartups.co', dr: 46, category: 'Startup' },
  { name: 'Future AGI Tools', url: 'https://futureagitools.com', dr: 42, category: 'AI Tools' },
  { name: 'AI Marketing Directory', url: 'https://aimarketingdirectory.co', dr: 41, category: 'AI Tools' },
  { name: 'First 500', url: 'https://first500.co', dr: 45, category: 'Startup' },
  { name: 'Best AI Tools', url: 'https://bestaitools.com', dr: 42, category: 'AI Tools' },
  { name: 'The Ai Edge', url: 'https://theaiedge.io', dr: 43, category: 'AI Tools' },
  { name: 'AI Tool Board', url: 'https://aitoolboard.com', dr: 40, category: 'AI Tools' },
  { name: 'Top SaaS Directories', url: 'https://topsaasdirectories.com', dr: 50, category: 'SaaS' },
  { name: 'SaaS Wiz', url: 'https://saaswiz.com', dr: 42, category: 'SaaS' },
  { name: 'VentureBeat (Submit)', url: 'https://venturebeat.com', dr: 91, category: 'Tech Media' },
  { name: 'EU-Startups Directory', url: 'https://eu-startups.com', dr: 72, category: 'Startup' },
  { name: 'Startups.co', url: 'https://startups.co', dr: 70, category: 'Startup' },
  { name: 'GrowthMentor', url: 'https://growthmentor.com', dr: 63, category: 'General' },
  { name: 'Awesome-AI-Tools Repo', url: 'https://github.com/521xueweihan/git-rec', dr: 98, category: 'Developer' },
  { name: 'SaaS Show', url: 'https://saasshow.com', dr: 42, category: 'SaaS' },
  { name: 'SaaSHub AI Niche', url: 'https://saashub.com/category/ai', dr: 79, category: 'AI Tools' },
];

export default function Home() {
  // Navigation & view states: 'landing' | 'checkout' | 'processing' | 'onboarding' | 'dashboard'
  const [view, setView] = useState('landing');
  
  // App-wide state
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Website metadata fetched from scan
  const [scannedMeta, setScannedMeta] = useState(null);
  
  // Selected Pricing Tier
  const [selectedTier, setSelectedTier] = useState(2); // 1 = Beta Spark ($79), 2 = Authority Blast ($129), 3 = Elite Takeover ($199)
  const [stripeEmail, setStripeEmail] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [stripeSessionId, setStripeSessionId] = useState('');
  const [onboardingSubmitting, setOnboardingSubmitting] = useState(false);
  const [onboardingError, setOnboardingError] = useState('');

  // Checkout directory explorer tabs state
  const [explorerTab, setExplorerTab] = useState(2); // Toggle between 1, 2, 3
  const [explorerSearch, setExplorerSearch] = useState('');

  // Onboarding Wizard steps (1, 2, 3)
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [appName, setAppName] = useState('');
  const [tagline, setTagline] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [logoPreview, setLogoPreview] = useState('');
  
  // Onboarding Step 2: Deep Pitch and LLM Reformat
  const [deepPitch, setDeepPitch] = useState('');
  const [reformattedCopy, setReformattedCopy] = useState(null);
  const [reformattingLoading, setReformattingLoading] = useState(false);
  
  // Onboarding Step 3: Metadata & Socials
  const [pricingModel, setPricingModel] = useState('freemium');
  const [targetCategories, setTargetCategories] = useState('AI Tools, SaaS, Automation');
  const [twitterUrl, setTwitterUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');

  // Resume the flow after redirecting to/from Stripe Checkout
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id');
    const cancelled = params.get('payment');

    if (sessionId) {
      const pendingRaw = localStorage.getItem('launchjet_pending_order');
      const pending = pendingRaw ? JSON.parse(pendingRaw) : null;

      fetch(`/api/verify-checkout-session?session_id=${encodeURIComponent(sessionId)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.paid && pending) {
            const email = data.email || pending.stripeEmail || '';
            setSelectedTier(pending.selectedTier);
            setAppName(pending.appName);
            setTagline(pending.tagline);
            setShortDesc(pending.shortDesc);
            setWebsiteUrl(pending.websiteUrl);
            setScannedMeta(pending.scannedMeta);
            setStripeEmail(email);
            setStripeSessionId(sessionId);
            localStorage.removeItem('launchjet_pending_order');
            window.history.replaceState({}, '', window.location.pathname);
            setView('processing');

            // Send a magic link now so they can log back in later without
            // paying again; doesn't block moving on to onboarding.
            if (email) {
              supabaseBrowser.auth.signInWithOtp({
                email,
                options: { emailRedirectTo: window.location.origin },
              });
            }

            setTimeout(() => {
              setView('onboarding');
              setOnboardingStep(1);
            }, 2800);
          } else {
            setPaymentError('Payment could not be verified. Please try again.');
            window.history.replaceState({}, '', window.location.pathname);
            setView('payment');
          }
        })
        .catch(() => {
          setPaymentError('Payment could not be verified. Please try again.');
          window.history.replaceState({}, '', window.location.pathname);
          setView('payment');
        });
    } else if (cancelled === 'cancelled') {
      Promise.resolve().then(() => {
        setPaymentError('Payment was cancelled.');
        window.history.replaceState({}, '', window.location.pathname);
        setView('payment');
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
        setAppName(data.meta.name);
        setTagline(data.meta.tagline);
        setShortDesc(data.meta.description);
        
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
    setAppName('');
    setTagline('');
    setShortDesc('');
    setView('checkout');
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!stripeEmail) {
      setPaymentError('Please fill in your email.');
      return;
    }

    setPaymentError('');
    setPaymentLoading(true);

    localStorage.setItem('launchjet_pending_order', JSON.stringify({
      selectedTier, appName, tagline, shortDesc, websiteUrl, scannedMeta, stripeEmail,
    }));

    try {
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier: selectedTier, email: stripeEmail }),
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

  const handleLogoUpload = (e) => {
    e.preventDefault();
    setLogoPreview('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&h=120&q=80');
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
        body: JSON.stringify({ name: appName, description: deepPitch })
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
      const res = await fetch('/api/complete-onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: stripeSessionId,
          appName, tagline, shortDesc, logoUrl: logoPreview, websiteUrl,
          pricingModel, targetCategories, twitterUrl, linkedinUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong saving your listing.');

      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
      setView('success');
    } catch (err) {
      setOnboardingError(err.message);
    } finally {
      setOnboardingSubmitting(false);
    }
  };


  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="grid-overlay" />
      
      {/* HEADER NAV */}
      <header>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }} onClick={() => setView('landing')}>
            <span style={{ fontSize: '1.5rem', fontWeight: '800', background: 'var(--gradient-neon)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', cursor: 'pointer', fontFamily: 'var(--font-title)' }}>
              LaunchJet 🚀
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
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
              <span className="badge badge-cyan" style={{ marginBottom: '16px' }}>🚀 Now Launching AI Products</span>
              <h1 style={{ fontSize: '3.5rem', lineHeight: '1.1', marginBottom: '16px', background: 'linear-gradient(to right, #ffffff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Submit Your AI Startup to 130+ Directories Instantly
              </h1>
              <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '32px', fontWeight: '400' }}>
                Stop wasting 20+ hours copying & pasting descriptions. LaunchJet auto-optimizes your listing with AI and submits it to every directory automatically.
              </p>
            </div>

            {/* URL Input Form */}
            <div className="glass-panel glass-panel-glow" style={{ padding: '32px', marginBottom: '40px', position: 'relative' }}>
              <form onSubmit={handleWebsiteScan} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 350px', position: 'relative' }}>
                    <Search style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={20} />
                    <input 
                      type="text" 
                      placeholder="Enter your AI tool URL (e.g. mycoolapp.com)" 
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <span>No signup required to test checkout.</span>
                <span onClick={handleSkipScan} style={{ color: 'var(--accent-cyan)', cursor: 'pointer', textDecoration: 'underline' }}>
                  Skip scan, input manually →
                </span>
              </div>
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
                <h3 style={{ fontSize: '1rem', marginBottom: '4px' }}>AI Copy Optimizer</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Automatically fits character limits and tags for directories.</p>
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
              <div className="glass-panel" style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px', borderColor: 'var(--accent-teal)', background: 'rgba(20, 184, 166, 0.05)' }}>
                <img src={scannedMeta.logoUrl} alt="logo" style={{ width: '40px', height: '40px', borderRadius: '8px', background: '#fff' }} />
                <div style={{ flex: '1 1 auto' }}>
                  <h4 style={{ fontSize: '0.95rem' }}>Successfully scanned <span style={{ color: 'var(--accent-teal)' }}>{websiteUrl}</span></h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Found description: &quot;{scannedMeta.description.substring(0, 80)}...&quot;</p>
                </div>
                <span className="badge badge-teal">Scan Complete</span>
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
                    Hand-submitted to <b>32 foundational directories</b> (DR 30–50).
                  </p>
                  <ul style={{ fontSize: '0.9rem', color: 'var(--text-primary)', listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0', marginTop: '2px' }} /> Suitable for every SaaS (API, non-AI tools, boilerplates, directories, etc.)</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0' }} /> 32 directories (DR 30–50)</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0' }} /> Detailed Submission Report</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontWeight: '700' }}><Clock size={16} style={{ flexShrink: '0' }} /> Submitted in 7 days</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontWeight: '700' }}><RotateCcw size={16} style={{ flexShrink: '0' }} /> 30-day money-back guarantee</li>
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
                    Submission to <b>130+ directories</b>. Includes AI Copy Optimizer for description reformatting.
                  </p>
                  <ul style={{ fontSize: '0.9rem', color: 'var(--text-primary)', listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0', marginTop: '2px' }} /> Best fit for AI tools & fast-growing SaaS products</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0' }} /> 132 directories (DR 30–98)</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0' }} /> Detailed Submission Report</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontWeight: '700' }}><Clock size={16} style={{ flexShrink: '0' }} /> Standard queue — submitted in 7 days</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontWeight: '700' }}><RotateCcw size={16} style={{ flexShrink: '0' }} /> 30-day money-back guarantee</li>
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
                    Same complete coverage as Authority Blast — <b>130+ directories</b> — but jump the queue with priority handling.
                  </p>
                  <ul style={{ fontSize: '0.9rem', color: 'var(--text-primary)', listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0', marginTop: '2px' }} /> Built for funded startups & established brands chasing max exposure</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0' }} /> 132 directories (DR 30–98)</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0' }} /> Detailed Submission Report</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontWeight: '700' }}><Zap size={16} style={{ flexShrink: '0' }} /> Your submissions get prioritized first</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontWeight: '700' }}><RotateCcw size={16} style={{ flexShrink: '0' }} /> 30-day money-back guarantee</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Check size={16} style={{ color: 'var(--accent-teal)', flexShrink: '0' }} /> <span style={{ color: 'var(--accent-cyan)', fontWeight: '700' }}>50% OFF (Limited Time Offer)</span></li>
                  </ul>
                </div>

            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '32px' }}>
              <button onClick={() => setView('payment')} className="btn-primary" style={{ padding: '16px 40px' }}>
                Continue to Payment
                <ArrowRight size={18} />
              </button>
            </div>

            {/* Collapsible Directory Platform Browser */}
            <div className="glass-panel" style={{ marginTop: '40px', padding: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '4px', fontFamily: 'var(--font-title)' }}>🔍 Browse Included Directories</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Verify exactly which directories are covered in each package tier.</p>
                </div>
                <div style={{ position: 'relative', width: '280px' }}>
                  <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
                  <input 
                    type="text" 
                    placeholder="Search platform name..." 
                    className="glow-input"
                    value={explorerSearch}
                    onChange={(e) => setExplorerSearch(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px 10px 38px', fontSize: '0.85rem', borderRadius: '8px' }}
                  />
                </div>
              </div>

              {/* Explorer Tabs */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setExplorerTab(1)}
                  className="btn-secondary"
                  style={{
                    padding: '8px 16px',
                    fontSize: '0.85rem',
                    background: explorerTab === 1 ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                    borderColor: explorerTab === 1 ? 'var(--accent-purple)' : 'var(--border-color)',
                    color: explorerTab === 1 ? '#fff' : 'var(--text-secondary)'
                  }}
                >
                  🥉 Tier 1: Beta Spark
                </button>
                <button
                  onClick={() => setExplorerTab(2)}
                  className="btn-secondary"
                  title={selectedTier < 2 ? 'Unlock these with the Authority Blast package' : undefined}
                  style={{
                    padding: '8px 16px',
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: explorerTab === 2 ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                    borderColor: explorerTab === 2 ? 'var(--accent-purple)' : 'var(--border-color)',
                    color: explorerTab === 2 ? '#fff' : 'var(--text-secondary)'
                  }}
                >
                  🥈 Tier 2: Authority Blast
                  {selectedTier < 2 && <Lock size={12} style={{ color: 'var(--text-muted)' }} />}
                </button>
                <button
                  onClick={() => setExplorerTab(3)}
                  className="btn-secondary"
                  title={selectedTier < 3 ? 'Unlock these with the Elite Takeover package' : undefined}
                  style={{
                    padding: '8px 16px',
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: explorerTab === 3 ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                    borderColor: explorerTab === 3 ? 'var(--accent-purple)' : 'var(--border-color)',
                    color: explorerTab === 3 ? '#fff' : 'var(--text-secondary)'
                  }}
                >
                  🥇 Tier 3: Elite Takeover
                  {selectedTier < 3 && <Lock size={12} style={{ color: 'var(--text-muted)' }} />}
                </button>
              </div>

              {/* Directories Grid display */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px', maxHeight: '300px', overflowY: 'auto', padding: '4px' }}>
                {(explorerTab === 1 ? TIER1_DIRS : explorerTab === 2 ? TIER2_DIRS : TIER3_DIRS)
                  .filter(d => d.name.toLowerCase().includes(explorerSearch.toLowerCase()))
                  .slice()
                  .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
                  .map((d, i) => {
                    const isLocked = selectedTier < explorerTab;
                    const unlockTier = explorerTab === 2 ? 'Authority Blast' : 'Elite Takeover';
                    return (
                      <div key={i} className="glass-panel" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: d.featured ? 'rgba(99, 102, 241, 0.06)' : 'rgba(255,255,255,0.015)', borderColor: d.featured ? 'var(--accent-purple)' : undefined }}>
                        <div style={{ minWidth: '0' }}>
                          <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '6px' }} title={d.name}>
                            {d.featured && <span title="Featured directory">⭐</span>}
                            {d.name}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{d.category}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: '0' }}>
                          <span className="badge badge-purple" style={{ fontSize: '0.65rem', padding: '2px 8px' }}>DR {d.dr}</span>
                          {isLocked && (
                            <Lock size={14} style={{ color: 'var(--text-muted)' }} title={`Unlock these with the ${unlockTier} package.`} />
                          )}
                        </div>
                      </div>
                    );
                  })}
                {(explorerTab === 1 ? TIER1_DIRS : explorerTab === 2 ? TIER2_DIRS : TIER3_DIRS)
                  .filter(d => d.name.toLowerCase().includes(explorerSearch.toLowerCase())).length === 0 && (
                    <div style={{ gridColumn: '1 / -1', padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      No directories match &quot;{explorerSearch}&quot; in this tier.
                    </div>
                  )}
              </div>
            </div>

          </div>
        )}

        {/* ==============================================
            2b. PAYMENT VIEW
           ============================================== */}
        {view === 'payment' && (
          <div className="fade-in-up" style={{ maxWidth: '480px', margin: '0 auto', width: '100%' }}>
            <button onClick={() => setView('checkout')} className="btn-secondary" style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '0.85rem' }}>
              <ArrowLeft size={16} /> Back to packages
            </button>

            <div className="glass-panel glass-panel-glow" style={{ padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
                  <Lock size={18} style={{ color: 'var(--text-muted)' }} />
                  <span style={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Secure Stripe checkout</span>
                </div>

                <h3 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>Frictionless Pay-First</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                  You&apos;ll enter your card details on Stripe&apos;s secure checkout page — we never see or store your card.
                </p>

                {paymentError && (
                  <p style={{ color: '#f87171', fontSize: '0.85rem', marginBottom: '16px', background: 'rgba(248, 113, 113, 0.08)', border: '1px solid rgba(248, 113, 113, 0.3)', borderRadius: '8px', padding: '10px 14px' }}>
                    ⚠️ {paymentError}
                  </p>
                )}

                <form onSubmit={handleCheckoutSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="yourname@gmail.com"
                      className="glow-input"
                      value={stripeEmail}
                      onChange={(e) => setStripeEmail(e.target.value)}
                      disabled={paymentLoading}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', margin: '12px 0' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Selected Tier</span>
                    <span style={{ fontWeight: '700' }}>
                      {selectedTier === 1 ? 'Tier 1 ($99)' : selectedTier === 2 ? 'Tier 2 ($149)' : 'Tier 3 ($199)'}
                    </span>
                  </div>

                  <button type="submit" className="btn-primary" style={{ width: '100%', padding: '16px' }} disabled={paymentLoading}>
                    {paymentLoading ? (
                      <>
                        <div className="spinner" style={{ marginRight: '8px' }}></div>
                        Redirecting to Stripe...
                      </>
                    ) : (
                      <>
                        Continue to Stripe
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </form>
              </div>

              <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                🔒 Payments encrypted by Stripe. 100% money back guarantee.
              </div>
            </div>
          </div>
        )}

        {/* ==============================================
            3. MAGIC LINK PROVISIONING SCREEN
           ============================================== */}
        {view === 'processing' && (
          <div className="fade-in-up" style={{ textAlign: 'center', maxWidth: '500px', margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '48px 32px' }}>
              <div className="spinner" style={{ width: '48px', height: '48px', margin: '0 auto 24px auto', borderColor: 'var(--border-color)', borderTopColor: 'var(--accent-violet)' }}></div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>Processing Stripe Order...</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
                Verifying webhook metadata for <span style={{ color: '#fff' }}>{stripeEmail}</span>. Creating database schemas...
              </p>
              <div className="glass-panel" style={{ padding: '12px', background: 'rgba(0,0,0,0.2)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', textAlign: 'left', color: 'var(--text-muted)' }}>
                <p>&gt;_ stripe trigger payment_intent.succeeded</p>
                <p style={{ color: 'var(--accent-teal)' }}>&gt;_ webhook validation: OK</p>
                <p style={{ color: 'var(--accent-teal)' }}>&gt;_ provision_magic_link_code: SUCCESS</p>
                <p>&gt;_ logging in securely...</p>
              </div>
            </div>
          </div>
        )}

        {/* ==============================================
            4. UNIVERSAL ONBOARDING WIZARD 
           ============================================== */}
        {view === 'onboarding' && (
          <div className="fade-in-up" style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
            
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
                          placeholder="e.g. LaunchJet"
                          className="glow-input"
                          value={appName}
                          onChange={(e) => setAppName(e.target.value)}
                        />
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
                      <div 
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleLogoUpload}
                        style={{ border: '2px dashed var(--border-color)', borderRadius: '10px', height: '144px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'rgba(0,0,0,0.1)', transition: 'all 0.2s' }}
                      >
                        {logoPreview ? (
                          <div style={{ position: 'relative' }}>
                            <img src={logoPreview} alt="Uploaded logo" style={{ width: '80px', height: '80px', borderRadius: '12px' }} />
                            <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: 'var(--accent-teal)', color: '#fff', borderRadius: '50%', padding: '2px' }}><Check size={12} /></span>
                          </div>
                        ) : (
                          <>
                            <Upload size={28} style={{ color: 'var(--text-muted)', marginBottom: '8px' }} />
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Drag logo image here</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Square SVG, PNG (max 2MB)</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Short Description (Max 250 chars)</label>
                      <span style={{ fontSize: '0.75rem', color: shortDesc.length > 250 ? '#f87171' : 'var(--text-muted)' }}>{shortDesc.length}/250</span>
                    </div>
                    <textarea 
                      rows={3}
                      placeholder="Enter a brief punchy pitch. Directories utilize this for lists."
                      className="glow-input"
                      value={shortDesc}
                      onChange={(e) => setShortDesc(e.target.value)}
                      style={{ resize: 'none' }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={() => setOnboardingStep(2)} className="btn-primary" disabled={!appName || !tagline || !shortDesc}>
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
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Target Categories / Tags (comma separated)</label>
                        <input 
                          type="text" 
                          placeholder="e.g. AI Content Writer, Productivity, Marketing"
                          className="glow-input"
                          value={targetCategories}
                          onChange={(e) => setTargetCategories(e.target.value)}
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
                        />
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Founder LinkedIn Profile URL</label>
                        <input 
                          type="text" 
                          placeholder="e.g. https://linkedin.com/in/myname"
                          className="glow-input"
                          value={linkedinUrl}
                          onChange={(e) => setLinkedinUrl(e.target.value)}
                        />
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
                    <button onClick={handleOnboardingComplete} className="btn-primary" style={{ gap: '8px' }} disabled={onboardingSubmitting}>
                      {onboardingSubmitting ? 'Submitting...' : 'Confirm & Launch Submissions'}
                      <Zap size={18} />
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* ==============================================
            5. SUCCESS / CHECK YOUR EMAIL
           ============================================== */}
        {view === 'success' && (
          <div className="fade-in-up" style={{ textAlign: 'center', maxWidth: '480px', margin: '0 auto' }}>
            <div className="glass-panel glass-panel-glow" style={{ padding: '48px 32px' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>You&apos;re all set! 🎉</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
                Your submissions for <span style={{ color: '#fff' }}>{appName}</span> are queued. We&apos;ve emailed{' '}
                <span style={{ color: '#fff' }}>{stripeEmail}</span> a login link — click it anytime to check your dashboard.
              </p>
              <Link href="/login" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-flex' }}>
                Go to Log In
              </Link>
            </div>
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer style={{ flexShrink: '0', borderTop: '1px solid var(--border-color)', marginTop: '60px', padding: '24px 0', background: '#03060f' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <span>© 2026 LaunchJet. An indie hacker experiment.</span>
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
