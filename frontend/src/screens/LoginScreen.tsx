import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Eye, EyeOff, KeyRound, ShieldCheck, Sparkles } from 'lucide-react';
import { apiClient, AuthUser } from '../api/apiClient';
import { ArchivalContourCanvas } from '../components/ported/ArchivalContourCanvas';

gsap.registerPlugin(useGSAP);

interface LoginScreenProps {
  onAuthenticated: (user: AuthUser) => void;
}

interface AtmosphericScene {
  id: string;
  label: string;
  eyebrow: string;
  mascotQuote: string;
  backdropGradient: string;
  orbPrimary: string;
  orbSecondary: string;
  contourColor: string;
}

const SCENES: AtmosphericScene[] = [
  {
    id: 'chronicle',
    label: '01 · Chronicle Ledger',
    eyebrow: 'Warm Parchment · Morning Desk',
    mascotQuote: 'Welcome back — your 2025 archival ledger is indexed and ready.',
    backdropGradient:
      'radial-gradient(110% 90% at 18% 12%, rgba(230, 218, 209, 0.96) 0%, rgba(242, 234, 228, 0.92) 52%, rgba(209, 195, 184, 0.72) 100%)',
    orbPrimary: 'rgba(107, 107, 73, 0.22)',
    orbSecondary: 'rgba(37, 129, 133, 0.16)',
    contourColor: '#6B6B49',
  },
  {
    id: 'clarity',
    label: '02 · Forensic Clarity',
    eyebrow: 'Verdigris Mist · Evidence Grounded',
    mascotQuote: 'Every claim anchored to dated proof — zero invented certainty.',
    backdropGradient:
      'radial-gradient(105% 90% at 80% 18%, rgba(214, 227, 227, 0.72) 0%, rgba(242, 234, 228, 0.95) 54%, rgba(218, 224, 234, 0.68) 100%)',
    orbPrimary: 'rgba(37, 129, 133, 0.24)',
    orbSecondary: 'rgba(54, 93, 143, 0.20)',
    contourColor: '#258185',
  },
  {
    id: 'vault',
    label: '03 · Private Vault',
    eyebrow: 'Espresso & Crimson Knit · Share-Safe',
    mascotQuote: 'Private journals stay sealed inside your local vault before export.',
    backdropGradient:
      'radial-gradient(105% 90% at 24% 85%, rgba(209, 195, 184, 0.88) 0%, rgba(242, 234, 228, 0.94) 55%, rgba(230, 218, 209, 0.88) 100%)',
    orbPrimary: 'rgba(158, 58, 47, 0.16)',
    orbSecondary: 'rgba(51, 47, 43, 0.14)',
    contourColor: '#365D8F',
  },
];

export const LoginScreen: React.FC<LoginScreenProps> = ({ onAuthenticated }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const mascotCardRef = useRef<HTMLDivElement | null>(null);
  const orbOneRef = useRef<HTMLDivElement | null>(null);
  const orbTwoRef = useRef<HTMLDivElement | null>(null);
  const beamRef = useRef<HTMLDivElement | null>(null);
  const shutterRef = useRef<HTMLDivElement | null>(null);

  const [sceneIdx, setSceneIdx] = useState(0);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Auto-cycle atmospheric background scenes smoothly
  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % SCENES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  // Entrance choreography, ambient floating orbs & light beam sweep
  useGSAP(
    () => {
      if (prefersReducedMotion) {
        gsap.set('.login-stagger', { autoAlpha: 1, y: 0 });
        return;
      }

      gsap.from('.login-stagger', {
        y: 22,
        autoAlpha: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      if (orbOneRef.current) {
        gsap.to(orbOneRef.current, {
          x: 42,
          y: -28,
          scale: 1.08,
          duration: 7.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      if (orbTwoRef.current) {
        gsap.to(orbTwoRef.current, {
          x: -36,
          y: 30,
          scale: 0.94,
          duration: 9,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      if (beamRef.current) {
        gsap.fromTo(
          beamRef.current,
          { xPercent: -35, opacity: 0.16 },
          {
            xPercent: 45,
            opacity: 0.34,
            duration: 11,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          }
        );
      }
    },
    { scope: rootRef, dependencies: [prefersReducedMotion] }
  );

  // Subtle 3D pointer tilt on the Mascot showcase card
  const handleMascotPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !mascotCardRef.current) return;
    const rect = mascotCardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(mascotCardRef.current, {
      rotateY: nx * 8,
      rotateX: -ny * 8,
      transformPerspective: 900,
      duration: 0.45,
      ease: 'power2.out',
    });
  };

  const handleMascotPointerLeave = () => {
    if (!mascotCardRef.current) return;
    gsap.to(mascotCardRef.current, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.6,
      ease: 'power3.out',
    });
  };

  const playTransitionAndEnter = (user: AuthUser) => {
    if (prefersReducedMotion || !shutterRef.current) {
      onAuthenticated(user);
      return;
    }

    gsap.set(shutterRef.current, { display: 'flex', autoAlpha: 1, yPercent: 100 });
    gsap.to(shutterRef.current, {
      yPercent: 0,
      duration: 0.52,
      ease: 'expo.inOut',
      onComplete: () => onAuthenticated(user),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const resp =
        mode === 'login'
          ? await apiClient.login(username.trim(), password)
          : await apiClient.register(username.trim(), password, displayName.trim() || undefined);

      if (resp.authenticated && resp.user) {
        playTransitionAndEnter(resp.user);
      } else {
        setErrorMsg('Authentication could not be completed. Please try again.');
        setSubmitting(false);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
      setSubmitting(false);
    }
  };

  const handleFillDemo = () => {
    setMode('login');
    setUsername('curator');
    setPassword('almanak2025');
    setErrorMsg(null);
  };

  const activeScene = SCENES[sceneIdx];

  return (
    <div
      ref={rootRef}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[var(--color-base-100,#F2EAE4)] text-[var(--color-base-content,#1C1815)]"
    >
      {/* Cross-fading atmospheric background layers */}
      {SCENES.map((scene, idx) => (
        <div
          key={scene.id}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-[1400ms] ease-in-out"
          style={{
            background: scene.backdropGradient,
            opacity: idx === sceneIdx ? 1 : 0,
          }}
        />
      ))}

      {/* Ported Perlin Archival Contour Canvas */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <ArchivalContourCanvas
          className="h-full w-full"
          lineColor={activeScene.contourColor}
          lineOpacity={0.22}
          lineWidth={1.15}
          waveAmpX={24}
          waveAmpY={14}
          interactive={!prefersReducedMotion}
          reducedMotion={prefersReducedMotion}
        />
      </div>

      {/* Animated ambient gradient orbs & diagonal light curtain */}
      <div
        ref={orbOneRef}
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 z-0 h-[420px] w-[420px] rounded-full blur-3xl transition-colors duration-[1400ms]"
        style={{ backgroundColor: activeScene.orbPrimary }}
      />
      <div
        ref={orbTwoRef}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-24 z-0 h-[460px] w-[460px] rounded-full blur-3xl transition-colors duration-[1400ms]"
        style={{ backgroundColor: activeScene.orbSecondary }}
      />
      <div
        ref={beamRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/4 z-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent blur-2xl"
      />

      {/* Top Editorial Bar */}
      <header className="relative z-10 w-full border-b border-[var(--color-base-300,#D1C3B8)]/70 bg-[var(--color-base-100,#F2EAE4)]/70 backdrop-blur-md">
        <div className="yira-container flex h-16 items-center justify-between px-4 sm:h-20 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-field,0.5rem)] bg-[var(--color-neutral,#332F2B)] text-sm font-bold tracking-wider text-[var(--color-neutral-content,#FAF2EB)]">
              AK
            </span>
            <div>
              <span className="block text-sm font-bold uppercase tracking-[0.22em] text-[var(--color-base-content,#1C1815)] sm:text-base">
                ALMANAK
              </span>
              <span className="block text-xs text-[var(--color-secondary,#6B6B49)]">
                Archival Year-in-Review Analyst
              </span>
            </div>
          </div>

          <span className="hidden items-center gap-2 rounded-full border border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-200,#E6DAD1)]/80 px-3.5 py-1.5 text-xs font-medium text-[var(--color-neutral,#332F2B)] sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-primary,#258185)]" aria-hidden="true" />
            {activeScene.eyebrow}
          </span>
        </div>
      </header>

      {/* Main Two-Column Mascot & Auth Stage */}
      <main className="relative z-10 flex flex-1 items-center py-8 sm:py-12">
        <div className="yira-container px-4 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Mascot Editorial Portrait + Scene Transition Switcher */}
            <section
              aria-label="ALMANAK Mascot Showcase"
              className="login-stagger lg:col-span-6"
            >
              <div
                ref={mascotCardRef}
                onPointerMove={handleMascotPointerMove}
                onPointerLeave={handleMascotPointerLeave}
                className="relative overflow-hidden rounded-[var(--radius-box,0.875rem)] border border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-200,#E6DAD1)]/85 p-4 shadow-xl backdrop-blur-md sm:p-6"
              >
                {/* Swiss Corner Telemetry */}
                <div className="mb-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-secondary,#6B6B49)]">
                  <span>ALMANAK · CURATOR MASCOT</span>
                  <span>EDITION 2025</span>
                </div>

                {/* Mascot Frame */}
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-field,0.5rem)] border border-[var(--color-base-300,#D1C3B8)] bg-[#E6DAD1] sm:aspect-[16/11] lg:aspect-[5/4]">
                  <img
                    src="/story-assets/mascot-login.jpg"
                    alt="ALMANAK Archival Mascot waving in knit scarf and editorial vest"
                    className="h-full w-full object-cover object-top transition-transform duration-700"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1C1815]/80 via-[#1C1815]/25 to-transparent"
                  />
                  <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2 sm:inset-x-4 sm:bottom-4">
                    <p className="max-w-md rounded-[var(--radius-field,0.5rem)] bg-[#1C1815]/78 px-3.5 py-2 text-xs leading-relaxed text-[#FAF2EB] backdrop-blur-md sm:text-sm">
                      <span className="font-script mr-1.5 text-lg text-[#D1C3B8]">“</span>
                      {activeScene.mascotQuote}
                    </p>
                  </div>
                </div>

                {/* Interactive Background Transition Switcher */}
                <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Atmosphere transitions">
                  {SCENES.map((scene, idx) => {
                    const isSelected = idx === sceneIdx;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSceneIdx(idx)}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#258185)] ${
                          isSelected
                            ? 'bg-[var(--color-neutral,#332F2B)] text-[var(--color-neutral-content,#FAF2EB)]'
                            : 'border border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-100,#F2EAE4)]/80 text-[var(--color-base-content,#1C1815)] hover:bg-[var(--color-base-100,#F2EAE4)]'
                        }`}
                      >
                        {scene.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Right Column: Monumental Title & Sign-In Vault Card */}
            <section className="login-stagger lg:col-span-6">
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-secondary,#6B6B49)]">
                  Evidence-Anchored Year-in-Review
                </p>
                <h1 className="font-display mt-2 text-6xl font-bold uppercase leading-[0.88] tracking-tight text-[var(--color-base-content,#1C1815)] sm:text-7xl">
                  ALMANAK
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-neutral,#332F2B)] sm:text-base">
                  Cross-check tasks, calendars, and journals with{' '}
                  <span className="font-script text-2xl text-[var(--color-accent,#365D8F)]">
                    forensic honesty
                  </span>{' '}
                  — then publish mascot-crafted shareable stories with strict redaction.
                </p>
              </div>

              <div className="rounded-[var(--radius-box,0.875rem)] border border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-100,#F2EAE4)]/92 p-6 shadow-xl backdrop-blur-md sm:p-8">
                {/* Sign In / Create Account Tabs */}
                <div className="mb-6 flex items-center justify-between border-b border-[var(--color-base-300,#D1C3B8)] pb-4">
                  <div className="inline-flex rounded-full border border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-200,#E6DAD1)] p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setErrorMsg(null);
                      }}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                        mode === 'login'
                          ? 'bg-[var(--color-neutral,#332F2B)] text-[var(--color-neutral-content,#FAF2EB)]'
                          : 'text-[var(--color-base-content,#1C1815)]'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('register');
                        setErrorMsg(null);
                      }}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                        mode === 'register'
                          ? 'bg-[var(--color-neutral,#332F2B)] text-[var(--color-neutral-content,#FAF2EB)]'
                          : 'text-[var(--color-base-content,#1C1815)]'
                      }`}
                    >
                      Create Account
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleFillDemo}
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius-field,0.5rem)] border border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-200,#E6DAD1)]/70 px-3 py-1.5 text-xs font-medium text-[var(--color-base-content,#1C1815)] hover:bg-[var(--color-base-200,#E6DAD1)]"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-[var(--color-secondary,#6B6B49)]" aria-hidden="true" />
                    Fill Demo Credentials
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === 'register' && (
                    <div>
                      <label
                        htmlFor="login-display-name"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-secondary,#6B6B49)]"
                      >
                        Display Name
                      </label>
                      <input
                        id="login-display-name"
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Archival Curator"
                        className="w-full rounded-[var(--radius-field,0.5rem)] border border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-200,#E6DAD1)]/50 px-3.5 py-2.5 text-sm text-[var(--color-base-content,#1C1815)] placeholder:text-[var(--color-neutral,#332F2B)]/50 focus:border-[var(--color-primary,#258185)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary,#258185)]/30"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="login-username"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-secondary,#6B6B49)]"
                    >
                      Username
                    </label>
                    <input
                      id="login-username"
                      type="text"
                      autoComplete="username"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="curator"
                      className="w-full rounded-[var(--radius-field,0.5rem)] border border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-200,#E6DAD1)]/50 px-3.5 py-2.5 text-sm text-[var(--color-base-content,#1C1815)] placeholder:text-[var(--color-neutral,#332F2B)]/50 focus:border-[var(--color-primary,#258185)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary,#258185)]/30"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-secondary,#6B6B49)]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••"
                        className="w-full rounded-[var(--radius-field,0.5rem)] border border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-200,#E6DAD1)]/50 py-2.5 pl-3.5 pr-11 text-sm text-[var(--color-base-content,#1C1815)] placeholder:text-[var(--color-neutral,#332F2B)]/50 focus:border-[var(--color-primary,#258185)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary,#258185)]/30"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--color-neutral,#332F2B)] opacity-70 hover:opacity-100"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-[var(--radius-field,0.5rem)] border border-[var(--color-error,#85241D)]/40 bg-[var(--color-error,#85241D)]/10 px-3.5 py-2.5 text-xs font-medium text-[var(--color-error,#85241D)]"
                    >
                      {errorMsg}
                    </div>
                  )}

                  {/* Exclusive 10% Focal CTA */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-field,0.5rem)] bg-[var(--color-primary,#258185)] px-5 py-3.5 text-sm font-semibold uppercase tracking-[0.12em] text-[var(--color-primary-content,#FFFFFF)] shadow-md transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#258185)] focus-visible:ring-offset-2 disabled:opacity-60"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    {submitting
                      ? 'Opening Archive…'
                      : mode === 'login'
                        ? 'Enter ALMANAK Archive'
                        : 'Create Archive Account'}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-base-300,#D1C3B8)] pt-4 text-xs text-[var(--color-secondary,#6B6B49)]">
                  <span>
                    Demo Curator: <strong className="text-[var(--color-base-content,#1C1815)]">curator</strong> /{' '}
                    <strong className="text-[var(--color-base-content,#1C1815)]">almanak2025</strong>
                  </span>
                  <span>PostgreSQL + Redis Session</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Smooth Redirect Shutter Overlay */}
      <div
        ref={shutterRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 hidden flex-col items-center justify-center bg-[var(--color-neutral,#332F2B)] text-[var(--color-neutral-content,#FAF2EB)]"
      >
        <span className="font-display text-6xl font-bold uppercase tracking-[0.14em]">ALMANAK</span>
        <span className="font-script mt-2 text-2xl text-[var(--color-base-300,#D1C3B8)]">
          Opening 2025 Chronicle Ledger…
        </span>
      </div>
    </div>
  );
};
