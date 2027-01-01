import { useRouter, type Href } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';

import { assetUri } from '@/components/marketing/assetUri';
import { CreatedByCredit } from '@/components/marketing/CreatedByCredit.web';
import {
  MARKETING_CATEGORIES,
  MARKETING_CATEGORY_ORDER,
  MARKETING_FAQ,
  MARKETING_LOGIN_HREF,
  MARKETING_PRIVACY_HREF,
  MARKETING_PROGRESS,
  MARKETING_SEO,
  MARKETING_TERMS_HREF,
  categoryDayCount,
  type MarketingCategory,
} from '@/lib/marketingHome';
import { useAuth } from '@/hooks/useAuth';
import { POST_LOGIN_HREF } from '@/lib/routes';

import './marketing.css';

const LOGO = assetUri(require('@/assets/marketing/blob-logo.webp'));
const BOB_WAVE = assetUri(require('@/assets/marketing/blob-wave-sticker.webp'));
const COIN = assetUri(require('@/assets/marketing/blob-coin.webp'));
const BOB_TROPHY = assetUri(require('@/assets/marketing/bob-trophy.png'));
const BOB_THUMBS = assetUri(require('@/assets/marketing/bob-thumbs-up.png'));
const BOB_POINT = assetUri(require('@/assets/marketing/bob-point.png'));
const ART: Record<MarketingCategory, string> = {
  fitness: assetUri(require('@/assets/marketing/fitness.png')),
  sports: assetUri(require('@/assets/marketing/sports.png')),
  creative: assetUri(require('@/assets/marketing/creative.png')),
  learning: assetUri(require('@/assets/marketing/learning.png')),
  reading: assetUri(require('@/assets/marketing/reading.png')),
  productivity: assetUri(require('@/assets/marketing/productivity.png')),
  gaming: assetUri(require('@/assets/marketing/gaming.png')),
  other: assetUri(require('@/assets/marketing/other.png')),
};

const CATEGORY_LABEL: Record<MarketingCategory, string> = {
  fitness: 'Fitness',
  sports: 'Sports',
  creative: 'Creative',
  learning: 'Learning',
  reading: 'Reading',
  productivity: 'Productivity',
  gaming: 'Gaming',
  other: 'Anything else',
};

const SAMPLE_CALENDAR_DAYS = [
  { n: '', mark: 'empty' },
  { n: '', mark: 'empty' },
  { n: '1', mark: 'done' },
  { n: '2', mark: 'done' },
  { n: '3', mark: 'empty' },
  { n: '4', mark: 'done' },
  { n: '5', mark: 'done' },
  { n: '6', mark: 'empty' },
  { n: '7', mark: 'done' },
  { n: '8', mark: 'done' },
  { n: '9', mark: 'empty' },
  { n: '10', mark: 'done' },
  { n: '11', mark: 'empty' },
  { n: '12', mark: 'done' },
  { n: '13', mark: 'done' },
  { n: '14', mark: 'empty' },
  { n: '15', mark: 'done' },
  { n: '16', mark: 'empty' },
  { n: '17', mark: 'done' },
  { n: '18', mark: 'done' },
  { n: '19', mark: 'empty' },
  { n: '20', mark: 'done' },
  { n: '21', mark: 'empty' },
  { n: '22', mark: 'done' },
  { n: '23', mark: 'done' },
  { n: '24', mark: 'empty' },
  { n: '25', mark: 'done' },
  { n: '26', mark: 'empty' },
  { n: '27', mark: 'done' },
  { n: '28', mark: 'due' },
] as const;

const SAMPLE_RINGS = [
  { name: 'Move', fill: 0.72, color: '#e85d4c' },
  { name: 'Exercise', fill: 0.58, color: '#7ac943' },
  { name: 'Stand', fill: 0.66, color: '#3db8d4' },
] as const;

function SampleRing({ name, fill, color }: { name: string; fill: number; color: string }) {
  const size = 72;
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="dash-ring">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e4ebe3" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference * fill} ${circumference}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <b>{name}</b>
      <small>Sample</small>
    </div>
  );
}

const STEPS = [
  { n: '01', title: 'Create or discover', body: 'Pick a goal you care about, or join a challenge someone else made.' },
  { n: '02', title: 'Join your people', body: 'See the task, entry fee, prize and rules before committing.' },
  { n: '03', title: 'Check in', body: 'Do the work, submit your proof, and watch your progress grow.' },
  { n: '04', title: 'Finish & celebrate', body: 'Meet the challenge rules and earn your result, alongside your friends.' },
] as const;

function setMeta(name: string, content: string, attr: 'name' | 'property' = 'name') {
  if (typeof document === 'undefined') {
    return;
  }
  let node = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (!node) {
    node = document.createElement('meta');
    node.setAttribute(attr, name);
    document.head.appendChild(node);
  }
  node.setAttribute('content', content);
}

export function MarketingHome() {
  const router = useRouter();
  const { session } = useAuth();
  const rootRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const demoRef = useRef<HTMLDialogElement>(null);
  const infoRef = useRef<HTMLDialogElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState<MarketingCategory>('fitness');
  const [official, setOfficial] = useState<'weekly' | 'monthly'>('weekly');
  const [liked, setLiked] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoStep, setDemoStep] = useState(0);
  const [proofChecked, setProofChecked] = useState(false);
  const [infoKind, setInfoKind] = useState<'creator' | 'team' | null>(null);

  const cat = MARKETING_CATEGORIES[category];
  const signedInHref = POST_LOGIN_HREF;

  function goLogin() {
    router.push(MARKETING_LOGIN_HREF as Href);
  }
  function goRegister() {
    const href = session ? signedInHref : '/register?start=form';
    if (typeof window !== 'undefined') {
      window.location.assign(href);
      return;
    }
    router.push(href as Href);
  }
  function closeMenu() {
    setMenuOpen(false);
    menuBtnRef.current?.focus();
  }
  function openDemo(fromCategory = false) {
    if (!fromCategory) {
      setCategory('fitness');
    }
    setDemoStep(0);
    setProofChecked(false);
    setDemoOpen(true);
  }

  useEffect(() => {
    document.title = MARKETING_SEO.title;
    setMeta('description', MARKETING_SEO.description);
    setMeta('og:title', MARKETING_SEO.title, 'property');
    setMeta('og:description', MARKETING_SEO.description, 'property');
    setMeta('og:url', MARKETING_SEO.canonical, 'property');
    setMeta('og:image', `${window.location.origin}${BOB_WAVE}`, 'property');
    setMeta('theme-color', '#f8f7ef');
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', MARKETING_SEO.canonical);
  }, []);

  useEffect(() => {
    const dialog = demoRef.current;
    if (!dialog) {
      return;
    }
    if (demoOpen && !dialog.open) {
      dialog.showModal();
    }
    if (!demoOpen && dialog.open) {
      dialog.close();
    }
  }, [demoOpen]);

  useEffect(() => {
    const dialog = infoRef.current;
    if (!dialog) {
      return;
    }
    if (infoKind && !dialog.open) {
      dialog.showModal();
    }
    if (!infoKind && dialog.open) {
      dialog.close();
    }
  }, [infoKind]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && menuOpen) {
        closeMenu();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const phone = useMemo(() => {
    if (step === 0) {
      return (
        <>
          <div className="phone-screen-title">Find a challenge.</div>
          <p className="phone-sub">Choose something worth doing.</p>
          <div className="mock-card">
            <div className="mock-art">
              <img src={ART.fitness} alt="" />
            </div>
            <h4>7-day movement club</h4>
            <div className="mock-row">
              <span>Consistency · 7 days</span>
              <b>Free entry</b>
            </div>
            <button className="mock-btn" type="button" onClick={() => setStep(1)}>
              View challenge
            </button>
          </div>
          <div className="mock-card">
            <div className="mock-row">
              <img src={ART.reading} style={{ width: 40 }} alt="" />
              <div>
                <b>Reading goal</b>
                <br />
                Cumulative · 14 days
              </div>
              <span className="mock-status">Open</span>
            </div>
          </div>
          <div className="mock-card">
            <div className="mock-row">
              <img src={ART.creative} style={{ width: 40 }} alt="" />
              <div>
                <b>Make something</b>
                <br />
                Points · 14 days
              </div>
              <span className="mock-status">Open</span>
            </div>
          </div>
        </>
      );
    }
    if (step === 1) {
      return (
        <>
          <div className="phone-screen-title">7-day movement club</div>
          <p className="phone-sub">Sample • Consistency challenge</p>
          <div className="mock-card">
            <div className="mock-art">
              <img src={ART.fitness} alt="" />
            </div>
            <h4>30 minutes daily</h4>
            <p className="phone-sub">Move at your own pace and submit proof every day.</p>
            <div className="mock-row">
              <span>Entry fee</span>
              <b>Free</b>
            </div>
            <div className="mock-row" style={{ marginTop: 8 }}>
              <span>Duration</span>
              <b>7 days</b>
            </div>
          </div>
          <button className="mock-btn" type="button" onClick={() => setStep(2)}>
            Join sample challenge
          </button>
        </>
      );
    }
    if (step === 2) {
      return (
        <>
          <div className="phone-screen-title">Today&apos;s check-in</div>
          <p className="phone-sub">7-day movement club</p>
          <div className="mock-card">
            <div className="mock-row">
              <b>Day 1 of 7</b>
              <span className="mock-status">In progress</span>
            </div>
            <div className="check-list">
              <div>
                <b>✓</b> Begin — start check-in
              </div>
              <div>
                <b>✓</b> Continue — add proof
              </div>
              <div>
                <b>3</b> Submit — complete check-in
              </div>
            </div>
          </div>
          <button className="mock-btn" type="button" onClick={() => setStep(3)}>
            Submit sample check-in
          </button>
        </>
      );
    }
    return (
      <>
        <div className="phone-screen-title">Promise kept.</div>
        <p className="phone-sub">Illustrative completion after all required days.</p>
        <div className="mock-card">
          <div className="result-art">
            <img src={BOB_TROPHY} alt="Bob with trophy" />
          </div>
          <div className="result-total">7 / 7</div>
          <p className="phone-sub" style={{ textAlign: 'center', marginTop: 8 }}>
            Challenge completed
          </p>
          <div className="mock-row">
            <span>Entry fee</span>
            <b>Free</b>
          </div>
        </div>
        <button className="mock-btn" type="button" onClick={() => setStep(0)}>
          Explore more
        </button>
      </>
    );
  }, [step]);

  const monthly = official === 'monthly';

  return (
    <div className="blob-mkt" ref={rootRef} id="top">
      <header className="nav">
        <div className="nav-inner">
          <a href="#top" className="brand" aria-label="blOb home">
            <img src={LOGO} alt="blOb" />
          </a>
          <nav id="main-nav" className={menuOpen ? 'is-open' : undefined} aria-label="Main navigation">
            <a href="#how" onClick={closeMenu}>
              How it works
            </a>
            <a href="#discover" onClick={closeMenu}>
              Challenges
            </a>
            <a href="#official" onClick={closeMenu}>
              Official
            </a>
            <a href="#rewards" onClick={closeMenu}>
              Rewards
            </a>
            <a href="#creators" onClick={closeMenu}>
              Creators & teams
            </a>
            <a
              href={MARKETING_LOGIN_HREF}
              onClick={(event) => {
                event.preventDefault();
                closeMenu();
                goLogin();
              }}>
              Log in
            </a>
          </nav>
          <div className="nav-actions">
            <a
              className="nav-login"
              href={MARKETING_LOGIN_HREF}
              aria-label="Log in"
              onClick={(event) => {
                event.preventDefault();
                goLogin();
              }}>
              Log in
            </a>
            <button className="btn nav-cta" type="button" onClick={goRegister}>
              Try blOb
            </button>
            <button
              ref={menuBtnRef}
              className="menu"
              id="menu"
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="main-nav"
              onClick={() => setMenuOpen((open) => !open)}>
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero wrap" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="status-dot" /> A social app for doing the things you said you&apos;d do.
            </div>
            <h1 id="hero-title">
              Make good
              <br />
              on your <em>goals.</em>
            </h1>
            <p>
              Turn what you want to accomplish into a challenge. Bring your people, check in, keep your
              promises, and earn rewards for real effort.
            </p>
            <div className="hero-actions">
              <button className="btn primary" type="button" onClick={() => openDemo(false)}>
                Try a challenge
              </button>
              <a className="text-link" href="#how">
                <span className="play">▶</span> See how it works
              </a>
            </div>
            <div className="hero-note">
              <span>✓</span> Skill-based <span>✓</span> Social by nature <span>✓</span> Your pace, your goals
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-image">
              <img className="hero-bob" src={BOB_WAVE} alt="Bob, the friendly white blOb mascot, waving" />
            </div>
            <div className="orbit o1" />
            <div className="orbit o2" />
            <div className="float-card challenge-float">
              <div className="tiny-label">
                <span className="dot" /> SAMPLE CHALLENGE
              </div>
              <div className="sample-title">The 7-day run club</div>
              <div className="float-meta">
                <span>
                  <img src={ART.fitness} alt="" /> Fitness
                </span>
                <span>7 days</span>
              </div>
              <div className="mini-progress">
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
            <div className="float-card check-float">
              <span className="checkmark">✓</span>
              <div>
                <strong>Check-in submitted</strong>
                <small>Another promise kept.</small>
              </div>
            </div>
            <div className="bob-caption">
              Hey. I&apos;m Bob.
              <br />
              <strong>I&apos;m on your side.</strong>
            </div>
          </div>
          <div className="hero-bottom">
            <span>Less scrolling. More doing.</span>
            <span>
              Scroll to explore <b>↓</b>
            </span>
          </div>
        </section>

        <section className="intro wrap">
          <div className="section-kicker">WHAT IS blOb?</div>
          <h2>
            Life is more fun
            <br />
            when we <span className="accent">do it together.</span>
          </h2>
          <div className="intro-right">
            <p>
              blOb makes everyday goals into shared, skill-based challenges. Whether you&apos;re building a
              habit, practicing a new skill, or competing with friends, you decide what effort looks like.
            </p>
            <p>It&apos;s a social feed where there&apos;s something worth sharing: the work you actually did.</p>
          </div>
        </section>

        <section id="how" className="how wrap">
          <div className="section-heading">
            <div>
              <div className="section-kicker">THE blOb EXPERIENCE</div>
              <h2>
                From “I should”
                <br />
                to <span className="accent">“I did.”</span>
              </h2>
            </div>
            <p>Four simple steps. One promise at a time.</p>
          </div>
          <div className="how-grid">
            <div className="steps" role="tablist" aria-label="How blOb works">
              {STEPS.map((item, index) => (
                <button
                  key={item.n}
                  className={step === index ? 'step active' : 'step'}
                  role="tab"
                  type="button"
                  aria-selected={step === index}
                  onClick={() => setStep(index)}>
                  <span className="step-index">{item.n}</span>
                  <div>
                    <b>{item.title}</b>
                    <p>{item.body}</p>
                  </div>
                  <span className="step-plus">→</span>
                </button>
              ))}
            </div>
            <div className="phone-stage">
              <div className="phone-decor one" />
              <div className="phone-decor two" />
              <div className="phone" aria-live="polite">
                <div className="phone-top">
                  <span>9:41</span>
                  <i />
                  <span>••• ▰</span>
                </div>
                <div className="phone-header">
                  <div className="phone-brand">
                    <img src={LOGO} alt="blOb" />
                  </div>
                  <span className="phone-wallet">
                    <img src={COIN} alt="" /> <span aria-hidden="true">$</span> <span>Wallet</span>
                  </span>
                </div>
                <div id="phone-content">{phone}</div>
                <div className="phone-nav">
                  <span>⌂</span>
                  <span className="active-icon">▤</span>
                  <span className="phone-add">+</span>
                  <span>♧</span>
                  <span>◉</span>
                </div>
              </div>
              <div className="phone-stage-label">
                <span>INTERACTIVE PREVIEW</span>
                <span>Tap any step</span>
              </div>
            </div>
          </div>
        </section>

        <section id="progress" className="progress wrap">
          <div className="progress-inner">
            <div className="progress-copy">
              <div className="section-kicker">{MARKETING_PROGRESS.kicker}</div>
              <h2>
                Your effort,
                <br />
                in <span className="accent">one place.</span>
              </h2>
              <p>{MARKETING_PROGRESS.body}</p>
              <p>{MARKETING_PROGRESS.privacy}</p>
              <p className="progress-note">{MARKETING_PROGRESS.sampleLabel}. Not live data.</p>
            </div>
            <div className="progress-stage">
              <div className="phone dash-phone" aria-label="Sample dashboard preview">
                <div className="phone-top">
                  <span>9:41</span>
                  <i />
                  <span>••• ▰</span>
                </div>
                <div className="dash-screen">
                  <div className="dash-kicker">{MARKETING_PROGRESS.sampleLabel}</div>
                  <div className="dash-you">You</div>
                  <div className="dash-profile">
                    <img src={BOB_THUMBS} alt="" />
                    <div>
                      <b>{MARKETING_PROGRESS.sampleName}</b>
                      <small>{MARKETING_PROGRESS.sampleHandle}</small>
                    </div>
                  </div>
                  <div className="dash-actions">
                    <span>Edit profile</span>
                    <span>View public</span>
                    <span>Settings</span>
                  </div>
                  <div className="dash-prompt">
                    <b>{MARKETING_PROGRESS.workoutPrompt}</b>
                    <div>
                      <span className="dash-begin">Begin check-in</span>
                      <span className="dash-later">Not now</span>
                    </div>
                  </div>
                  <div className="dash-ranges" aria-hidden="true">
                    <span>Today</span>
                    <span className="on">Week</span>
                    <span>Month</span>
                  </div>
                  <div className="dash-cal" aria-hidden="true">
                    <div className="dash-cal-head">
                      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, index) => (
                        <span key={`${letter}-${index}`}>{letter}</span>
                      ))}
                    </div>
                    <div className="dash-cal-grid">
                      {SAMPLE_CALENDAR_DAYS.map((day, index) => (
                        <span key={`${day.n}-${index}`} className={day.mark === 'empty' && !day.n ? 'pad' : day.mark}>
                          {day.n}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="dash-rings">
                    {SAMPLE_RINGS.map((ring) => (
                      <SampleRing key={ring.name} name={ring.name} fill={ring.fill} color={ring.color} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="progress-stage-label">
                <span>SAMPLE DASHBOARD</span>
                <span>Illustrative example</span>
              </div>
            </div>
          </div>
        </section>

        <section id="discover" className="discover">
          <div className="wrap discover-inner">
            <div className="section-heading">
              <div>
                <div className="section-kicker">THE POSSIBILITIES ARE YOURS</div>
                <h2>
                  If you can do it,
                  <br /> <span className="accent">challenge it.</span>
                </h2>
              </div>
              <p>From the trail to your desk to your sketchbook. Pick a category to explore what a challenge could look like.</p>
            </div>
            <div className="categories" role="tablist" aria-label="Challenge categories">
              {MARKETING_CATEGORY_ORDER.map((key) => (
                <button
                  key={key}
                  className={category === key ? 'cat active' : 'cat'}
                  role="tab"
                  type="button"
                  aria-selected={category === key}
                  onClick={() => setCategory(key)}>
                  <img src={ART[key]} alt="" />
                  <span>{CATEGORY_LABEL[key]}</span>
                </button>
              ))}
            </div>
            <div className="category-preview" aria-live="polite">
              <div className="category-art">
                <img src={ART[category]} alt="" />
              </div>
              <div className="category-info">
                <span className="tiny-label">SAMPLE COMMUNITY CHALLENGE</span>
                <h3>{cat.title}</h3>
                <p>{cat.desc}</p>
                <div className="category-rules">
                  <div>
                    <small>Duration</small>
                    <strong>{cat.duration}</strong>
                  </div>
                  <div>
                    <small>Format</small>
                    <strong>{cat.format}</strong>
                  </div>
                  <div>
                    <small>How it scores</small>
                    <strong>{cat.formatDetail}</strong>
                  </div>
                  <div>
                    <small>Entry fee</small>
                    <strong>Free</strong>
                  </div>
                </div>
              </div>
              <button className="btn dark" type="button" onClick={() => openDemo(true)}>
                Try this challenge
              </button>
            </div>
            <p className="micro">Illustrative examples. Challenges must be contests of your own personal effort and skill.</p>
          </div>
        </section>

        <section className="official wrap" id="official">
          <div className="official-inner">
            <div className="official-copy">
              <span className="official-tag">✓ &nbsp; OFFICIAL</span>
              <h2>
                New goals.
                <br />
                Shared effort.
              </h2>
              <p>
                Join the blOb community in recurring Official challenges. Bob will be cheering you on as you
                follow the rules, submit your proof, and work toward the finish.
              </p>
              <div className="official-formats">
                <div>
                  <strong>Weekly Official challenges</strong>
                  <span>A focused challenge for the week. Build consistency through the required check-ins, one day at a time.</span>
                </div>
                <div>
                  <strong>Monthly Official challenges</strong>
                  <span>A longer challenge for the month. Keep working toward the goal, meet the scheduled check-ins, and build lasting consistency.</span>
                </div>
              </div>
              <a className="btn light" href="#rewards">
                Explore rewards
              </a>
              <small>
                Official rooms use the Weekly or Monthly house format. User-created challenges can use
                consistency, points, cumulative goals, distance targets, or honor logs. Each challenge has its
                own schedule, rules, proof requirements, prize and eligibility.
              </small>
            </div>
            <div className="official-visual">
              <div className="official-rings" />
              <img src={BOB_TROPHY} alt="Bob celebrating with a trophy" />
              <article className="official-card">
                <div className="row-between">
                  <span className="official-tag">✓ Official</span>
                  <small>Illustrative example</small>
                </div>
                <div className="official-switch" role="tablist" aria-label="Official challenge format">
                  <button
                    type="button"
                    role="tab"
                    className={!monthly ? 'active' : undefined}
                    aria-selected={!monthly}
                    onClick={() => setOfficial('weekly')}>
                    Weekly
                  </button>
                  <button
                    type="button"
                    role="tab"
                    className={monthly ? 'active' : undefined}
                    aria-selected={monthly}
                    onClick={() => setOfficial('monthly')}>
                    Monthly
                  </button>
                </div>
                <div role="tabpanel" aria-live="polite">
                  <h3>{monthly ? 'Monthly consistency' : 'Weekly consistency'}</h3>
                  <div
                    className="progress-ring"
                    style={{ ['--official-progress' as string]: monthly ? '46%' : '66.7%' }}>
                    <div>
                      <b>{monthly ? 'Week 2' : '4 / 6'}</b>
                      <small>{monthly ? 'Sample progress' : 'Check-ins'}</small>
                    </div>
                  </div>
                  <div className="official-checks">
                    {(monthly ? [1, 1, 0, 0] : [1, 1, 1, 1, 0, 0]).map((done, index) => (
                      <span key={index}>{done ? '✓' : ''}</span>
                    ))}
                  </div>
                  <div className="row-between">
                    <strong>{monthly ? 'Finish the month' : 'Finish the week'}</strong>
                    <span className="chip">In progress</span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="rewards" className="rewards wrap">
          <div className="section-heading">
            <div>
              <div className="section-kicker">EFFORT HAS ITS REWARDS</div>
              <h2>
                Real effort.
                <br />
                <span className="accent">Real rewards.</span>
              </h2>
            </div>
            <p>
              Some challenges are for the satisfaction alone. Others let you compete for in-app rewards or
              eligible cash prizes. Always know what you&apos;re committing to.
            </p>
          </div>
          <div className="reward-grid">
            <article className="reward coin">
              <div className="reward-visual">
                <div className="coin-halo" />
                <img src={COIN} alt="Official gold blOb coin" />
              </div>
              <div className="reward-copy">
                <h3>Coins</h3>
                <p>
                  Earn in-app Coins through eligible activities and challenges. Use them to enter Coin-based
                  challenges or keep building your balance.
                </p>
              </div>
            </article>
            <article className="reward cash">
              <div className="reward-visual">
                <div className="cash-halo" />
                <div className="cash-symbol" aria-hidden="true">
                  $
                </div>
              </div>
              <div className="reward-copy">
                <h3>Cash prizes</h3>
                <p>
                  Compete in eligible host-funded or Official challenges with a predetermined cash prize.
                  Qualifying finishers receive awards according to the disclosed rules.
                </p>
              </div>
            </article>
          </div>
          <div className="trust">
            <div className="trust-icon">✓</div>
            <div>
              <b>Skill, not chance.</b>
              <p>
                Prizes are never guaranteed. Review the rules, eligibility, prize distribution, fees and any
                refund restrictions before you join. Cash challenges and withdrawals depend on location,
                verification and program availability. Void where prohibited.
              </p>
            </div>
          </div>
        </section>

        <section className="social">
          <div className="wrap social-inner">
            <div className="social-copy">
              <div className="section-kicker">THE SOCIAL PART</div>
              <h2>
                Good things
                <br />
                grow in <span className="accent">good company.</span>
              </h2>
              <p>
                Share what you accomplished. Encourage someone else&apos;s progress. Keep the promises you made
                to each other. Your friends aren&apos;t just an audience; they&apos;re on the same journey.
              </p>
              <div className="social-bullets">
                <span>✦ &nbsp; Friends and private groups</span>
                <span>✦ &nbsp; Challenge check-ins and reactions</span>
                <span>✦ &nbsp; A feed worth coming back to</span>
              </div>
            </div>
            <div className="social-art">
              <div className="feed-card back">
                <div className="feed-person">
                  <div className="initial orange">J</div>
                  <div>
                    <b>Jordan</b>
                    <small>In the 7-day movement club</small>
                  </div>
                </div>
                <div className="feed-post">
                  Day 5. Almost talked myself out of it.
                  <br />
                  Glad I didn&apos;t.
                </div>
                <div className="feed-image">
                  <img src={ART.fitness} alt="Teal running shoe illustration" />
                </div>
                <div className="feed-actions">♡ &nbsp; 12 &nbsp;&nbsp; ◯ 4</div>
              </div>
              <div className="feed-card front">
                <div className="feed-person">
                  <img src={BOB_POINT} alt="Bob" />
                  <div>
                    <b>
                      Bob <span className="verified">✓</span>
                    </b>
                    <small>Official</small>
                  </div>
                </div>
                <div className="feed-post">
                  You kept the promise again.
                  <br />
                  That matters to me.
                </div>
                <div className="feed-bob">
                  <img src={BOB_THUMBS} alt="Bob smiling" />
                </div>
                <div className="react-row">
                  <button
                    type="button"
                    className="reaction"
                    aria-pressed={liked}
                    onClick={() => setLiked((value) => !value)}>
                    {liked ? '♥' : '♡'} <span>{liked ? 19 : 18}</span>
                  </button>
                  <span>◯ 3</span>
                  <span>↗</span>
                </div>
              </div>
              <div className="social-label">Sample feed</div>
            </div>
          </div>
        </section>

        <section id="creators" className="creators wrap">
          <div className="section-kicker">BUILT FOR PEOPLE WHO BRING PEOPLE TOGETHER</div>
          <h2>
            Big goals. <span className="accent">Bigger together.</span>
          </h2>
          <div className="audience-grid">
            <article className="audience">
              <div className="audience-art mint">
                <img src={ART.creative} alt="Creative challenge illustration" />
              </div>
              <h3>Creators & coaches</h3>
              <p>
                Host challenges for your community. Set clear tasks, engage followers and build participation.
                A planned creator program can share a portion of eligible platform fees.
              </p>
              <button className="text-button" type="button" onClick={() => setInfoKind('creator')}>
                See creator opportunities <span>↗</span>
              </button>
            </article>
            <article className="audience">
              <div className="audience-art amber">
                <img src={ART.productivity} alt="Productivity illustration" />
              </div>
              <h3>Teams & organizations</h3>
              <p>
                Make progress visible through private team competitions. Bring your own measurable goals,
                proof requirements and scoring rules.
              </p>
              <button className="text-button" type="button" onClick={() => setInfoKind('team')}>
                See team challenges <span>↗</span>
              </button>
            </article>
            <article className="audience">
              <div className="audience-art sky">
                <img src={ART.sports} alt="Sport illustration" />
              </div>
              <h3>Friends & individuals</h3>
              <p>
                Train, learn, practice or build habits with people who care. Create a challenge around your
                own effort, or join one that inspires you.
              </p>
              <button className="text-button" type="button" onClick={() => openDemo(false)}>
                Explore a challenge <span>↗</span>
              </button>
            </article>
          </div>
        </section>

        <section id="faq" className="faq wrap">
          <div>
            <div className="section-kicker">GOOD TO KNOW</div>
            <h2>
              Questions?
              <br />
              <span className="accent">We&apos;re here.</span>
            </h2>
            <p>Everything starts with a clear promise.</p>
          </div>
          <div className="faq-list">
            {MARKETING_FAQ.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="closing wrap">
          <div className="closing-inner">
            <div>
              <div className="section-kicker">ONE GOOD DAY AT A TIME.</div>
              <h2>
                Ready when
                <br />
                <em>you are.</em>
              </h2>
              <p>Pick something worth doing. Bring a friend. Make the first promise.</p>
              <button className="btn light" type="button" onClick={goRegister}>
                Try blOb
              </button>
            </div>
            <div className="closing-bob">
              <img src={BOB_WAVE} alt="Bob waving" />
              <span>See you at the next check-in.</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="wrap footer">
        <a className="brand" href="#top">
          <img src={LOGO} alt="blOb" />
        </a>
        <p>Made for the effort. Built for each other.</p>
        <div>
          <a href="#how">How it works</a>
          <a href="#faq">FAQ</a>
          <a href={MARKETING_TERMS_HREF}>Terms</a>
          <a href={MARKETING_PRIVACY_HREF}>Privacy</a>
        </div>
        <small>
          Illustrative examples only. No sample entry creates an account, collects proof, or processes a
          payment. Cash features depend on each challenge&apos;s rules, eligibility, and availability.
        </small>
        <CreatedByCredit />
      </footer>

      <dialog
        ref={demoRef}
        onClose={() => setDemoOpen(false)}
        onClick={(event) => {
          if (event.target === demoRef.current) {
            setDemoOpen(false);
          }
        }}>
        <div className="dialog-header">
          <div className="brand">
            <img src={LOGO} alt="blOb" />
          </div>
          <button className="x" type="button" aria-label="Close demo" onClick={() => setDemoOpen(false)}>
            ×
          </button>
        </div>
        <div className="demo-content">
          <span className="tiny-label">INTERACTIVE DEMO · NO REAL ENTRY</span>
          {demoStep === 0 ? (
            <>
              <div className="demo-hero">
                <img src={ART[category]} alt="" />
              </div>
              <h3>{cat.title}</h3>
              <p>{cat.desc}</p>
              <div className="demo-result">
                <span>Format</span>
                <b>{cat.format}</b>
              </div>
              <div className="demo-result">
                <span>How it scores</span>
                <b>{cat.formatDetail}</b>
              </div>
              <div className="demo-result">
                <span>Duration</span>
                <b>{cat.duration}</b>
              </div>
              <div className="demo-result">
                <span>Entry fee</span>
                <b>Free</b>
              </div>
              <button className="btn primary" type="button" onClick={() => setDemoStep(1)}>
                Join demo challenge
              </button>
            </>
          ) : null}
          {demoStep === 1 ? (
            <>
              <h3>You&apos;re in.</h3>
              <p>
                You&apos;ve joined this illustrative challenge. Your task: <strong>{cat.task}</strong>. Check in
                when you have completed your first day.
              </p>
              <div className="check-list">
                <div>
                  <b>1</b> Begin your check-in
                </div>
                <div>
                  <b>2</b> Continue with proof
                </div>
                <div>
                  <b>3</b> Submit for review
                </div>
              </div>
              <button className="btn primary" type="button" onClick={() => setDemoStep(2)}>
                Begin
              </button>
            </>
          ) : null}
          {demoStep === 2 ? (
            <>
              <h3>Begin check-in</h3>
              <p>
                Real challenges can require different kinds of evidence. In this demo, confirm the task
                instead of uploading a real photo.
              </p>
              <label className="proof-action">
                <input
                  type="checkbox"
                  checked={proofChecked}
                  onChange={(event) => setProofChecked(event.target.checked)}
                />{' '}
                I completed the sample task.
              </label>
              <button
                className="btn primary"
                type="button"
                disabled={!proofChecked}
                onClick={() => setDemoStep(3)}>
                Continue
              </button>
            </>
          ) : null}
          {demoStep === 3 ? (
            <>
              <h3>Review & submit</h3>
              <p>You&apos;re about to submit your first sample check-in.</p>
              <div className="check-list">
                <div>
                  <b>✓</b> Task confirmed
                </div>
                <div>
                  <b>✓</b> Sample proof ready
                </div>
              </div>
              <button className="btn primary" type="button" onClick={() => setDemoStep(4)}>
                Submit
              </button>
            </>
          ) : null}
          {demoStep === 4 ? (
            <>
              <div className="demo-hero">
                <img src={BOB_THUMBS} alt="Bob smiling" />
              </div>
              <h3>That was a day.</h3>
              <p>
                Your first demo check-in is submitted. In a real challenge you would return for the remaining
                check-ins, and eligible finishers receive any prize according to the disclosed rules.
              </p>
              <div className="demo-result">
                <span>Demo progress</span>
                <b>
                  1 / {categoryDayCount(cat.duration)} days
                </b>
              </div>
              <button className="btn primary" type="button" onClick={goRegister}>
                Try blOb
              </button>
              <button className="text-button demo-secondary" type="button" onClick={() => setDemoStep(0)}>
                Try again
              </button>
            </>
          ) : null}
          <p className="demo-disclaimer">This preview doesn&apos;t create an account, collect proof or process any payment.</p>
        </div>
      </dialog>

      <dialog
        ref={infoRef}
        onClose={() => setInfoKind(null)}
        onClick={(event) => {
          if (event.target === infoRef.current) {
            setInfoKind(null);
          }
        }}>
        <div className="dialog-header">
          <div className="brand">
            <img src={LOGO} alt="blOb" />
          </div>
          <button className="x" type="button" aria-label="Close information" onClick={() => setInfoKind(null)}>
            ×
          </button>
        </div>
        <div className="demo-content">
          {infoKind === 'creator' ? (
            <>
              <span className="tiny-label">CREATOR PROGRAM · PROPOSED</span>
              <h3>Turn your audience into a community.</h3>
              <p>Build challenges around the skills and goals that your audience actually cares about.</p>
              <ul>
                <li>Define clear rules, proof and judging criteria.</li>
                <li>Give participants a dedicated space to share progress.</li>
                <li>Eligible creators may receive a share of applicable platform fees under a planned program.</li>
              </ul>
              <p>Program availability, eligibility, fee schedules and payout terms are not finalized. Revenue is not guaranteed.</p>
            </>
          ) : null}
          {infoKind === 'team' ? (
            <>
              <span className="tiny-label">PRIVATE GROUPS</span>
              <h3>Make team effort visible.</h3>
              <p>
                Set measurable activity or skill goals, define scoring and proof, and bring colleagues together
                in an invite-only challenge.
              </p>
              <ul>
                <li>Support multiple activities and comparable scoring.</li>
                <li>Keep private corporate communications within the challenge.</li>
                <li>Celebrate progress without publishing private metrics to the main feed.</li>
              </ul>
            </>
          ) : null}
          <button className="btn primary" type="button" onClick={() => setInfoKind(null)}>
            Done
          </button>
        </div>
      </dialog>
    </div>
  );
}
