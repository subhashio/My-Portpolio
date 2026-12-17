import { useSite } from "./site-context";

export function Header() {
  const site = useSite();
  const themed = site.dark || site.lensOpen;

  return (
    <header>
      <a
        className="logo"
        href="#hero"
        aria-label="Subhash Adhikari, home"
        onClick={(event) => {
          event.preventDefault();
          site.goTo("hero");
        }}
      >
        <span>S</span>
        <span className="r">UBHASH</span>
        <span className="sp" />
        <span>A</span>
        <span className="r">DHIKARI</span>
        <i>.</i>
      </a>
      <nav className="top" aria-label="Site controls">
        <button
          type="button"
          className={themed ? "on" : undefined}
          aria-pressed={themed}
          aria-label="Theme"
          onClick={site.toggleTheme}
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="6.5" />
            <path d="M8 1.5a6.5 6.5 0 0 1 0 13z" fill="currentColor" />
          </svg>
          <span className="tl-txt">Theme</span>
        </button>
        <button
          type="button"
          className={site.sound.on ? "on" : undefined}
          aria-pressed={site.sound.on}
          onClick={site.sound.toggle}
        >
          {site.sound.failed ? "No audio" : "Sound"}
        </button>
        <button
          type="button"
          data-social
          className={site.socialOpen ? "dim" : undefined}
          aria-expanded={site.socialOpen}
          onClick={() => site.setSocialOpen(!site.socialOpen)}
        >
          Social
        </button>
        <button
          type="button"
          className={site.menuOpen ? "dim" : undefined}
          aria-expanded={site.menuOpen}
          onClick={() => {
            site.setSocialOpen(false);
            site.setMenuOpen(!site.menuOpen);
          }}
        >
          {site.menuOpen ? "Close" : "Menu"}
        </button>
      </nav>
    </header>
  );
}
