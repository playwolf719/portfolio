import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Trophy, X } from "@phosphor-icons/react";
import { emitGame, reducedMotion, sfx, stageNumber } from "./game.js";

const BOOT_KEY = "game-booted";
const CONTINUE_KEY = "game-continued";
const CONTINUE_SECONDS = 5;
const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];
const HOVERABLE = ".btn,.nav a,.tok,.proj,.sh,.side-project-cover,.textlink,.language-switcher button,.sound-toggle,.company-link,.mail,.brand";
const readFlag = (key) => { try { return sessionStorage.getItem(key) === "1"; } catch { return false; } };
const writeFlag = (key) => { try { sessionStorage.setItem(key, "1"); } catch { /* The effect simply replays next load. */ } };

export function StageTag({ id }) {
  const { t } = useTranslation();
  return <span className="stage-tag" aria-hidden="true">ST.{stageNumber(id)} · {t(`game.stages.${id}`)}</span>;
}

/** Arcade "CONTINUE?" countdown that runs once per session while the contact section is in view. */
export function ContinueCountdown({ onCopy }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  const counting = useRef(false);
  const [count, setCount] = useState(() => readFlag(CONTINUE_KEY) || reducedMotion() ? 0 : CONTINUE_SECONDS);
  const done = count === 0;
  useEffect(() => {
    if (done) return undefined;
    let timer = 0;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      counting.current = entry.isIntersecting;
      if (!entry.isIntersecting) { setCount(CONTINUE_SECONDS); return; }
      timer = setInterval(() => setCount((value) => Math.max(0, value - 1)), 1000);
    }, { threshold: 0.6 });
    observer.observe(ref.current);
    return () => { observer.disconnect(); clearInterval(timer); };
  }, [done]);
  useEffect(() => {
    if (!counting.current || count === CONTINUE_SECONDS) return;
    sfx(count ? "tick" : "coin");
    if (!count) { counting.current = false; writeFlag(CONTINUE_KEY); }
  }, [count]);
  return <div className={`continue${done ? " done" : ""}`} ref={ref}><span aria-hidden="true">CONTINUE?</span><b key={count} aria-hidden="true">{count}</b><button type="button" className="coin" onClick={onCopy} title={t("contact.copyTitle")}>INSERT COIN · {t("game.insertCoin")}</button></div>;
}

function BootScreen({ onDone }) {
  const { t } = useTranslation();
  const [leaving, setLeaving] = useState(false);
  const button = useRef(null);
  const done = useRef(onDone);
  const timer = useRef(0);
  done.current = onDone;
  const leave = () => {
    if (timer.current) return;
    setLeaving(true); sfx("start");
    timer.current = setTimeout(() => done.current(), 650);
  };
  const leaveRef = useRef(leave);
  leaveRef.current = leave;
  useEffect(() => {
    button.current?.focus({ preventScroll: true });
    const events = new AbortController(), options = { passive: true, signal: events.signal };
    const go = () => leaveRef.current();
    ["keydown", "wheel", "touchstart"].forEach((type) => window.addEventListener(type, go, options));
    return () => { events.abort(); clearTimeout(timer.current); timer.current = 0; };
  }, []);
  const log = ["SIGNAL FIELD OS", <>{t("game.boot.loading")} <span className="ok">OK</span></>, "PLAYER 1 · BENJAMIN DENG", `${t("game.class")} · ${t("hero.titleLine2")}`];
  return <div className={`boot${leaving ? " out" : ""}`} role="dialog" aria-modal="true" aria-label={t("game.boot.ariaLabel")} onClick={leave}>
    <div className="boot-screen">
      <span className="mark boot-mark" aria-hidden="true">B<b>/</b>D</span>
      <ol className="boot-log" aria-hidden="true">{log.map((line, i) => <li key={i} style={{ "--i": i }}>{line}</li>)}</ol>
      <div className="boot-bar" aria-hidden="true"><i /></div>
      <button ref={button} type="button" className="boot-start"><span className="key">PRESS ANY KEY</span><span className="tap">TAP TO START</span><small className="key">{t("game.boot.press")}</small><small className="tap">{t("game.boot.tap")}</small></button>
      <p className="boot-tip" aria-hidden="true">TIP · ↑↑↓↓←→←→BA</p>
    </div>
  </div>;
}

export function GameLayer({ fieldRef }) {
  const { t } = useTranslation();
  const [booting, setBooting] = useState(() => !readFlag(BOOT_KEY) && !reducedMotion());
  const [area, setArea] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [game, setGame] = useState(null);
  const reticle = useRef(null);
  const tRef = useRef(t);
  tRef.current = t;
  const playing = Boolean(game);

  useLayoutEffect(() => { document.documentElement.classList.toggle("booting", booting); }, [booting]);
  useLayoutEffect(() => { document.documentElement.classList.toggle("game-on", playing); }, [playing]);
  function finishBoot() {
    writeFlag(BOOT_KEY);
    setBooting(false);
    fieldRef.current?.reform();
  }

  // Area banners (first visit per section) and achievement toasts.
  useEffect(() => {
    const events = new AbortController(), seen = new Set();
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    let areaTimer = 0;
    window.addEventListener("game:area", ({ detail }) => {
      const first = !seen.has(detail.id);
      seen.add(detail.id);
      if (detail.initial || !first) return;
      clearTimeout(areaTimer);
      setArea({ id: detail.id, key: performance.now() }); sfx("discover");
      areaTimer = setTimeout(() => setArea(null), 2400);
    }, { signal: events.signal });
    window.addEventListener("game:achievement", ({ detail }) => {
      const id = performance.now() + Math.random();
      setAchievements((list) => [...list.slice(-2), { id, text: detail.text }]); sfx("unlock");
      later(() => setAchievements((list) => list.filter((item) => item.id !== id)), 3600);
    }, { signal: events.signal });
    return () => { events.abort(); clearTimeout(areaTimer); timers.forEach(clearTimeout); };
  }, []);

  // 8-bit hover/click feedback and floating +XP pops.
  useEffect(() => {
    const events = new AbortController(), options = { signal: events.signal };
    const root = document.documentElement;
    document.addEventListener("pointerover", (event) => {
      const el = event.target.closest?.(HOVERABLE);
      if (el && !el.contains(event.relatedTarget)) sfx("blip");
    }, options);
    document.addEventListener("click", (event) => { if (event.target.closest?.("a,button")) sfx("select"); }, options);
    document.addEventListener("pointerdown", (event) => {
      if (reducedMotion() || root.classList.contains("booting") || root.classList.contains("game-on") || event.target.closest("a,button,input,textarea,dialog,[role=dialog]")) return;
      const pop = Object.assign(document.createElement("span"), { className: "xp-pop", textContent: "+10 XP" });
      pop.setAttribute("aria-hidden", "true");
      pop.style.left = `${event.clientX}px`; pop.style.top = `${event.clientY}px`;
      pop.addEventListener("animationend", () => pop.remove());
      document.body.append(pop);
    }, options);
    return () => events.abort();
  }, []);

  // Lock-on reticle around the hero bust; it tightens and turns lime when the pointer is over the face.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return undefined;
    const el = reticle.current, pointer = { x: 0, y: 0, on: false };
    let frame = 0, box = null;
    const move = (event) => { pointer.x = event.clientX; pointer.y = event.clientY; pointer.on = true; };
    const leave = () => { pointer.on = false; };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    const tick = () => {
      frame = requestAnimationFrame(tick);
      const face = !reducedMotion() && window.scrollY < window.innerHeight * 0.5 ? fieldRef.current?.faceBox() : null;
      if (!face) { el.classList.remove("show"); box = null; return; }
      const pad = 30;
      const locked = pointer.on && pointer.x > face.x - pad && pointer.x < face.x + face.w + pad && pointer.y > face.y - pad && pointer.y < face.y + face.h + pad;
      const shift = pointer.on && !locked ? { x: (pointer.x - (face.x + face.w / 2)) * 0.05, y: (pointer.y - (face.y + face.h / 2)) * 0.05 } : { x: 0, y: 0 };
      const grow = locked ? -face.w * 0.04 : face.w * 0.08;
      const target = { x: face.x - grow + shift.x, y: face.y - grow + shift.y, w: face.w + grow * 2, h: face.h + grow * 2 };
      box = box ? Object.fromEntries(Object.entries(box).map(([key, value]) => [key, value + (target[key] - value) * 0.14])) : target;
      el.style.transform = `translate3d(${box.x}px,${box.y}px,0)`;
      el.style.width = `${box.w}px`; el.style.height = `${box.h}px`;
      el.classList.add("show"); el.classList.toggle("locked", locked);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); };
  }, [fieldRef]);

  // Konami code opens the particle-invaders hidden stage.
  useEffect(() => {
    let step = 0;
    const onKey = (event) => {
      const key = event.key?.toLowerCase();
      step = key === KONAMI[step] ? step + 1 : key === "arrowup" ? (step === 2 ? 2 : 1) : 0;
      if (step < KONAMI.length) return;
      step = 0;
      const text = (name, options) => tRef.current(`game.konami.${name}`, options);
      if (reducedMotion()) { emitGame("achievement", { text: text("reduced") }); return; }
      const started = fieldRef.current?.startGame({
        onFire: () => sfx("shoot"),
        onHit: (score) => { sfx("explode"); setGame((state) => state && { ...state, score }); },
        onClear: (score) => { sfx("clear"); setGame((state) => state && { ...state, clear: true }); emitGame("achievement", { text: text("cleared", { score }) }); },
        onEnd: () => setGame(null),
      });
      if (started) { setGame({ score: 0, clear: false }); emitGame("achievement", { text: text("unlocked") }); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fieldRef]);

  useEffect(() => {
    if (!playing) return undefined;
    const keys = new Set();
    const steer = () => fieldRef.current?.steer((keys.has("ArrowRight") ? 1 : 0) - (keys.has("ArrowLeft") ? 1 : 0));
    const down = (event) => {
      if (event.key === "Escape") { fieldRef.current?.stopGame(); return; }
      if (event.key === " " || event.key === "ArrowUp") { event.preventDefault(); if (!event.repeat) fieldRef.current?.fire(); }
      if (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "ArrowDown") { event.preventDefault(); keys.add(event.key); steer(); }
    };
    const up = (event) => { keys.delete(event.key); steer(); };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); fieldRef.current?.steer(0); };
  }, [playing, fieldRef]);

  return <>
    <div className="reticle" ref={reticle} aria-hidden="true"><i /><i /><i /><i /><span className="r-scan">SCANNING · PLAYER 1</span><span className="r-lock">TARGET LOCKED · B/D</span></div>
    {area && <div className="area-banner" key={area.key} aria-hidden="true"><span>{t("game.areaFound")}</span><strong>ST.{stageNumber(area.id)} — {t(`game.stages.${area.id}`)}</strong></div>}
    <div className="ach-stack" role="status" aria-live="polite">{achievements.map((item) => <div className="ach" key={item.id}><Trophy size={22} weight="fill" aria-hidden="true" /><div><p className="ach-k">{t("game.achievement")}</p><p className="ach-t">{item.text}</p></div></div>)}</div>
    {game && <div className="game-hud"><span className="gh-title">HIDDEN STAGE · {t("game.konami.title")}</span><span aria-live="polite">SCORE <b>{String(game.score).padStart(6, "0")}</b></span><span className="gh-hint">{t("game.konami.hint")}</span><button type="button" className="gh-exit" aria-label={t("game.konami.exit")} onClick={() => fieldRef.current?.stopGame()}><X size={14} aria-hidden="true" />ESC</button></div>}
    {game?.clear && <p className="stage-clear" aria-hidden="true">STAGE CLEAR</p>}
    {booting && <BootScreen onDone={finishBoot} />}
  </>;
}
