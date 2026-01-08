interface LandingPageProps {
  onGetStarted: () => void
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div className="landing">
      <div className="landing-bg">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
      </div>

      <header className="landing-header">
        <div className="logo-mark">TL</div>
        <nav className="landing-nav">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#faq">FAQ</a>
          <a href="https://github.com/sukerokulabs/translater" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="https://x.com/sukerokulabs" target="_blank" rel="noopener noreferrer">X</a>
          <a href="https://buymeacoffee.com/sukerokulabs" target="_blank" rel="noopener noreferrer" className="nav-coffee">Buy me a coffee</a>
        </nav>
      </header>

      <main className="landing-main">
        <section className="hero">
          <div className="hero-badge">i18n Translation Tool</div>
          <h1 className="hero-title">
            Trans<span className="highlight">Later</span>
          </h1>
          <p className="hero-tagline">
            Because they'll translate it... <em>later</em>
          </p>
          <p className="hero-description">
            The missing tool for tracking your partner's translation progress.
            Compare locale files, spot missing keys, and finally know what's left to do.
          </p>
          <div className="hero-actions">
            <button className="cta-primary" onClick={onGetStarted}>
              Get Started
              <span className="cta-arrow">→</span>
            </button>
            <a href="#how-it-works" className="cta-secondary">
              See how it works
            </a>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-value">100%</span>
              <span className="stat-label">Client-side</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-value">0</span>
              <span className="stat-label">Data uploaded</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-value">Open</span>
              <span className="stat-label">Source</span>
            </div>
          </div>
        </section>

        <section className="demo-section" id="demo">
          <h2 className="section-title">See it in action</h2>
          <div className="demo-container">
            <div className="demo-toolbar">
              <div className="demo-project-selector">
                <span className="demo-project-icon">📁</span>
                <div className="demo-project-info">
                  <span className="demo-project-name">my-awesome-app</span>
                  <div className="demo-project-progress">
                    <div className="demo-project-progress-fill" style={{ width: '68%' }} />
                  </div>
                </div>
                <span className="demo-dropdown-arrow">▼</span>
              </div>
              <div className="demo-toolbar-actions">
                <button className="demo-settings-btn">Project Settings</button>
              </div>
            </div>
            <div className="demo-header">
              <div className="demo-controls">
                <div className="demo-locale-select">
                  <span className="demo-label">Base</span>
                  <span className="demo-value">en <span className="demo-flag">🇺🇸</span></span>
                </div>
                <span className="demo-arrow">→</span>
                <div className="demo-locale-select">
                  <span className="demo-label">Target</span>
                  <span className="demo-value">ja <span className="demo-flag">🇯🇵</span></span>
                </div>
              </div>
              <div className="demo-progress-section">
                <div className="demo-progress">
                  <div className="demo-progress-bar" style={{ width: '68%' }} />
                </div>
                <span className="demo-progress-text">29 / 42 translated</span>
              </div>
            </div>
            <div className="demo-table">
              <div className="demo-table-header">
                <div>Key</div>
                <div>English (Base)</div>
                <div>Japanese (Target)</div>
                <div>Status</div>
              </div>
              <div className="demo-row translated">
                <div className="demo-key">common.welcome</div>
                <div className="demo-cell">Welcome back!</div>
                <div className="demo-cell translated">おかえりなさい！</div>
                <div><span className="demo-badge translated">translated</span></div>
              </div>
              <div className="demo-row translated">
                <div className="demo-key">common.save</div>
                <div className="demo-cell">Save changes</div>
                <div className="demo-cell translated">変更を保存</div>
                <div><span className="demo-badge translated">translated</span></div>
              </div>
              <div className="demo-row missing">
                <div className="demo-key">errors.network</div>
                <div className="demo-cell">Network error occurred</div>
                <div className="demo-cell empty">
                  <span className="demo-empty-placeholder">Click to add translation...</span>
                </div>
                <div><span className="demo-badge missing">missing</span></div>
              </div>
              <div className="demo-row flagged">
                <div className="demo-key">auth.logout</div>
                <div className="demo-cell">Sign out</div>
                <div className="demo-cell flagged">サインアウト <span className="demo-flag-icon">🚩</span></div>
                <div><span className="demo-badge flagged">needs review</span></div>
              </div>
              <div className="demo-row missing">
                <div className="demo-key">settings.theme</div>
                <div className="demo-cell">Dark mode</div>
                <div className="demo-cell empty">
                  <span className="demo-empty-placeholder">Click to add translation...</span>
                </div>
                <div><span className="demo-badge missing">missing</span></div>
              </div>
            </div>
            <div className="demo-footer">
              <div className="demo-pills">
                <span className="demo-pill active">All (42)</span>
                <span className="demo-pill translated">Translated (29)</span>
                <span className="demo-pill missing">Missing (13)</span>
                <span className="demo-pill flagged">Flagged (1)</span>
              </div>
              <div className="demo-footer-actions">
                <button className="demo-export secondary">Export All</button>
                <button className="demo-export primary">Export Missing</button>
              </div>
            </div>
          </div>
        </section>

        <section className="features" id="features">
          <h2 className="section-title">Everything you need</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📁</div>
              <h3>Project Management</h3>
              <p>Save multiple projects and switch between them instantly. Your recent projects are always one click away.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3>Side-by-Side Compare</h3>
              <p>See base and target translations together with country flags. Missing, extra, and matching keys at a glance.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">✏️</div>
              <h3>Inline Editing</h3>
              <p>Edit translations directly in the browser. Changes auto-save locally until you export.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🚩</div>
              <h3>Flag & Review</h3>
              <p>Mark translations for review, flag issues, and export flagged items for your team.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Diff Preview</h3>
              <p>See exactly what changed before exporting. Visual diff view shows additions, removals, and modifications.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💾</div>
              <h3>Flexible Export</h3>
              <p>Export as JSON or unified diff format. Get missing keys, flagged items, or complete locale files.</p>
            </div>
          </div>
        </section>

        <section className="how-it-works" id="how-it-works">
          <h2 className="section-title">How it works</h2>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Load your project</h3>
                <p>Select a project folder to auto-discover locale files, or upload a single JSON file. Your projects are saved for quick access later.</p>
              </div>
            </div>
            <div className="step-connector" />
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>Compare locales</h3>
                <p>Pick your base and target languages with country flags. See all keys side-by-side with missing translations highlighted.</p>
              </div>
            </div>
            <div className="step-connector" />
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Edit & Export</h3>
                <p>Edit translations inline, flag items for review, preview your changes, and export as JSON or unified diff format.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="faq-section" id="faq">
          <h2 className="section-title">Frequently Asked Questions</h2>
          <div className="faq-grid">
            <div className="faq-item">
              <h3>Is my data safe?</h3>
              <p>Yes! TransLater runs 100% in your browser. Your files are never uploaded to any server. Projects are stored in local storage on your machine.</p>
            </div>
            <div className="faq-item">
              <h3>Which browsers are supported?</h3>
              <p>TransLater works best in Chrome, Edge, and Opera. Firefox and Safari users can still upload JSON files directly.</p>
            </div>
            <div className="faq-item">
              <h3>What file formats are supported?</h3>
              <p>We support JSON locale files in both flat (key.subkey) and nested formats. Works with react-i18next, next-intl, vue-i18n, and more.</p>
            </div>
            <div className="faq-item">
              <h3>Can I work on multiple projects?</h3>
              <p>Yes! Your projects are saved automatically. Switch between them from the home screen or start new ones anytime.</p>
            </div>
            <div className="faq-item">
              <h3>How do I share translations with my team?</h3>
              <p>Export missing keys as JSON or generate a unified diff file. Preview changes before downloading to see exactly what's new.</p>
            </div>
            <div className="faq-item">
              <h3>Is TransLater open source?</h3>
              <p>Yes! TransLater is open source. If you find it useful, consider buying us a coffee!</p>
            </div>
          </div>
        </section>

        <section className="cta-section">
          <h2>Ready to track those translations?</h2>
          <p>No sign-up required. Your data never leaves your browser.</p>
          <button className="cta-primary large" onClick={onGetStarted}>
            Launch TransLater
            <span className="cta-arrow">→</span>
          </button>
        </section>
      </main>

      <footer className="landing-footer">
        <p>
          Built for developers who are tired of asking "Is the translation done yet?"
        </p>
        <p className="footer-credit">
          Made with love from <a href="https://www.sukerokulabs.com/" target="_blank" rel="noopener noreferrer">SukerokuLabs</a> Japan
        </p>
        <a href="https://buymeacoffee.com/sukerokulabs" target="_blank" rel="noopener noreferrer" className="footer-coffee">
          <span className="coffee-icon">☕</span> Buy me a coffee
        </a>
      </footer>
    </div>
  )
}
