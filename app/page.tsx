"use client";

import { ChangeEvent, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Download, ImagePlus, Shuffle, Sparkles, Trash2, Type, X, Lock, Unlock, BookOpen, Plus, ChevronUp, ChevronDown } from "lucide-react";

type Photo = { id: string; url: string; name: string; caption: string };
type Theme = { id: string; name: string; note: string; className: string; ink: string; paper: string; accent: string };
type Page = { id: string; photoIds: string[]; layout: number; title: string; copy: string; locked: boolean };

const themes: Theme[] = [
  { id:"pop", name:"POP / FEVER", note:"Halftone · loud colour · punchy", className:"theme-pop", ink:"#191919", paper:"#fff0df", accent:"#f04b35" },
  { id:"punk", name:"PUNK XEROX", note:"Photocopy · cut & paste · raw", className:"theme-punk", ink:"#111111", paper:"#f1eee5", accent:"#ef382c" },
  { id:"riso", name:"RISO DREAM", note:"Risograph · grain · overprint", className:"theme-riso", ink:"#202020", paper:"#f7eddf", accent:"#ec674d" },
  { id:"swiss", name:"SWISS GRID", note:"Order · typography · whitespace", className:"theme-swiss", ink:"#171717", paper:"#f4f1e9", accent:"#e43d31" },
  { id:"scrap", name:"SCRAPBOOK", note:"Tape · paper · collected bits", className:"theme-scrap", ink:"#342b25", paper:"#f3e8d6", accent:"#d76b42" },
  { id:"brutal", name:"BRUTAL TYPE", note:"Oversized · stark · asymmetric", className:"theme-brutal", ink:"#111111", paper:"#eeeeea", accent:"#d6ff3f" },
  { id:"diary", name:"PHOTO DIARY", note:"Quiet frames · intimate notes", className:"theme-diary", ink:"#292929", paper:"#f1eee7", accent:"#a9a18f" },
  { id:"retro", name:"RETRO PRINT", note:"Vintage editorial · warm ink", className:"theme-retro", ink:"#34281e", paper:"#f1dfbd", accent:"#b84c32" },
];

const starterCopy = ["A collection of almost-moments.", "Things look different when you look twice.", "Fragments from somewhere in between.", "Keep the imperfect bits.", "An index of passing feelings.", "Small scenes, still in motion."];

function makePages(photos: Photo[], count: number, previous: Page[] = []): Page[] {
  const total = Math.max(4, count);
  return Array.from({ length: total }, (_, i) => {
    const old = previous[i];
    if (old?.locked) return old;
    const first = photos.length ? photos[(i * 2) % photos.length] : undefined;
    const second = photos.length > 1 && i % 3 === 1 ? photos[(i * 2 + 1) % photos.length] : undefined;
    return {
      id: old?.id ?? `page-${i}-${Math.random().toString(36).slice(2,7)}`,
      photoIds: [first?.id, second?.id].filter(Boolean) as string[],
      layout: Math.floor(Math.random() * 6),
      title: i === 0 ? "A LITTLE PHOTO ZINE" : ["FIELD NOTES", "AFTERIMAGE", "LOOSE ENDS", "THE IN-BETWEEN", "SIDE QUEST"][i % 5],
      copy: starterCopy[i % starterCopy.length],
      locked: false,
    };
  });
}

export default function Home() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [themeId, setThemeId] = useState("riso");
  const [pages, setPages] = useState<Page[]>([]);
  const [active, setActive] = useState(0);
  const [zineTitle, setZineTitle] = useState("Things we kept");
  const [subtitle, setSubtitle] = useState("A visual field guide · issue no. 001");
  const [showSettings, setShowSettings] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const theme = themes.find(t => t.id === themeId) ?? themes[2];
  const current = pages[active];
  const currentPhotos = useMemo(() => current ? current.photoIds.map(id => photos.find(p => p.id === id)).filter(Boolean) as Photo[] : [], [current, photos]);

  function addImageFiles(incoming: File[]) {
    const accepted = incoming.filter(file => file.type.startsWith("image/"));
    if (!accepted.length) return;
    const next = accepted.map(file => ({ id: `img-${Date.now()}-${Math.random().toString(36).slice(2)}`, url: URL.createObjectURL(file), name: file.name, caption: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ") }));
    const combined = [...photos, ...next];
    setPhotos(combined);
    setPages(existing => existing.length ? makePages(combined, existing.length, existing) : makePages(combined, Math.max(8, Math.min(16, combined.length + 4))));
    setActive(0);
  }

  function addFiles(e: ChangeEvent<HTMLInputElement>) {
    addImageFiles(Array.from(e.target.files ?? []));
    e.target.value = "";
  }

  function generate() {
    setPages(old => makePages(photos, old.length || Math.max(8, Math.min(16, photos.length + 4)), old));
    setActive(0);
  }

  function updatePage(patch: Partial<Page>) {
    setPages(old => old.map((p, i) => i === active ? { ...p, ...patch } : p));
  }

  function removePhoto(id: string) {
    const photo = photos.find(p => p.id === id);
    if (photo) URL.revokeObjectURL(photo.url);
    const next = photos.filter(p => p.id !== id);
    setPhotos(next);
    setPages(old => old.map(p => ({ ...p, photoIds: p.photoIds.filter(pid => pid !== id) })));
  }

  function movePhoto(index: number, direction: number) {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    setPhotos(old => { const arr = [...old]; [arr[index], arr[target]] = [arr[target], arr[index]]; return arr; });
  }

  function exportPdf() { window.print(); }\n\n  function pagePhotos(page: Page) { return page.photoIds.map(id => photos.find(photo => photo.id === id)).filter(Boolean) as Photo[]; }

  return (
    <main className={`studio ${theme.className}`}>
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">✳</span><span>CUT <i>/</i> PASTE</span></a>
        <div className="top-meta"><span className="live-dot" /> AN EXPERIMENTAL ZINE MAKER <span className="top-divider">/</span> VOL. 001</div>
        <button className="export-btn" onClick={exportPdf}><Download size={15}/> EXPORT / PRINT</button>
      </header>

      <section className="intro">
        <div className="eyebrow">YOUR IMAGES, REIMAGINED <span>✳</span> MADE BY YOU</div>
        <h1>Make a little<br/><em>noise</em> on paper.</h1>
        <p className="intro-copy">A tiny publishing playground. Bring your images, break the grid,<br className="desktop-break"/> shuffle the pages. Make something worth keeping.</p>
        <div className="scribble">NO RULES<br/>JUST RHYTHM ↘</div>
      </section>

      <div className="workspace">
        <aside className="toolbox">
          <div className="panel-heading"><span>01 / MATERIALS</span><span className="count">{photos.length.toString().padStart(2,"0")} FILES</span></div>
          <button className="upload-zone" onClick={() => inputRef.current?.click()} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); addImageFiles(Array.from(e.dataTransfer.files)); }}>
            <span className="upload-icon"><ImagePlus size={21}/></span>
            <strong>Drop your images here</strong>
            <small>or click to browse · JPG, PNG, WEBP</small>
            <span className="upload-plus">＋</span>
          </button>
          <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={addFiles}/>
          {photos.length > 0 && <div className="photo-list">{photos.map((p,i) => <div className="photo-item" key={p.id}>
            <img src={p.url} alt={p.name}/><div className="photo-name"><b>{String(i+1).padStart(2,"0")}</b><span>{p.name}</span></div>
            <div className="photo-actions"><button aria-label="Move up" onClick={() => movePhoto(i,-1)}><ChevronUp size={13}/></button><button aria-label="Move down" onClick={() => movePhoto(i,1)}><ChevronDown size={13}/></button><button aria-label="Remove image" onClick={() => removePhoto(p.id)}><X size={13}/></button></div>
          </div>)}</div>}
          <div className="panel-heading style-heading"><span>02 / ART DIRECTION</span><span className="count">08 MOODS</span></div>
          <div className="theme-grid">{themes.map(t => <button key={t.id} onClick={() => setThemeId(t.id)} className={`theme-choice ${themeId === t.id ? "selected" : ""}`}>
            <span className={`swatch ${t.className}`}><i/><i/><i/></span><span className="theme-label">{t.name}</span><span className="theme-note">{t.note}</span>{themeId === t.id && <span className="selected-mark">✓</span>}
          </button>)}</div>
          <div className="panel-heading style-heading"><span>03 / PUBLICATION</span><span className="count">THE DETAILS</span></div>
          <label className="field-label">ZINE TITLE<input value={zineTitle} onChange={e => setZineTitle(e.target.value)} placeholder="Give it a name"/></label>
          <label className="field-label">EDITION NOTE<input value={subtitle} onChange={e => setSubtitle(e.target.value)} placeholder="Issue, date, place..."/></label>
          <button className="generate-btn" onClick={generate}><Shuffle size={16}/> SHUFFLE MY ZINE <Sparkles size={15}/></button>
          <p className="privacy-note">↳ Images stay in this browser. Nothing is uploaded.</p>
        </aside>

        <section className="preview-area">
          <div className="preview-topline"><span>THE READING ROOM</span><span>{pages.length ? `PAGE ${String(active+1).padStart(2,"0")} / ${String(pages.length).padStart(2,"0")}` : "WAITING FOR MATERIAL"}</span></div>
          <div className="book-stage">
            <div className="tape tape-one">✳ CUT & KEEP</div>
            {pages.length && current ? <article className={`zine-page layout-${current.layout}`} key={current.id} style={{ "--paper":theme.paper, "--ink":theme.ink, "--accent":theme.accent } as React.CSSProperties}>
              <div className="page-grain"/>
              <div className="page-running"><span>CUT / PASTE — 001</span><span>{theme.name}</span></div>
              {active === 0 ? <div className="cover-content">
                <div className="cover-kicker">A PERSONAL COLLECTION / 2026</div>
                <h2>{zineTitle || "UNTITLED"}</h2>
                <div className="cover-image">{currentPhotos[0] ? <img src={currentPhotos[0].url} alt="Cover"/> : <div className="empty-art"><span>YOUR<br/>IMAGE<br/>GOES HERE</span>✳</div>}</div>
                <p>{subtitle}</p><div className="cover-stamp">ISSUE<br/>NO. 001</div>
              </div> : <div className="spread-content">
                <div className="page-number">{String(active+1).padStart(2,"0")} <span>—</span> NOTES FROM THE EVERYDAY</div>
                <h2 contentEditable suppressContentEditableWarning onBlur={e => updatePage({title:e.currentTarget.innerText})}>{current.title}</h2>
                <div className="page-images">{currentPhotos.length ? currentPhotos.map((p,i) => <figure key={p.id} className={`page-photo photo-${i}`}><img src={p.url} alt={p.name}/><figcaption>{p.caption}</figcaption></figure>) : <div className="empty-art empty-small">A PAUSE<br/>BETWEEN<br/>PICTURES ✳</div>}</div>
                <p className="page-copy" contentEditable suppressContentEditableWarning onBlur={e => updatePage({copy:e.currentTarget.innerText})}>{current.copy}</p>
                <div className="page-footer"><span>COLLECTED FRAGMENTS</span><span>{String(active+1).padStart(2,"0")}</span></div>
              </div>}
              <div className="page-edge"/>
            </article> : <div className="empty-book"><div className="empty-star">✳</div><h2>THE PAGE IS<br/><em>YOURS</em> TO MAKE.</h2><p>Upload a handful of images<br/>to begin your first edition.</p><button onClick={() => inputRef.current?.click()}>ADD YOUR FIRST IMAGES <ArrowRight size={14}/></button></div>}
            <div className="tape tape-two">PRINT IS NOT DEAD</div>
          </div>
          <div className="reader-controls">
            <button className="round-control" disabled={!pages.length || active===0} onClick={() => setActive(a => Math.max(0,a-1))}><ArrowLeft size={17}/></button>
            <div className="page-dots">{pages.map((p,i) => <button key={p.id} aria-label={`Go to page ${i+1}`} onClick={() => setActive(i)} className={i===active ? "active" : ""}/>)}</div>
            <button className="round-control" disabled={!pages.length || active===pages.length-1} onClick={() => setActive(a => Math.min(pages.length-1,a+1))}><ArrowRight size={17}/></button>
          </div>
          <div className="reader-bottom"><span>← FLIP THROUGH YOUR EDITION →</span><span>DESIGNED TO BE A LITTLE IMPERFECT.</span></div>
        </section>
      </div>

      {pages.length > 0 && current && <section className="page-editor">
        <div><span className="editor-kicker">PAGE CONTROL / {String(active+1).padStart(2,"0")}</span><h3>Make it <em>yours.</em></h3><p>Lock a page to keep it safe while shuffling the rest.</p></div>
        <div className="editor-actions"><button onClick={() => updatePage({locked:!current.locked})} className={current.locked ? "locked" : ""}>{current.locked ? <Lock size={15}/> : <Unlock size={15}/>} {current.locked ? "PAGE LOCKED" : "LOCK THIS PAGE"}</button><button onClick={() => { const next = [...pages]; next[active] = {...current, layout:(current.layout+1)%6}; setPages(next); }}><Shuffle size={15}/> REMIX LAYOUT</button><button onClick={() => setShowSettings(v => !v)}><Type size={15}/> {showSettings ? "HIDE" : "SHOW"} PAGE TOOLS</button></div>
        {showSettings && <div className="editor-fields"><label>PAGE HEADING<input value={current.title} onChange={e => updatePage({title:e.target.value})}/></label><label>CAPTION / TEXT<input value={current.copy} onChange={e => updatePage({copy:e.target.value})}/></label></div>}
      </section>}

      <div className="print-book" aria-hidden="true">
        {pages.map((page, index) => {
          const images = pagePhotos(page);
          return <article className={`print-page layout-${page.layout}`} key={page.id} style={{ "--paper":theme.paper, "--ink":theme.ink, "--accent":theme.accent } as React.CSSProperties}>
            <div className="page-running"><span>CUT / PASTE — 001</span><span>{theme.name}</span></div>
            {index === 0 ? <div className="cover-content">
              <div className="cover-kicker">A PERSONAL COLLECTION / 2026</div><h2>{zineTitle || "UNTITLED"}</h2>
              <div className="cover-image">{images[0] ? <img src={images[0].url} alt=""/> : <div className="empty-art">YOUR IMAGE GOES HERE</div>}</div>
              <p>{subtitle}</p><div className="cover-stamp">ISSUE<br/>NO. 001</div>
            </div> : <div className="spread-content">
              <div className="page-number">{String(index+1).padStart(2,"0")} — NOTES FROM THE EVERYDAY</div>
              <h2>{page.title}</h2>
              <div className="page-images">{images.length ? images.map(photo => <figure className="page-photo" key={photo.id}><img src={photo.url} alt=""/><figcaption>{photo.caption}</figcaption></figure>) : <div className="empty-art empty-small">A PAUSE BETWEEN PICTURES</div>}</div>
              <p className="page-copy">{page.copy}</p><div className="page-footer"><span>COLLECTED FRAGMENTS</span><span>{String(index+1).padStart(2,"0")}</span></div>
            </div>}
          </article>;
        })}
      </div>
      <footer className="footer"><span>✳ CUT / PASTE STUDIO</span><span>MADE OF IMAGES, INK & A LITTLE CHAOS.</span><span>2026 — VOL. 001</span></footer>
    </main>
  );
}
