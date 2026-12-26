"use client";

import { forwardRef, useRef, useState } from "react";
import HTMLFlipBook from "react-pageflip";
import { ArrowLeft, ArrowRight, Maximize2, Minimize2 } from "lucide-react";

type Photo = { id: string; url: string; name: string; caption: string };
type ZinePage = { id: string; photoIds: string[]; layout: number; title: string; copy: string; locked: boolean };
type Theme = { name: string; ink: string; paper: string; accent: string; className: string };

const Paper = forwardRef<HTMLDivElement, { children: React.ReactNode; className?: string }>(
  ({ children, className = "" }, ref) => <div className={`flip-paper ${className}`} ref={ref}>{children}</div>
);
Paper.displayName = "Paper";

export default function FlipBook({ pages, photos, theme, title, subtitle, onPageChange }: {
  pages: ZinePage[];
  photos: Photo[];
  theme: Theme;
  title: string;
  subtitle: string;
  onPageChange: (page: number) => void;
}) {
  const bookRef = useRef<any>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const go = (next: number) => {
    const bounded = Math.max(0, Math.min(pages.length - 1, next));
    bookRef.current?.pageFlip()?.flip(bounded);
    setPage(bounded);
    onPageChange(bounded);
  };
  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await stageRef.current?.requestFullscreen?.();
      setFullscreen(true);
    } else {
      await document.exitFullscreen?.();
      setFullscreen(false);
    }
  };

  return <section className={`flip-reader ${fullscreen ? "is-fullscreen" : ""}`} ref={stageRef} style={{ "--paper": theme.paper, "--ink": theme.ink, "--accent": theme.accent } as React.CSSProperties}>
    <div className="flip-reader-top"><span><i/> THE READING ROOM / INTERACTIVE EDITION</span><span>DRAG A CORNER OR USE THE ARROWS</span></div>
    <div className="flip-stage">
      <div className="book-shadow"/>
      <HTMLFlipBook ref={bookRef} width={410} height={560} size="stretch" minWidth={260} maxWidth={510} minHeight={360} maxHeight={680} drawShadow={true} flippingTime={850} usePortrait={true} startPage={0} autoSize={true} maxShadowOpacity={0.48} showCover={true} mobileScrollSupport={true} clickEventForward={true} useMouseEvents={true} swipeDistance={28} showPageCorners={true} disableFlip={false} className="zine-flipbook" onFlip={(event: { data: number }) => { setPage(event.data); onPageChange(event.data); }}>
        {pages.map((p, index) => {
          const images = p.photoIds.map(id => photos.find(photo => photo.id === id)).filter(Boolean) as Photo[];
          return <Paper key={p.id} className={`paper-page layout-${p.layout} ${index === 0 ? "cover-paper" : ""}`}>
            <div className="paper-texture"/>
            <div className="paper-running"><span>CUT / PASTE — VOL. 001</span><span>{theme.name}</span></div>
            {index === 0 ? <div className="paper-cover">
              <div className="paper-kicker">A PERSONAL COLLECTION / 2026</div><h1>{title || "UNTITLED"}</h1>
              <div className="paper-cover-image">{images[0] ? <img src={images[0].url} alt={images[0].name}/> : <div className="paper-placeholder">YOUR<br/>IMAGE<br/>GOES HERE ✳</div>}</div>
              <p>{subtitle}</p><span className="paper-issue">ISSUE<br/>NO. 001</span><span className="paper-cover-bottom">A COLLECTION OF FOUND MOMENTS</span>
            </div> : <div className="paper-inner">
              <div className="paper-number">{String(index + 1).padStart(2,"0")} <b>—</b> NOTES FROM THE EVERYDAY</div><h2>{p.title}</h2>
              <div className="paper-images">{images.length ? images.map((photo, i) => <figure className={`paper-photo paper-photo-${i}`} key={photo.id}><img src={photo.url} alt={photo.name}/><figcaption>{photo.caption}</figcaption></figure>) : <div className="paper-placeholder small">A PAUSE BETWEEN PICTURES ✳</div>}</div>
              <p className="paper-copy">{p.copy}</p><div className="paper-footer"><span>COLLECTED FRAGMENTS</span><span>{String(index + 1).padStart(2,"0")}</span></div>
            </div>}
            <span className="paper-spine"/>
          </Paper>;
        })}
      </HTMLFlipBook>
    </div>
    <div className="flip-controls">
      <button onClick={() => go(page - 1)} disabled={page <= 0} aria-label="Previous page"><ArrowLeft size={17}/></button>
      <div className="flip-progress"><span>{String(page + 1).padStart(2,"0")}</span><div><i style={{ width: `${((page + 1) / pages.length) * 100}%` }}/></div><span>{String(pages.length).padStart(2,"0")}</span></div>
      <button onClick={() => go(page + 1)} disabled={page >= pages.length - 1} aria-label="Next page"><ArrowRight size={17}/></button>
      <button className="fullscreen-button" onClick={toggleFullscreen} aria-label="Toggle fullscreen">{fullscreen ? <Minimize2 size={16}/> : <Maximize2 size={16}/>}</button>
    </div>
    <div className="flip-reader-foot"><span>✳ TURN THE PAGE</span><span>MADE TO BE READ, NOT JUST SCROLLED.</span></div>
  </section>;
}
