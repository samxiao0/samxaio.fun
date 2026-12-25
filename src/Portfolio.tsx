import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation, useSearchParams } from "react-router-dom";
import { ArrowUpRight, ArrowDownRight, Command, CodeXml } from "lucide-react";
import { usePortfolioData } from "./hooks/usePortfolioData";
import { useTreasureHunt } from "./components/TreasureHuntContext";
import { openCommandPalette } from "./components/CommandPalette";
import type { ProjectItem } from "./data/projects";
import type { ResumeData } from "./data/portfolioDefaults";
import "@fontsource/archivo-black/latin-400.css";
import "./poster.css";

function Artwork() {
  return (
    <svg viewBox="0 0 500 440" aria-hidden="true" className="art">
      <g stroke="black" strokeWidth="8" strokeLinejoin="round">
        <path
          fill="#ff528e"
          d="M127 37l42 62 70-81 15 86 112-49-33 94 133-8-78 79 104 54-119 22 36 113-109-59-40 81-54-89-126 62 39-109L9 254l98-59L25 95l116 32Z"
        />
        <g transform="rotate(-10 245 225)">
          <rect x="105" y="106" width="298" height="231" rx="30" fill="black" />
          <rect x="85" y="87" width="298" height="230" rx="30" fill="#fffbed" />
          <rect x="108" y="109" width="252" height="158" rx="26" />
          <path
            d="M145 164l35 20-35 20m176-40-35 20 35 20"
            fill="none"
            stroke="#afff47"
            strokeWidth="15"
          />
          <path d="M207 208Q236 253 264 208Z" fill="#ff528e" stroke="#ff528e" />
          <circle cx="330" cy="292" r="8" fill="#afff47" strokeWidth="5" />
          <path d="M113 292h62M185 292h19" />
          <path fill="#486aff" d="M101 335h269l49 57v15H52v-15Z" />
          <path
            d="M53 390h364M105 372h259M123 353h225M151 343l-18 36m59-36-10 36m54-36v36m46-36 11 36m30-36 19 36"
            strokeWidth="6"
          />
        </g>
        <path
          fill="#afff47"
          d="M373 238l104 49-44 8 29 48-26 15-29-49-23 37Z"
        />
        <path
          fill="#fffbed"
          d="M72 20Q72 77 15 77Q72 77 72 134Q72 77 129 77Q72 77 72 20Z"
        />
      </g>
    </svg>
  );
}

function Tags({ items }: { items: string[] }) {
  return (
    <ul className="tags">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}
function Education({ resume }: { resume: ResumeData }) {
  return (
    <>
      <h2>Education</h2>
      {resume.education.map((e) => (
        <article key={e.degree}>
          <h3>{e.degree}</h3>
          {e.institution}
          <p>{e.period}</p>
          {e.highlights}
        </article>
      ))}
    </>
  );
}
function Detail({
  item,
  close,
  resume,
}: {
  item: ProjectItem;
  close: () => void;
  resume: ResumeData;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const match = resume.keyProjects.find((k) =>
    k.title
      .toLowerCase()
      .startsWith(item.title.split(/ [–-] /)[0].toLowerCase()),
  );
  return (
    <dialog ref={ref} aria-labelledby="detail" onCancel={close}>
      <button className="btn" onClick={close}>
        Close ×
      </button>
      <h2 id="detail">{item.title}</h2>
      <strong>
        {item.category} {item.status && " / " + item.status}
      </strong>
      <p>{item.description}</p>
      {item.image && <img src={item.image} alt={item.title + " preview"} />}
      {match && (
        <ul className="points">
          {match.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      )}
      <Tags items={item.tags} />
      <div className="actions">
        {item.liveUrl && (
          <a className="btn" href={item.liveUrl}>
            Live site ↗
          </a>
        )}
        {item.githubUrl && (
          <a className="btn" href={item.githubUrl}>
            GitHub ↗
          </a>
        )}
      </div>
    </dialog>
  );
}
function Work({ home }: { home: boolean }) {
  const {
    content: { projects, resume },
  } = usePortfolioData();
  const [params, set] = useSearchParams();
  const [filter, choose] = useState("All"),
    [q, search] = useState("");
  const selected = projects.find((i) => i.id === params.get("project"));
  const list = projects.filter((i) =>
    home
      ? i.featured
      : (filter === "All" || i.category === filter) &&
        [i.title, i.description, ...i.tags]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
  );
  return (
    <>
      {home ? (
        <div className="row">
          <h2>Selected work</h2>
          <Link to="/projects">All projects ↗</Link>
        </div>
      ) : (
        <div className="actions">
          <input
            aria-label="Search projects"
            placeholder="Search projects"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          {["All", ...new Set(projects.map((i) => i.category))].map((f) => (
            <button
              className="btn"
              key={f}
              aria-pressed={filter === f}
              onClick={() => choose(f)}
            >
              {f}
            </button>
          ))}
        </div>
      )}
      <div className="cards">
        {list.map((i) => (
          <article key={i.id}>
            <div className="row">
              <strong>{i.category}</strong>
              {i.status}
            </div>
            <h3>{i.title}</h3>
            <p>{i.description}</p>
            <Tags items={i.tags} />
            <button
              className="btn"
              aria-label={"View " + i.title}
              onClick={() => set({ project: i.id })}
            >
              View project <ArrowUpRight />
            </button>
          </article>
        ))}
      </div>
      {!list.length && <p role="status">No matching projects.</p>}
      {selected && (
        <Detail
          key={selected.id}
          item={selected}
          resume={resume}
          close={() => set({}, { replace: true })}
        />
      )}
    </>
  );
}
function CV({ r }: { r: ResumeData }) {
  return (
    <>
      <div className="actions">
        <a className="btn" download href={r.pdfUrl}>
          Download PDF ↓
        </a>
        <button className="btn" onClick={() => window.print()}>
          Print
        </button>
      </div>
      <h2>{r.fullName}</h2>
      {r.location} · <a href={"mailto:" + r.email}>{r.email}</a> ·{" "}
      <a href={"tel:" + r.phone}>{r.phone}</a>
      <div className="actions">
        <a href={r.githubUrl}>{r.githubDisplay}</a>
        <a href={r.linkedinUrl}>{r.linkedinDisplay}</a>
        <a href={r.websiteUrl}>{r.websiteDisplay}</a>
      </div>
      <p>{r.summary}</p>
      <h2>Core skills</h2>
      <Tags items={r.coreSkills} />
      <Education resume={r} />
      <h2>Technical highlights</h2>
      <ul className="points">
        {r.technicalHighlights.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <h2>Key projects</h2>
      {r.keyProjects.map((k) => (
        <article key={k.title}>
          <h3>{k.title}</h3>
          {k.stack}
          <ul className="points">
            {k.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </article>
      ))}
      <h2>Certifications</h2>
      {r.certifications.map((c) => (
        <p key={c.title}>
          <b>{c.title}</b> · {c.issuer}
        </p>
      ))}
      <h2>Languages</h2>
      {r.languages.map((l) => (
        <p key={l.name}>
          {l.name} · {l.level}
        </p>
      ))}
    </>
  );
}
const routes = ["Home", "About", "Projects", "Resume", "Contact"];
export default function Portfolio() {
  const { pathname } = useLocation();
  const page = routes.find(
    (t) => t.toLowerCase() === (pathname.split("/")[1] || "home").toLowerCase(),
  );
  const {
    content: { profile: p, resume: r },
  } = usePortfolioData();
  const { registerNavTap, registerFooterTap } = useTreasureHunt();
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname]);
  return (
    <div className="poster">
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header>
        <div className="wrap bar">
          <Link className="brand" to="/" onClick={registerNavTap}>
            <CodeXml strokeWidth={3} /> Samxiao
          </Link>
          <nav>
            {routes.map((t) => (
              <NavLink key={t} to={t === "Home" ? "/" : "/" + t.toLowerCase()}>
                {t}
              </NavLink>
            ))}
          </nav>
          <button aria-label="Command palette" onClick={openCommandPalette}>
            <Command />
          </button>
        </div>
      </header>
      <main tabIndex={-1} ref={main} id="main">
        {page === "Home" ? (
          <>
            <div className="wrap hero">
              <div>
                <div className="label">{p.fullName}</div>
                <h1>
                  AI &amp; Full
                  <br />
                  Stack
                  <br />
                  Developer<span>.</span>
                </h1>
                <p>
                  {p.heroBadge} · {p.collegeShort}
                </p>
                <div className="actions">
                  <Link className="btn" to="/projects">
                    See projects <ArrowDownRight />
                  </Link>
                  <Link to="/resume">Resume ↗</Link>
                </div>
              </div>
              <Artwork />
            </div>
            <div className="strip">
              {p.tickerItems.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            <section className="wrap">
              <Work home />
            </section>
          </>
        ) : (
          <section className="wrap">
            <h1>
              {page || "404"}
              <span>.</span>
            </h1>
            {page === "About" && (
              <>
                <div className="intro">
                  <div>
                    <h2>{p.aboutHeadline}</h2>
                    <p>{p.aboutIntro}</p>
                    <h3>{p.aboutCraftTitle}</h3>
                    <p>{p.aboutCraftBody}</p>
                    <h3>{p.aboutSystemsTitle}</h3>
                    <p>{p.aboutSystemsBody}</p>
                  </div>
                  <Artwork />
                </div>
                <Tags
                  items={p.quickFacts.map((f) => f.label + " · " + f.value)}
                />
                <h2>Skills</h2>
                <div className="cards">
                  {p.focusAreas.map((f) => (
                    <article key={f.title}>
                      <h3>{f.title}</h3>
                      <p>{f.description}</p>
                      <Tags items={f.stack} />
                    </article>
                  ))}
                </div>
                <Education resume={r} />
              </>
            )}
            {page === "Projects" && <Work home={false} />}
            {page === "Resume" && <CV r={r} />}
            {page === "Contact" && (
              <div className="intro">
                <div>
                  <h2>{p.ctaHeadline}</h2>
                  <p>{p.ctaDescription}</p>
                  <a className="btn" href={"mailto:" + p.email}>
                    {p.email} ↗
                  </a>
                  <div className="actions">
                    <a href={p.githubUrl}>GitHub ↗</a>
                    <a href={p.linkedinUrl}>LinkedIn ↗</a>
                    <a href={p.websiteUrl}>Website ↗</a>
                  </div>
                </div>
                <Artwork />
              </div>
            )}
            {!page && <Link to="/">Back home</Link>}
          </section>
        )}
      </main>
      <footer>
        <div className="wrap row">
          <button onClick={registerFooterTap}>
            © {new Date().getFullYear()} {p.fullName}
          </button>
          <Link to="/contact">Contact ↗</Link>
          <a href="#main">Top ↑</a>
        </div>
      </footer>
    </div>
  );
}
