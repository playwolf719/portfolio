import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, Copy, List, X } from "@phosphor-icons/react";
import { AnimatedNumber } from "./components/AnimatedNumber.jsx";
import { ContinueCountdown, GameLayer, StageTag } from "./components/GameLayer.jsx";
import { emitGame, sfx } from "./components/game.js";
import { LanguageSwitcher } from "./components/LanguageSwitcher.jsx";
import { SideProjectGallery } from "./components/SideProjectGallery.jsx";
import { SoundToggle } from "./components/SoundToggle.jsx";
import { useSignalMotion } from "./components/useSignalMotion.js";
import { capabilityIcons, companyLinks, profileLinks } from "./data.js";

function Mark() { return <span className="mark" aria-hidden="true">B<b>/</b>D</span>; }

function Heading({ children, as: Tag = "h2", className = "h2", id, perChar = false }) {
  let index = 0;
  const parts = String(children).split(/(\s+)/).flatMap((part) => {
    if (/^\s+$/.test(part)) return [part];
    const chunks = perChar ? Array.from(part) : part.match(/[㐀-鿿　-〿＀-￯]|[^㐀-鿿　-〿＀-￯]+/g) || [];
    const letters = chunks.map((chunk) => <span className="w" key={index}><span style={{ "--i": index++ }}>{chunk}</span></span>);
    return perChar ? [<span className="word" key={`word-${index}`}>{letters}</span>] : letters;
  });
  return <Tag className={`${className} split`} id={id}><span className="sr-only">{children}</span><span aria-hidden="true">{parts}</span></Tag>;
}

function LinkButton({ href, children, primary = false }) {
  const external = /^https?:/.test(href);
  return <a className={`btn magnetic${primary ? " primary" : ""}`} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}><span className="inner">{children}<ArrowUpRight className="arr" size={16} aria-hidden="true" /></span></a>;
}

function CopyEmailButton({ onCopy, children }) {
  return <button type="button" className="btn magnetic primary" onClick={onCopy}><span className="inner">{children}<Copy className="arr" size={16} aria-hidden="true" /></span></button>;
}

async function writeClipboard(text) {
  if (navigator.clipboard?.writeText && window.isSecureContext) return navigator.clipboard.writeText(text);
  const area = Object.assign(document.createElement("textarea"), { value: text, readOnly: true });
  area.style.cssText = "position:fixed;opacity:0";
  document.body.append(area); area.select();
  const ok = document.execCommand("copy"); area.remove();
  if (!ok) throw new Error("copy failed");
}

function useCopyEmail() {
  const { t } = useTranslation();
  const [status, setStatus] = useState("");
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copyEmail() {
    try { await writeClipboard(profileLinks.email); setStatus(`${t("game.emailUnlocked")} · ${profileLinks.email}`); sfx("coin"); }
    catch { setStatus(t("contact.copyFailed")); }
    clearTimeout(timer.current); timer.current = setTimeout(() => setStatus(""), 2500);
  }
  return [status, copyEmail];
}

function Header() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  useEffect(() => {
    const close = (event) => { if (event.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    if (open) document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);
  return <header className="top" id="top">
    <a className="brand" href="#home" aria-label={t("header.homeAriaLabel")} onClick={() => setOpen(false)}><Mark /><span className="brand-text">{t("header.brandText")}</span></a>
    <nav className={`nav${open ? " is-open" : ""}`} id="nav" aria-label={t("header.mainNavAriaLabel")}>
      {t("nav.items", { returnObjects: true }).map((item) => <a key={item.id} href={`#${item.id}`} onClick={() => setOpen(false)}>{item.label}</a>)}
    </nav>
    <div className="top-actions"><SoundToggle /><LanguageSwitcher /><button className="menu-toggle" ref={toggle} type="button" aria-expanded={open} aria-controls="nav" aria-label={t(open ? "header.closeNav" : "header.openNav")} onClick={() => setOpen(!open)}>{open ? <X size={22} /> : <List size={22} />}</button></div>
  </header>;
}

function Hero({ onCopyEmail }) {
  const { t } = useTranslation();
  return <section id="home" className="hero" data-shape="face"><div className="wrap">
    <p className="eyebrow"><span className="live" aria-hidden="true">●</span><span className="gtag" aria-hidden="true">PLAYER 1</span><span>{t("hero.eyebrow")}</span></p>
    <Heading as="h1" className="hero-title" id="heroTitle" perChar>{t("hero.titleLine1")}</Heading>
    <p className="hero-sub"><span className="gtag" aria-hidden="true">{t("game.class")}</span>{t("hero.titleLine2")}</p>
    <div className="hero-row"><div className="rv" style={{ "--d": 3 }}><p className="intro"><span>{t("hero.introLine1")}</span><span>{t("hero.introLine2")}</span></p><p className="gtag perks" aria-hidden="true">{t("game.perks")}</p><ul className="tags">{t("hero.tags", { returnObjects: true }).map((tag) => <li className="tag" key={tag}>{tag}</li>)}</ul></div>
      <div className="btns rv" style={{ "--d": 5 }}><CopyEmailButton onCopy={onCopyEmail}>{t("contact.emailButton")}</CopyEmailButton><LinkButton href={profileLinks.github}>GitHub</LinkButton><LinkButton href={profileLinks.bilibili}>{t("hero.bilibiliLabel")}</LinkButton><LinkButton href={profileLinks.youtube}>{t("hero.youtubeLabel")}</LinkButton></div>
    </div>
    <a className="scroll-cue" href="#metrics" aria-label={t("hero.scrollAriaLabel")}><i aria-hidden="true" /><span>{t("hero.scrollCue")}</span></a>
  </div></section>;
}

function Metrics() {
  const { t } = useTranslation();
  const items = t("metrics.items", { returnObjects: true });
  const [unlocked, setUnlocked] = useState(() => new Set());
  const all = unlocked.size === items.length;
  useEffect(() => { if (all) emitGame("achievement", { text: t("game.metricsUnlocked", { count: items.length }) }); }, [all]);
  return <section id="metrics" className="metrics" data-shape="monogram" aria-label={t("metrics.ariaLabel")}><div className="wrap"><ul>{items.map((item, i) => <li className="metric rv" data-unlocked={unlocked.has(i) || undefined} key={item.label} style={{ "--d": i }}><span className="badge" aria-hidden="true">✓ {t("game.unlocked")}</span><p className="val"><AnimatedNumber value={item.value} onDone={() => setUnlocked((prev) => prev.has(i) ? prev : new Set(prev).add(i))} /><small>{item.suffix}</small></p><p className="lab">{item.label}</p><p className="det">{item.detail}</p></li>)}</ul></div></section>;
}

function Capabilities() {
  const { t } = useTranslation();
  const items = t("capabilities.items", { returnObjects: true });
  return <section id="capabilities" className="sec" data-shape="network"><div className="wrap">
    <p className="kicker">{t("capabilities.kicker")}<StageTag id="capabilities" /></p><Heading>{t("capabilities.heading")}</Heading><p className="lede rv">{t("capabilities.description")}</p>
    <div className="tree rv" aria-hidden="true"><b className="root" />{items.map((item, i) => <i key={item.id} style={{ "--i": i }} />)}</div>
    <div className="cards">{items.map((item, i) => { const Icon = capabilityIcons[item.id]; return <article className="card rv" key={item.id} style={{ "--d": i }}><p className="num"><span>0{i + 1} / 0{items.length}</span><span>{item.id.toUpperCase()}</span></p><Icon className="glyph" size={44} weight="thin" aria-hidden="true" /><h3>{item.title}</h3><p className="sub">{item.subtitle}</p><ul>{item.bullets.map((bullet, j) => <li key={bullet} style={{ "--i": j }}>{bullet}</li>)}</ul></article>; })}</div>
    <div className="card eng rv"><div><h3>{t("capabilities.engineering.title")}</h3><p>{t("capabilities.engineering.description")}</p></div><ul className="principles">{t("capabilities.engineering.principles", { returnObjects: true }).map((item, i) => <li className="principle" key={item} style={{ "--i": i }}><span className="mono">0{i + 1}</span>{item}</li>)}</ul></div>
  </div></section>;
}

function Work() {
  const { t } = useTranslation();
  const items = t("work.items", { returnObjects: true });
  return <><section id="work" className="work-pin" data-shape="frames"><div className="pin">
    <div className="wrap pin-head" style={{ width: "100%" }}><div><p className="kicker">{t("work.kicker")}<StageTag id="work" /></p><Heading>{t("work.heading")}</Heading><p className="lede">{t("work.description")}</p></div><div className="pin-meta" aria-hidden="true"><span className="qlabel">QUEST</span><span className="cnt"><b id="pinIdx">01</b> / <span>{String(items.length).padStart(2, "0")}</span></span><div className="pin-bar"><i id="pinBar" /></div></div></div>
    <ol className="track" id="track">{items.map((item) => <li className="proj card" key={item.index} tabIndex={0}><span className="scan" aria-hidden="true" /><span className="idx" aria-hidden="true">{item.index}</span><span className="stamp" aria-hidden="true">✓ {t("game.cleared")}</span><p className="label">{t("game.mission")} · {item.index}</p><h3>{item.title}</h3><p className="sum">{item.summary}</p><ul className="ptags">{item.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul><div className="res"><span>{t("game.reward")} · {t("work.resultLabel")}</span><strong>{item.result}</strong></div></li>)}</ol>
  </div></section>
  <section id="foundations" className="sec" data-shape="strata"><div className="wrap"><div className="found-head"><h3 className="rv">{t("work.foundations.heading")}<StageTag id="foundations" /></h3><a className="textlink rv" href={profileLinks.openks} target="_blank" rel="noopener noreferrer">{t("work.foundations.openSourceLink")}<ArrowUpRight size={16} aria-hidden="true" /></a></div><ul className="flist">{t("work.foundations.items", { returnObjects: true }).map((item, i) => <li className="frow rv" key={item.id} style={{ "--d": i % 3 }}><span className="ev">{item.evidence}</span><h4>{item.title}</h4><p>{item.description}</p></li>)}</ul></div></section></>;
}

function Experience() {
  const { t } = useTranslation();
  return <section id="experience" className="sec" data-shape="river"><div className="wrap"><p className="kicker">{t("experience.kicker")}<StageTag id="experience" /></p><Heading>{t("experience.heading")}</Heading><div className="exp-grid">
    <div className="tl" id="tlWrap"><span className="fill" aria-hidden="true" /><ol>{t("experience.items", { returnObjects: true }).map((item) => {
      const href = companyLinks[item.id];
      return <li className="tli rv" key={`${item.period}-${item.company}`}><span className="node" aria-hidden="true" /><p className="per">{item.period}<span className="save" aria-hidden="true">✓ {t("game.checkpoint")}</span></p><h3>{href ? <a className="company-link" href={href} target="_blank" rel="noopener noreferrer">{item.company}<ArrowUpRight size={16} aria-hidden="true" /></a> : item.company}</h3><p className="role">{item.role}</p><p>{item.detail}</p></li>;
    })}</ol></div>
    <aside className="card edu rv"><h3>{t("experience.education.heading")}</h3><ul>{t("experience.education.items", { returnObjects: true }).map((item) => <li key={item.period}><strong>{item.school}</strong><span>{item.degree}</span><span className="mono">{item.period}</span></li>)}</ul></aside>
  </div></div></section>;
}

function Technology() {
  const { t } = useTranslation();
  return <section id="stack" className="sec" data-shape="strata" style={{ paddingTop: 0 }}><div className="wrap"><h2 className="kicker">{t("technology.kicker")}<StageTag id="stack" /></h2><div className="stack" id="stackGrid">{t("technology.items", { returnObjects: true }).map((item, i) => {
    const tokens = item.value.split(/\n|\//).map((token) => token.trim()).filter(Boolean);
    return <div className="sgroup rv" key={item.id} style={{ "--d": i % 3 }}><h3><i aria-hidden="true" />{item.label}<span className="cnt" aria-hidden="true">{t("game.items", { count: tokens.length })}</span></h3><ul className="toks">{tokens.map((token) => <li className="tok" key={token}>{token}</li>)}</ul></div>;
  })}</div></div></section>;
}

function SideProjects() {
  const { t } = useTranslation();
  return <section className="sec side-projects" id="side-projects" data-shape="fold" aria-labelledby="side-projects-title"><div className="wrap">
    <StageTag id="side-projects" />
    <Heading id="side-projects-title">{t("sideProjects.heading")}</Heading>
    <SideProjectGallery />
  </div></section>;
}

function Sharing() {
  const { t } = useTranslation();
  return <section id="sharing" className="sec" data-shape="dual"><div className="wrap"><p className="kicker">{t("sharing.kicker")}<StageTag id="sharing" /></p><Heading>{t("sharing.heading")}</Heading><p className="lede rv">{t("sharing.description")}</p><div className="share">{[{ name: "Bilibili", href: profileLinks.bilibili, label: t("sharing.linkLabel") }, { name: "YouTube", href: profileLinks.youtube, label: t("sharing.youtubeLinkLabel") }].map((item, i) => <a className="sh card rv" key={item.name} href={item.href} target="_blank" rel="noopener noreferrer" style={{ "--d": i }}><p className="num"><span>0{i + 1}</span><span>{item.name.toUpperCase()}</span></p><div><p className="plat">{item.name}</p><p className="url">{item.href.replace(/^https:\/\//, "")}</p></div><p className="go"><span>{item.label}</span><span className="circle"><ArrowUpRight size={22} aria-hidden="true" /></span></p></a>)}</div></div></section>;
}

function Contact({ onCopyEmail }) {
  const { t } = useTranslation();
  return <section id="contact" className="sec contact" data-shape="ring"><div className="wrap"><ContinueCountdown onCopy={onCopyEmail} /><p className="kicker">{t("contact.kicker")}</p><Heading className="cta-h">{t("contact.heading")}</Heading><p className="lede rv">{t("contact.description")}</p><div className="btns rv" style={{ "--d": 2 }}><CopyEmailButton onCopy={onCopyEmail}>{t("contact.emailButton")}</CopyEmailButton><LinkButton href={profileLinks.github}>{t("contact.githubButton")}</LinkButton><LinkButton href={profileLinks.bilibili}>{t("contact.bilibiliButton")}</LinkButton><LinkButton href={profileLinks.youtube}>{t("contact.youtubeButton")}</LinkButton></div><button type="button" className="mail rv" style={{ "--d": 3 }} onClick={onCopyEmail} title={t("contact.copyTitle")}>{profileLinks.email}</button></div></section>;
}

export function App() {
  const { t, i18n } = useTranslation();
  const [canvasRef, fieldRef] = useSignalMotion(i18n.language);
  const [copyStatus, copyEmail] = useCopyEmail();
  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (anchor && window.scrollY === 0) document.getElementById(anchor)?.scrollIntoView({ behavior: "instant" });
  }, []);
  useEffect(() => {
    document.documentElement.lang = i18n.language === "zh" ? "zh-CN" : "en";
    document.title = t("meta.title");
    document.querySelector('meta[name="description"]')?.setAttribute("content", t("meta.description"));
  }, [i18n.language, t]);
  return <>
    <a className="skip" href="#main">{i18n.language === "zh" ? "跳到主要内容" : "Skip to main content"}</a>
    <canvas id="field" ref={canvasRef} aria-hidden="true" /><div className="vignette" aria-hidden="true" /><GameLayer fieldRef={fieldRef} /><div className="progress" id="progress" aria-hidden="true" />
    <Header /><div className="hud" aria-hidden="true"><span className="dot" /><span id="hudStage">ST.01</span><span className="shape" id="hudShape">CHARACTER</span><span className="xp">XP<b><i id="hudXp" /></b></span><span id="hudPct">000%</span></div>
    <main id="main"><Hero onCopyEmail={copyEmail} /><Metrics /><Capabilities /><Work /><Experience /><Technology /><SideProjects /><Sharing /><Contact onCopyEmail={copyEmail} /></main>
    <footer><div className="fl"><Mark /><span>© {new Date().getFullYear()} Benjamin Deng · {t("contact.footerTagline")}</span></div><nav aria-label="Links"><button type="button" onClick={copyEmail} title={t("contact.copyTitle")}>Email</button>{["github", "bilibili", "youtube"].map((key) => <a key={key} href={profileLinks[key]} target="_blank" rel="noopener noreferrer">{{ github: "GitHub", bilibili: "Bilibili", youtube: "YouTube" }[key]}</a>)}<a href={`${import.meta.env.BASE_URL}credits.txt`} target="_blank" rel="noopener noreferrer">{t("contact.credits")}</a></nav></footer>
    <div className={`toast${copyStatus ? " show" : ""}`} role="status" aria-live="polite">{copyStatus}</div>
  </>;
}
