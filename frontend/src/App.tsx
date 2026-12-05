import { useAppSession } from "./hooks/useAppSession";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleHelp,
  Download,
  Github,
  Image as ImageIcon,
  LockKeyhole,
  Menu,
  Moon,
  Printer,
  ScanFace,
  Sparkles,
  Sun,
  WandSparkles,
  X,
} from "lucide-react";
import PhotoUploader from "./components/PhotoUploader";
import PhotoEditor from "./components/PhotoEditor";

const steps = [
  {
    number: "01",
    title: "Upload Your Photo",
    description:
      "Start with a clear selfie or everyday portrait. You don’t need a studio or a camera setup.",
    icon: ImageIcon,
  },
  {
    number: "02",
    title: "Generate a Formal Look",
    description:
      "Choose a suit style. Python enhances the photo before Cloudflare AI generates the portrait.",
    icon: WandSparkles,
  },
  {
    number: "03",
    title: "Crop and Download",
    description:
      "Review your portrait, adjust crop and zoom, then export a single image or printable photo sheet.",
    icon: Download,
  },
];
const faqs = [
  {
    question: "Can I use any photo?",
    answer:
      "A clear photo with one visible, front-facing person works best. Very blurry, low-light or partially hidden faces can reduce the quality of the result.",
  },
  {
    question: "Will AI change my face?",
    answer:
      "Generative AI can sometimes alter facial details. Always compare the result to your original photo before using it. For official identification, use a photo that follows the specific agency’s requirements.",
  },
  {
    question: "Are my photos private?",
    answer:
      "Manual cropping and adjustments run in your browser. AI generation may send your photo to the Python backend for enhancement and to Cloudflare for portrait generation. Avoid uploading sensitive photos to this demo.",
  },
  {
    question: "Do I need to create an account?",
    answer:
      "No account is required in this version. Your ongoing editing session is stored locally in your browser.",
  },
];

function App() {
  const {
    photo,
    restoring,
    error,
    setError,
    dark,
    setDark,
    help,
    setHelp,
    menuOpen,
    setMenuOpen,
    expandedFaq,
    setExpandedFaq,
    navigate,
    goToSection,
    onUpload,
    scrollToUpload,
    studioActive,
  } = useAppSession();
  return (
    <div
      className={`site-shell site-redesign ${studioActive ? (photo ? "editing-mode" : "") : "homepage-mode"}`}
    >
      <header className="site-header">
        <div className="header-inner">
          <a
            href="/"
            className="brand"
            onClick={(event) => {
              event.preventDefault();
              navigate("homepage");
            }}
            aria-label="IDFrame home"
          >
            <span className="brand-icon brand-logo">
              <img
                src="/idframe-literal-logo.png"
                alt=""
                width="56"
                height="56"
              />
            </span>
            <span>
              ID<span className="brand-light">Frame</span>{" "}
              <span className="brand-light">Studio</span>
            </span>
            <span className="brand-beta">DEMO</span>
          </a>
          <nav
            className={`main-nav ${menuOpen ? "nav-open" : ""}`}
            id="main-navigation"
            aria-label="Main navigation"
          >
            <a
              href="/"
              onClick={(event) => {
                event.preventDefault();
                navigate("homepage");
              }}
            >
              Home
            </a>
            <a
              href="/#features"
              onClick={(event) => {
                event.preventDefault();
                goToSection("features");
              }}
            >
              Features
            </a>
            <a
              href="/#how-it-works"
              onClick={(event) => {
                event.preventDefault();
                goToSection("how-it-works");
              }}
            >
              How it Works
            </a>
            <a
              href="/#faq"
              onClick={(event) => {
                event.preventDefault();
                goToSection("faq");
              }}
            >
              FAQ
            </a>
            <button
              className="mobile-nav-help"
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setHelp(true);
              }}
            >
              <CircleHelp size={16} /> About IDFrame Studio
            </button>
          </nav>
          <div className="header-actions">
            <span className="header-caption">
              <span className="live-dot" /> AI Portrait Studio
            </span>
            <button
              className="header-icon"
              onClick={() => setDark((v) => !v)}
              aria-label="Toggle theme"
              title="Toggle theme"
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button
              className="header-icon help-icon"
              onClick={() => setHelp(true)}
              aria-label="About IDFrame"
            >
              <CircleHelp size={19} />
            </button>
            <button
              className="header-icon mobile-nav-toggle"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
              aria-controls="main-navigation"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>
      <main id="top" className="main-content">
        {error && (
          <div className="alert" role="alert">
            <span>{error}</span>
            <button aria-label="Dismiss error" onClick={() => setError("")}>
              <X size={18} />
            </button>
          </div>
        )}
        {restoring ? (
          <div className="restore-state" role="status">
            Restoring your photo studio…
          </div>
        ) : studioActive ? (
          photo ? (
            <PhotoEditor
              key={photo.url}
              imageUrl={photo.url}
              fileName={photo.name}
              onNewPhoto={onUpload}
              onError={setError}
            />
          ) : (
            <section className="studio-section studio-direct-upload">
              <div className="section-intro">
                <div className="section-label">IDFRAME / STUDIO</div>
                <h2>Professional Photo Studio</h2>
                <p>
                  Upload a photo to start generating and exporting your
                  professional portrait.
                </p>
                <button
                  className="outline-button"
                  onClick={() => navigate("homepage")}
                >
                  Back to Homepage
                </button>
              </div>
              <PhotoUploader onUpload={onUpload} onError={setError} />
            </section>
          )
        ) : (
          <>
            <section className="landing-hero" aria-labelledby="hero-title">
              <div className="hero-copy">
                <div className="hero-kicker">
                  <span className="kicker-mark">
                    <Sparkles size={14} />
                  </span>{" "}
                  YOUR PERSONAL AI PHOTO STUDIO <span className="kicker-rule" />
                </div>
                <h1 id="hero-title">
                  Your best first
                  <br />
                  impression <em>starts here.</em>
                </h1>
                <p className="hero-description">
                  Turn an everyday photo into a professional portrait. Choose a
                  formal outfit, generate with AI, then crop and download in one
                  simple workspace.
                </p>
                <div className="hero-actions">
                  <button className="hero-primary" onClick={scrollToUpload}>
                    Create Your Portrait <ArrowRight size={19} />
                  </button>
                  <a className="hero-link" href="#how-it-works">
                    See How it Works <ArrowUpRight size={17} />
                  </a>
                </div>
                <div className="hero-micro">
                  <span>
                    <Check size={15} /> No Account Required
                  </span>
                  <span>
                    <Check size={15} /> Edit Before Downloading
                  </span>
                </div>
                <aside
                  className="portfolio-notice"
                  aria-label="Portfolio project information"
                >
                  <strong>Portfolio Project</strong>
                  <p>
                    IDFrame Studio is a portfolio project created to demonstrate
                    AI-powered photo editing. It is not a commercial photo
                    studio.
                  </p>
                </aside>
              </div>
              <div
                className="hero-visual hero-comparison"
                aria-label="Example before-and-after professional portraits for male and female suit styles"
              >
                <div className="comparison-heading">
                  <span className="comparison-kicker">
                    IDFRAME / TRANSFORMATIONS
                  </span>
                </div>
                <div className="comparison-rows">
                  <div
                    className="comparison-pair"
                    aria-label="Men's suit before and after example"
                  >
                    <div className="comparison-image">
                      <img
                        src="/example-male-before.webp"
                        alt="Example before: person wearing a casual T-shirt"
                        loading="eager"
                      />
                      <span className="comparison-tag">BEFORE</span>
                    </div>
                    <span className="comparison-arrow" aria-hidden="true">
                      <ArrowRight size={20} />
                    </span>
                    <div className="comparison-image after">
                      <img
                        src="/example-male-after.webp"
                        alt="Example after: the same person wearing a black suit and necktie"
                        loading="eager"
                      />
                      <span className="comparison-tag">AFTER</span>
                    </div>
                  </div>
                  <div
                    className="comparison-pair"
                    aria-label="Women's blazer before and after example"
                  >
                    <div className="comparison-image">
                      <img
                        src="/example-female-before.webp"
                        alt="Example before: person wearing a casual cream top"
                        loading="lazy"
                      />
                      <span className="comparison-tag">BEFORE</span>
                    </div>
                    <span className="comparison-arrow" aria-hidden="true">
                      <ArrowRight size={20} />
                    </span>
                    <div className="comparison-image after">
                      <img
                        src="/example-female-after.webp"
                        alt="Example after: the same person wearing a black blazer and white blouse"
                        loading="lazy"
                      />
                      <span className="comparison-tag">AFTER</span>
                    </div>
                  </div>
                </div>
                <p className="comparison-disclaimer">
                  Illustrative Photos Only
                </p>
              </div>
            </section>
            <div className="trust-strip">
              <span>MADE FOR YOUR NEXT OPPORTUNITY</span>
              <div>
                <span>Resumes</span>
                <i /> <span>LinkedIn</span>
                <i /> <span>Portfolios</span>
                <i /> <span>Professional Profiles</span>
              </div>
            </div>
            <section id="start" className="studio-section">
              <div className="section-intro">
                <div className="section-label">
                  <span className="section-index">01 /</span> GET STARTED
                </div>
                <h2>
                  A polished photo, <span>in a few clicks.</span>
                </h2>
                <p>
                  No special equipment needed. Choose a photo you like and make
                  it ready for your next opportunity.
                </p>
              </div>
              <PhotoUploader onUpload={onUpload} onError={setError} />
            </section>
            <section
              id="features"
              className="studio-features"
              aria-labelledby="features-title"
            >
              <div className="studio-features-head">
                <div>
                  <div className="section-label">
                    <span className="section-index">02 /</span> STUDIO FEATURES
                  </div>
                  <h2 id="features-title">
                    Professional portraits.
                    <br />
                    <span>Made practical.</span>
                  </h2>
                </div>
                <p>
                  From formal attire to print-ready photos, everything you need
                  is in one simple workspace.
                </p>
              </div>
              <div className="studio-features-grid">
                <article className="studio-feature-card">
                  <div className="studio-feature-top">
                    <span className="studio-feature-icon">
                      <Sparkles size={20} />
                    </span>
                    <span>01 / ATTIRE</span>
                  </div>
                  <h3>Two Professional Outfits</h3>
                  <p>
                    Choose a classic suit and tie or a tailored blazer with a
                    white collared blouse.
                  </p>
                  <div className="studio-feature-demo studio-outfits">
                    <figure>
                      <img
                        src="/example-male-after.webp"
                        alt="Illustrative suit and tie portrait"
                        loading="lazy"
                      />
                      <figcaption>Suit &amp; Tie</figcaption>
                    </figure>
                    <figure>
                      <img
                        src="/example-female-after.webp"
                        alt="Illustrative blazer portrait"
                        loading="lazy"
                      />
                      <figcaption>Blazer</figcaption>
                    </figure>
                  </div>
                </article>
                <article className="studio-feature-card">
                  <div className="studio-feature-top">
                    <span className="studio-feature-icon">
                      <ScanFace size={20} />
                    </span>
                    <span>02 / FRAMING</span>
                  </div>
                  <h3>Automatic Face Framing</h3>
                  <p>
                    Face detection prepares your AI reference. Fine-tune your
                    final crop and zoom.
                  </p>
                  <div className="studio-feature-demo studio-framing">
                    <div className="studio-frame-photo">
                      <img
                        src="/example-female-after.webp"
                        alt="Illustrative portrait with crop guide"
                        loading="lazy"
                      />
                      <div className="studio-frame-guide" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                        <i />
                      </div>
                    </div>
                    <span className="studio-demo-label">Crop &amp; Zoom</span>
                  </div>
                </article>
                <article className="studio-feature-card">
                  <div className="studio-feature-top">
                    <span className="studio-feature-icon">
                      <Printer size={20} />
                    </span>
                    <span>03 / EXPORT</span>
                  </div>
                  <h3>Ready-to-Print Package</h3>
                  <p>
                    Download a single photo or a US Letter PDF with four 2×2 and
                    six 1×1 copies.
                  </p>
                  <div className="studio-feature-demo studio-print">
                    <div className="studio-print-paper" aria-hidden="true">
                      <b>IDFRAME STUDIO</b>
                      <div className="studio-print-large">
                        {Array.from({ length: 4 }, (_, i) => (
                          <img
                            key={i}
                            src="/example-male-after.webp"
                            alt=""
                            loading="lazy"
                          />
                        ))}
                      </div>
                      <div className="studio-print-small">
                        {Array.from({ length: 6 }, (_, i) => (
                          <img
                            key={i}
                            src="/example-male-after.webp"
                            alt=""
                            loading="lazy"
                          />
                        ))}
                      </div>
                    </div>
                    <div className="studio-print-info">
                      <strong>10 Photos</strong>
                      <span>4 × 2″ by 2″</span>
                      <span>6 × 1″ by 1″</span>
                      <span>8.5 × 11″ PDF</span>
                    </div>
                  </div>
                </article>
              </div>
              <div className="studio-features-foot">
                <span>Illustrative previews · Edit Before Downloading</span>
                <a
                  href="#start"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToUpload();
                  }}
                >
                  Create Your Portrait <ArrowUpRight size={16} />
                </a>
              </div>
            </section>
            <section
              id="how-it-works"
              className="studio-process"
              aria-labelledby="process-title"
            >
              <div className="studio-process-head">
                <div>
                  <div className="section-label">
                    <span className="section-index">03 /</span> HOW IT WORKS
                  </div>
                  <h2 id="process-title">
                    From casual to <span>confident.</span>
                  </h2>
                </div>
                <p>
                  Three simple steps from your camera roll to a
                  professional-looking portrait.
                </p>
              </div>
              <ol className="studio-process-grid">
                {steps.map((step, index) => (
                  <li className="studio-process-card" key={step.number}>
                    <div className="studio-process-top">
                      <span className="studio-process-icon">
                        <step.icon size={26} strokeWidth={1.7} />
                      </span>
                      <span className="studio-process-num">
                        STEP {step.number}
                      </span>
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                    <div className="studio-process-tag">
                      <Check size={14} />
                      {
                        [
                          "Clear, front-facing photo",
                          "Choose your formal attire",
                          "PNG, JPG or printable PDF",
                        ][index]
                      }
                    </div>
                    {index < steps.length - 1 && (
                      <span className="studio-process-arrow" aria-hidden="true">
                        <ArrowRight size={16} />
                      </span>
                    )}
                  </li>
                ))}
              </ol>
              <div className="studio-process-foot">
                <span>
                  <Check size={16} /> No account required. Edit before
                  downloading.
                </span>
                <button
                  type="button"
                  className="hero-primary"
                  onClick={scrollToUpload}
                >
                  Create Your Portrait <ArrowRight size={17} />
                </button>
              </div>
            </section>
            <section id="faq" className="studio-faq">
              <div className="studio-faq-head">
                <div className="section-label">
                  <span className="section-index">04 /</span> GOOD TO KNOW
                </div>
                <h2>
                  Questions, <span>answered.</span>
                </h2>
                <p>
                  Everything you need to know before creating your portrait.
                </p>
              </div>
              <div className="studio-faq-list">
                {faqs.map((faq, index) => (
                  <div
                    className={`studio-faq-item ${expandedFaq === index ? "is-open" : ""}`}
                    key={faq.question}
                  >
                    <button
                      type="button"
                      id={`faq-question-${index}`}
                      aria-expanded={expandedFaq === index}
                      aria-controls={`faq-answer-${index}`}
                      onClick={() =>
                        setExpandedFaq((v) => (v === index ? null : index))
                      }
                    >
                      <span className="studio-faq-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="studio-faq-question">
                        {faq.question}
                      </span>
                      <span className="studio-faq-toggle" aria-hidden="true">
                        {expandedFaq === index ? "−" : "+"}
                      </span>
                    </button>
                    <div
                      id={`faq-answer-${index}`}
                      hidden={expandedFaq !== index}
                      aria-labelledby={`faq-question-${index}`}
                    >
                      <p>{faq.answer}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="studio-faq-note">
                <CircleHelp size={17} />
                <span>
                  IDFrame Studio is a portfolio demo. AI-generated portraits are
                  not guaranteed to meet official ID requirements.
                </span>
              </div>
            </section>
            <section className="bottom-cta">
              <div>
                <div className="section-label">READY WHEN YOU ARE</div>
                <h2>
                  A professional look
                  <br />
                  starts with one photo.
                </h2>
                <p>Bring your everyday photo. We'll help with the rest.</p>
              </div>
              <button className="hero-primary" onClick={scrollToUpload}>
                Create Your Portrait <ArrowRight size={19} />
              </button>
            </section>
          </>
        )}
      </main>
      {!studioActive && (
        <footer className="site-footer footer-refresh">
          <div className="footer-main-row">
            <div className="footer-identity">
              <a
                className="footer-brand"
                href="/"
                onClick={(event) => {
                  event.preventDefault();
                  navigate("homepage");
                }}
              >
                <span className="footer-mark">
                  <img
                    src="/idframe-literal-logo.png"
                    width="44"
                    height="44"
                    alt=""
                  />
                </span>
                <strong>IDFrame Studio</strong>
                <span className="footer-demo">DEMO</span>
              </a>
              <p>Professional portraits, made simpler.</p>
            </div>
            <div className="footer-navigation">
              <span className="footer-label">Explore</span>
              <nav className="footer-links" aria-label="Footer navigation">
                <a
                  href="/"
                  onClick={(event) => {
                    event.preventDefault();
                    navigate("homepage");
                  }}
                >
                  Home
                </a>
                <a
                  href="/#features"
                  onClick={(event) => {
                    event.preventDefault();
                    goToSection("features");
                  }}
                >
                  Features
                </a>
                <a
                  href="/#how-it-works"
                  onClick={(event) => {
                    event.preventDefault();
                    goToSection("how-it-works");
                  }}
                >
                  How it Works
                </a>
                <a
                  href="/#faq"
                  onClick={(event) => {
                    event.preventDefault();
                    goToSection("faq");
                  }}
                >
                  FAQ
                </a>
                <a
                  href="https://github.com/DanielDave2004/idframe-studio"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="IDFrame Studio GitHub repository"
                >
                  <Github size={17} />
                </a>
              </nav>
            </div>
            <div className="footer-project">
              <span className="footer-label">About the Project</span>
              <p>
                A portfolio project demonstrating AI-powered portrait editing.
              </p>
              <button
                type="button"
                className="footer-about"
                onClick={() => setHelp(true)}
              >
                About IDFrame Studio <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} IDFrame Studio · For Demonstration
              Purposes Only.
            </span>
            <span>
              AI may change facial details. Not intended for official ID
              compliance.
            </span>
          </div>
        </footer>
      )}
      {help && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setHelp(false);
          }}
        >
          <div
            className="help-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-title"
          >
            <button
              className="close-modal"
              onClick={() => setHelp(false)}
              aria-label="Close"
            >
              <X size={20} />
            </button>
            <span className="modal-mark">
              <img
                src="/idframe-literal-logo.png"
                width="56"
                height="56"
                alt=""
              />
            </span>
            <h2 id="help-title">Welcome to IDFrame Studio</h2>
            <p>
              IDFrame Studio helps turn ordinary portraits into
              professional-looking photos. Upload a photo, choose an AI style,
              review the result, then refine your crop and download.
            </p>
            <div className="modal-note">
              <LockKeyhole size={18} />
              <span>
                Local editing stays in your browser. Cloud generation sends your
                photo to the Cloudflare Worker you configure.
              </span>
            </div>
            <p className="modal-caution">
              Generative AI can change facial details. The results are for
              resumes and profile photos, not guaranteed to satisfy official ID
              or passport rules.
            </p>
            <button className="primary-button" onClick={() => setHelp(false)}>
              Understood <ArrowRight size={17} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
export default App;
