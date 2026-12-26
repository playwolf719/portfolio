import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CornersOut, X } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { sideProjects } from "../data.js";

function SlideControls({ caption, index, count, move, t }) {
  return <div className="side-project-controls">
    <p aria-live="polite" aria-atomic="true">{count > 1 && <span className="mono">{index + 1} / {count}</span>}{caption}</p>
    {count > 1 && <div className="side-project-arrows">
      <button className="side-project-icon-button" type="button" aria-label={t("previousScreenshot")} onClick={() => move(-1)}><ArrowLeft size={20} aria-hidden="true" /></button>
      <button className="side-project-icon-button" type="button" aria-label={t("nextScreenshot")} onClick={() => move(1)}><ArrowRight size={20} aria-hidden="true" /></button>
    </div>}
  </div>;
}

function SideProject({ project, position }) {
  const { t } = useTranslation("translation", { keyPrefix: "sideProjects" });
  const viewer = useRef(null);
  const cover = useRef(null);
  const touchStart = useRef(null);
  const swiped = useRef(false);
  const [index, setIndex] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const count = project.screenshots.length;
  const screenshot = project.screenshots[index];
  const titleId = `side-project-${project.id}`;
  const viewerTitleId = `${titleId}-viewer`;
  const source = `${import.meta.env.BASE_URL}side-projects/${project.id}-${screenshot}.webp`;
  const caption = t(`items.${project.id}.screenshots.${screenshot}`);

  useEffect(() => {
    if (viewerOpen) viewer.current.showModal();
  }, [viewerOpen]);

  function closeViewer() {
    setViewerOpen(false);
    cover.current?.focus({ preventScroll: true });
  }

  function move(step) {
    setIndex((current) => (current + step + count) % count);
  }

  function handleArrowKey(event) {
    if (count > 1 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  function startSwipe(event) {
    swiped.current = false;
    if (event.isPrimary && event.pointerType === "touch") {
      touchStart.current = { x: event.clientX, y: event.clientY };
    }
  }

  function endSwipe(event) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || !event.isPrimary || count < 2) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) {
      swiped.current = true;
      move(x < 0 ? 1 : -1);
    }
  }

  function openViewer(event) {
    if (!swiped.current || event.detail === 0) setViewerOpen(true);
  }

  return <article className="side-project rv" style={{ "--d": position }} aria-labelledby={titleId}>
    <div role="group" aria-label={t("carouselLabel", { project: project.name })} onKeyDown={handleArrowKey}>
      <button ref={cover} className="side-project-cover" type="button" aria-haspopup="dialog" aria-label={t("openScreenshots", { project: project.name, caption })}
        onPointerDown={startSwipe} onPointerUp={endSwipe} onPointerCancel={() => { touchStart.current = null; }} onClick={openViewer}>
        <img key={source} src={source} loading={index === 0 ? "lazy" : "eager"} decoding="async" draggable={false} alt="" />
        <span className="side-project-expand"><CornersOut size={21} aria-hidden="true" /></span>
      </button>
      <SlideControls caption={caption} index={index} count={count} move={move} t={t} />
    </div>
    <div className="side-project-details">
      <p className="side-project-type">{t(`items.${project.id}.type`)}</p>
      <h3 id={titleId}>{project.name}</h3>
      <p className="side-project-description">{t(`items.${project.id}.description`)}</p>
      {(project.github || project.chromeStore || project.demo) && <div className="side-project-links">
        {project.demo && <a className="textlink" href={project.demo} target="_blank" rel="noopener noreferrer">
          {t("demo")} <ArrowUpRight size={16} aria-hidden="true" />
        </a>}
        {project.github && <a className="textlink" href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`GitHub · ${project.name}`}>
          GitHub <ArrowUpRight size={16} aria-hidden="true" />
        </a>}
        {project.chromeStore && <a className="textlink" href={project.chromeStore} target="_blank" rel="noopener noreferrer">
          {t("chromeStore")} <ArrowUpRight size={16} aria-hidden="true" />
        </a>}
      </div>}
    </div>
    <dialog className="side-project-viewer" ref={viewer} aria-labelledby={viewerTitleId} onClose={closeViewer} onKeyDown={handleArrowKey}
      onClick={(event) => { if (event.currentTarget === event.target) viewer.current.close(); }}>
      {viewerOpen && <>
        <header className="side-project-viewer-header">
          <h3 id={viewerTitleId}>{project.name}</h3>
          <button className="side-project-icon-button" type="button" aria-label={t("closeScreenshots")} onClick={() => viewer.current.close()}>
            <X size={21} aria-hidden="true" />
          </button>
        </header>
        <img className="side-project-viewer-image" src={source} alt={caption} />
        <SlideControls caption={caption} index={index} count={count} move={move} t={t} />
      </>}
    </dialog>
  </article>;
}

export function SideProjectGallery() {
  return <div className="side-project-grid">
    {sideProjects.map((project, position) => <SideProject key={project.id} project={project} position={position} />)}
  </div>;
}
