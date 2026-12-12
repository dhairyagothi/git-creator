import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  GitBranch,
  GitPullRequest,
  Heart,
  Layers3,
  LockKeyhole,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import "../wrapped2026.css";

export const Route = createFileRoute("/wrapped2026")({
  head: () => ({
    meta: [
      { title: "GitHub Wrapped 2026 — Your year in code" },
      {
        name: "description",
        content:
          "A year of code, turned into a story. Preview GitHub Wrapped 2026 and explore the themes.",
      },
    ],
  }),
  component: Wrapped2026Page,
});

const themes = [
  { id: "aurora", name: "Aurora", detail: "Dreamy, electric, all yours", mark: "A" },
  { id: "terminal", name: "Terminal Noir", detail: "For the command-line soul", mark: ">_" },
  { id: "arcade", name: "Retro Arcade", detail: "Insert coin. Level up.", mark: "LVL" },
  { id: "editorial", name: "Editorial", detail: "A year worth putting in print", mark: "’26" },
] as const;

const slides = [
  {
    kicker: "YOUR YEAR IN CODE",
    title: "It started with an idea.",
    value: "2026",
    detail: "And you kept showing up.",
    icon: Sparkles,
  },
  {
    kicker: "YOU SHOWED UP",
    title: "Small steps. Big momentum.",
    value: "1,284",
    detail: "contributions made this year",
    icon: Code2,
  },
  {
    kicker: "YOU BUILT TOGETHER",
    title: "Good things are never solo.",
    value: "38",
    detail: "pull requests opened",
    icon: GitPullRequest,
  },
  {
    kicker: "THAT WAS YOUR YEAR",
    title: "Keep making things.",
    value: "2026",
    detail: "Your next chapter starts now.",
    icon: Heart,
  },
];

const heatmapLevels = Array.from({ length: 196 }, (_, index) => {
  const level = (index * 17 + Math.floor(index / 7) * 3) % 8;
  return level < 3 ? 0 : level < 5 ? 1 : level < 7 ? 2 : 3;
});

function Heatmap({ count = 196 }: { count?: number }) {
  return (
    <div className="wrapped-heatmap" aria-label="Illustrative contribution calendar">
      {heatmapLevels.slice(0, count).map((level, index) => (
        <i key={index} className={`heat-${level}`} />
      ))}
    </div>
  );
}

function Wrapped2026Page() {
  const [selectedTheme, setSelectedTheme] = useState<(typeof themes)[number]["id"]>("aurora");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [storyOpen, setStoryOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const currentTheme = themes.find((theme) => theme.id === selectedTheme) ?? themes[0];

  useEffect(() => {
    if (!storyOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setStoryOpen(false);
      if (event.key === "ArrowRight")
        setActiveSlide((current) => Math.min(current + 1, slides.length - 1));
      if (event.key === "ArrowLeft") setActiveSlide((current) => Math.max(current - 1, 0));
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [storyOpen]);

  function openStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanUsername = username.trim().replace(/^@/, "");
    if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(cleanUsername)) {
      setError("Enter a valid GitHub username to personalize the preview.");
      return;
    }
    setUsername(cleanUsername);
    setError("");
    setActiveSlide(0);
    setStoryOpen(true);
  }

  return (
    <main className="wrapped-page">
      <div className="wrapped-ambient" aria-hidden="true">
        <div className="wrapped-orb wrapped-orb-one" />
        <div className="wrapped-orb wrapped-orb-two" />
        <div className="wrapped-grid" />
      </div>

      <header className="wrapped-header">
        <a
          className="wrapped-brand"
          href="/wrapped2026"
          aria-label="GitHub Readme Tech Wrapped home"
        >
          <span className="wrapped-brand-icon">
            <Sparkles size={16} />
          </span>
          <span>
            github-readme<span className="wrapped-brand-dot">.tech</span>
          </span>
          <span className="wrapped-edition">WRAPPED ’26</span>
        </a>
        <nav className="wrapped-nav" aria-label="Wrapped navigation">
          <a href="#themes">Themes</a>
          <a href="#how-it-works">How it works</a>
          <a href="#story-preview">The story</a>
        </nav>
        <a className="wrapped-header-cta" href="#create">
          Make yours <ArrowUpRight size={15} />
        </a>
      </header>

      <section className="wrapped-hero">
        <div className="wrapped-hero-copy">
          <div className="wrapped-eyebrow">
            <span className="wrapped-eyebrow-dot" /> THE 2026 DEVELOPER EDITION
          </div>
          <h1>
            One year.
            <br />
            <span className="wrapped-headline-gradient">A million little</span>
            <br />
            commits.
          </h1>
          <p className="wrapped-hero-description">
            Your year in code, turned into a story worth sharing. The late-night builds, the tiny
            wins, the things you made real.
          </p>
          <form id="create" className="wrapped-create-form" onSubmit={openStory} noValidate>
            <label htmlFor="wrapped-username">Your GitHub username</label>
            <div className={`wrapped-input-row ${error ? "has-error" : ""}`}>
              <span className="wrapped-input-at" aria-hidden="true">
                @
              </span>
              <input
                id="wrapped-username"
                name="username"
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value);
                  if (error) setError("");
                }}
                placeholder="octocat"
                autoComplete="off"
                maxLength={39}
                aria-describedby={error ? "wrapped-form-message" : "wrapped-form-note"}
              />
              <button type="submit">
                Preview your story <ArrowRight size={16} />
              </button>
            </div>
            <p
              id={error ? "wrapped-form-message" : "wrapped-form-note"}
              className={error ? "wrapped-form-error" : "wrapped-form-note"}
            >
              {error || (
                <>
                  <LockKeyhole size={12} /> No sign-in needed · Preview uses sample stats
                </>
              )}
            </p>
          </form>
          <div className="wrapped-hero-meta">
            <span>
              <span className="wrapped-meta-check">
                <Check size={11} />
              </span>{" "}
              Made for developers
            </span>
            <span className="wrapped-meta-divider" />
            <span>2026 so far</span>
          </div>
        </div>

        <div className="wrapped-hero-art">
          <div className="wrapped-art-orbit wrapped-art-orbit-one" />
          <div className="wrapped-art-orbit wrapped-art-orbit-two" />
          <div className="wrapped-float-tag wrapped-float-tag-top">
            <Sparkles size={14} /> YOUR YEAR, DECODED
          </div>
          <div className={`wrapped-phone theme-${selectedTheme}`}>
            <div className="wrapped-phone-top">
              <span>github-readme.tech</span>
              <span className="wrapped-phone-live">
                <i /> PREVIEW
              </span>
            </div>
            <div className="wrapped-phone-content">
              <div className="wrapped-phone-avatar">G</div>
              <span className="wrapped-phone-kicker">YOUR YEAR IN CODE</span>
              <div className="wrapped-phone-year">
                2026<span>SO FAR</span>
              </div>
              <div className="wrapped-phone-user">@yourhandle</div>
              <div className="wrapped-phone-statement">A year of showing up.</div>
              <div className="wrapped-phone-stat">
                <strong>1,284</strong>
                <span>contributions</span>
              </div>
              <Heatmap />
              <div className="wrapped-phone-footer">
                <span>ILLUSTRATIVE PREVIEW</span>
                <span>01 / 04</span>
              </div>
            </div>
            <div className="wrapped-phone-glow" />
          </div>
          <div className="wrapped-float-tag wrapped-float-tag-bottom">
            <span className="wrapped-float-spark">✦</span> A STORY ONLY YOU CAN TELL
          </div>
          <div className="wrapped-art-note">
            A little preview of what’s to come <ArrowDown size={13} />
          </div>
        </div>
      </section>

      <section className="wrapped-traits" aria-label="What your story reveals">
        <div>
          <span className="wrapped-trait-number">01</span>
          <Code2 />
          <span>Your coding rhythm</span>
        </div>
        <div>
          <span className="wrapped-trait-number">02</span>
          <Layers3 />
          <span>Projects that mattered</span>
        </div>
        <div>
          <span className="wrapped-trait-number">03</span>
          <Sparkles />
          <span>Your developer DNA</span>
        </div>
        <div>
          <span className="wrapped-trait-number">04</span>
          <Heart />
          <span>Wins worth remembering</span>
        </div>
      </section>

      <section id="themes" className="wrapped-section wrapped-themes-section">
        <div className="wrapped-section-heading">
          <div>
            <div className="wrapped-eyebrow">A LOOK THAT FEELS LIKE YOU</div>
            <h2>
              Your year. <span>Your aesthetic.</span>
            </h2>
          </div>
          <p>
            One story, four different moods.
            <br />
            Pick a theme to preview it up top.
          </p>
        </div>
        <div className="wrapped-theme-grid">
          {themes.map((theme) => (
            <button
              key={theme.id}
              type="button"
              className={`wrapped-theme-card theme-${theme.id} ${selectedTheme === theme.id ? "is-selected" : ""}`}
              onClick={() => setSelectedTheme(theme.id)}
              aria-pressed={selectedTheme === theme.id}
            >
              <span className="wrapped-theme-preview">
                <span className="wrapped-theme-preview-top">
                  <i />
                  <i />
                  <i />
                  <span>YEAR IN CODE</span>
                </span>
                <span className="wrapped-theme-mark">{theme.mark}</span>
                <span className="wrapped-theme-preview-bottom">
                  2026 <i />
                  <i />
                  <i />
                  <i />
                </span>
                {selectedTheme === theme.id && (
                  <span className="wrapped-theme-check">
                    <Check size={12} />
                  </span>
                )}
              </span>
              <span className="wrapped-theme-label">
                <span>
                  <strong>{theme.name}</strong>
                  <small>{theme.detail}</small>
                </span>
                {selectedTheme === theme.id && (
                  <span className="wrapped-selected-label">SELECTED</span>
                )}
              </span>
            </button>
          ))}
        </div>
        <p className="wrapped-sample-caption">
          <Sparkles size={13} /> Previewing <strong>{currentTheme.name}</strong> · Choose your
          theme, then see the sample story
        </p>
      </section>

      <section id="story-preview" className="wrapped-story-section">
        <div className="wrapped-story-copy">
          <div className="wrapped-eyebrow">MORE THAN A NUMBER</div>
          <h2>
            Every commit
            <br />
            has a <span>backstory.</span>
          </h2>
          <p>
            Not a dashboard. A little time capsule of the things you learned, the things you
            shipped, and the days you kept going.
          </p>
          <a href="#create" className="wrapped-text-link">
            See the story format <ArrowRight size={15} />
          </a>
        </div>
        <div className={`wrapped-story-sample theme-${selectedTheme}`}>
          <div className="wrapped-story-sample-top">
            <span>GITHUB WRAPPED · ’26</span>
            <span>02 / 04</span>
          </div>
          <div className="wrapped-story-sample-content">
            <div className="wrapped-sample-icon">
              <GitPullRequest size={17} />
            </div>
            <span>YOU BUILT TOGETHER</span>
            <strong>38</strong>
            <p>pull requests opened</p>
            <div className="wrapped-sample-bars">
              {Array.from({ length: 12 }, (_, i) => (
                <i key={i} />
              ))}
            </div>
            <small>ILLUSTRATIVE SAMPLE DATA</small>
          </div>
          <div className="wrapped-story-sample-glow" />
        </div>
        <div className="wrapped-story-caption">
          <span className="wrapped-caption-line" /> A preview, not your actual stats (yet)
        </div>
      </section>

      <section id="how-it-works" className="wrapped-section wrapped-steps-section">
        <div className="wrapped-section-heading wrapped-centered-heading">
          <div>
            <div className="wrapped-eyebrow">THREE LITTLE STEPS</div>
            <h2>
              From GitHub to <span>“wow, that’s me.”</span>
            </h2>
          </div>
        </div>
        <div className="wrapped-steps">
          <article className="wrapped-step">
            <span className="wrapped-step-index">01</span>
            <div className="wrapped-step-icon">
              <GitBranch size={20} />
            </div>
            <h3>Find your year</h3>
            <p>Start with your GitHub username. No account or sign-in required to explore.</p>
          </article>
          <article className="wrapped-step">
            <span className="wrapped-step-index">02</span>
            <div className="wrapped-step-icon wrapped-step-icon-lilac">
              <Sparkles size={20} />
            </div>
            <h3>Make it yours</h3>
            <p>Choose the mood that fits your year, from terminal glow to print-inspired calm.</p>
          </article>
          <article className="wrapped-step">
            <span className="wrapped-step-index">03</span>
            <div className="wrapped-step-icon wrapped-step-icon-peach">
              <ArrowUpRight size={20} />
            </div>
            <h3>Tell your story</h3>
            <p>Explore a share-worthy recap of your builds, your rhythm, and what made it yours.</p>
          </article>
        </div>
      </section>

      <section className="wrapped-privacy">
        <div className="wrapped-privacy-icon">
          <LockKeyhole size={18} />
        </div>
        <div>
          <strong>Your code is yours.</strong>
          <p>
            This page is a visual preview. It doesn’t ask for a GitHub token or claim to fetch your
            activity.
          </p>
        </div>
        <span className="wrapped-privacy-badge">
          <Check size={12} /> PRIVATE BY DESIGN
        </span>
      </section>

      <section className="wrapped-bottom-cta">
        <div className="wrapped-bottom-glow" />
        <div className="wrapped-eyebrow">YOUR 2026, IN YOUR WORDS</div>
        <h2>
          Make a little story
          <br />
          out of <span>a big year.</span>
        </h2>
        <p>Pick a look. Enter a username. See the preview.</p>
        <a href="#create" className="wrapped-bottom-button">
          Start with the preview <ArrowRight size={16} />
        </a>
        <div className="wrapped-bottom-sparkle sparkle-one">✳</div>
        <div className="wrapped-bottom-sparkle sparkle-two">✦</div>
      </section>

      <footer className="wrapped-footer">
        <a className="wrapped-brand" href="/">
          <span className="wrapped-brand-icon">
            <Sparkles size={15} />
          </span>
          <span>
            github-readme<span className="wrapped-brand-dot">.tech</span>
          </span>
        </a>
        <span>Made for the people who make things.</span>
        <a href="https://github.com/dhairyagothi/git-creator" target="_blank" rel="noreferrer">
          Built in the open <ArrowUpRight size={13} />
        </a>
      </footer>

      <AnimatePresence>
        {storyOpen && (
          <div
            className="wrapped-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setStoryOpen(false);
            }}
          >
            <motion.div
              className="wrapped-story-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="wrapped-story-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.2 }}
            >
              <button
                className="wrapped-modal-close"
                onClick={() => setStoryOpen(false)}
                aria-label="Close preview"
              >
                <X size={18} />
              </button>
              <div className={`wrapped-modal-story theme-${selectedTheme}`}>
                <div
                  className="wrapped-modal-progress"
                  aria-label={`Slide ${activeSlide + 1} of ${slides.length}`}
                >
                  {slides.map((slide, index) => (
                    <i key={slide.kicker} className={index <= activeSlide ? "is-filled" : ""} />
                  ))}
                </div>
                <div className="wrapped-modal-top">
                  <span>GITHUB WRAPPED ’26</span>
                  <span>EXAMPLE DATA</span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSlide}
                    className="wrapped-modal-slide"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                  >
                    {(() => {
                      const slide = slides[activeSlide];
                      const Icon = slide.icon;
                      return (
                        <>
                          <span className="wrapped-modal-slide-icon">
                            <Icon size={20} />
                          </span>
                          <span className="wrapped-modal-kicker">{slide.kicker}</span>
                          <h2 id="wrapped-story-title">{slide.title}</h2>
                          <strong className="wrapped-modal-value">{slide.value}</strong>
                          <span className="wrapped-modal-detail">{slide.detail}</span>
                          <div className="wrapped-modal-user">@{username || "yourhandle"}</div>
                          {activeSlide === 1 && <Heatmap count={182} />}
                          {activeSlide === 2 && (
                            <div className="wrapped-modal-bars">
                              {Array.from({ length: 9 }, (_, i) => (
                                <i key={i} />
                              ))}
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </motion.div>
                </AnimatePresence>
                <div className="wrapped-modal-bottom">
                  <span>Illustrative preview · not your actual stats</span>
                  <span>github-readme.tech</span>
                </div>
                <button
                  className="wrapped-slide-hit wrapped-slide-hit-left"
                  onClick={() => setActiveSlide((current) => Math.max(0, current - 1))}
                  aria-label="Previous slide"
                />
                <button
                  className="wrapped-slide-hit wrapped-slide-hit-right"
                  onClick={() =>
                    setActiveSlide((current) => Math.min(slides.length - 1, current + 1))
                  }
                  aria-label="Next slide"
                />
              </div>
              <div className="wrapped-modal-controls">
                <button
                  type="button"
                  onClick={() => setActiveSlide((current) => Math.max(0, current - 1))}
                  disabled={activeSlide === 0}
                >
                  <ArrowLeft size={15} /> Previous
                </button>
                <span>
                  {String(activeSlide + 1).padStart(2, "0")} <i>/</i>{" "}
                  {String(slides.length).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide((current) => Math.min(slides.length - 1, current + 1))
                  }
                  disabled={activeSlide === slides.length - 1}
                >
                  Next <ArrowRight size={15} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
