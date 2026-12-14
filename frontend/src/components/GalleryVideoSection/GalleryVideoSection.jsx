import { useEffect, useRef, useState } from "react";
import "./GalleryVideoSection.css";

// Pravi snimci sa terena (src/assets/radovi/) + prva sličica kao poster
import vNasipanje from "../../assets/radovi/nasipanje-prilaza.mp4";
import pNasipanje from "../../assets/radovi/posteri/nasipanje-prilaza.jpg";
import vRazastiranje from "../../assets/radovi/razastiranje-sljunka.mp4";
import pRazastiranje from "../../assets/radovi/posteri/razastiranje-sljunka.jpg";
import vObelezavanje from "../../assets/radovi/obelezavanje-temelja-ograde.mp4";
import pObelezavanje from "../../assets/radovi/posteri/obelezavanje-temelja-ograde.jpg";
import vTemelj from "../../assets/radovi/iskop-temelja-ograde.mp4";
import pTemelj from "../../assets/radovi/posteri/iskop-temelja-ograde.jpg";
import vKanal from "../../assets/radovi/iskop-kanala.mp4";
import pKanal from "../../assets/radovi/posteri/iskop-kanala.jpg";
import vRov from "../../assets/radovi/iskop-rova.mp4";
import pRov from "../../assets/radovi/posteri/iskop-rova.jpg";
import vJama from "../../assets/radovi/okrugla-jama.mp4";
import pJama from "../../assets/radovi/posteri/okrugla-jama.jpg";
import vBunar from "../../assets/radovi/busenje-bunara-2.mp4";
import pBunar from "../../assets/radovi/posteri/busenje-bunara-2.jpg";

const VIDEOS = [
  { src: vRazastiranje, poster: pRazastiranje, tag: "Nasipanje", title: "Razastiranje šljunka ispred kuće" },
  { src: vObelezavanje, poster: pObelezavanje, tag: "Iskop", title: "Obeležavanje temelja ograde laserom" },
  { src: vTemelj, poster: pTemelj, tag: "Iskop", title: "Iskop temelja za ogradu" },
  { src: vBunar, poster: pBunar, tag: "Bunari", title: "Bušenje bunara u dvorištu" },
  { src: vNasipanje, poster: pNasipanje, tag: "Putevi", title: "Nasipanje prilaza — bager i kamion" },
  { src: vKanal, poster: pKanal, tag: "Kanali", title: "Kopanje kanala kroz njivu" },
  { src: vRov, poster: pRov, tag: "Kanali", title: "Uzak i dubok rov" },
  { src: vJama, poster: pJama, tag: "Iskop", title: "Okrugla jama" },
];

/** Jedan snimak: pušta se kad se mišem pređe preko njega, staje kad miš ode.
 *  Na telefonu (nema miša) pušta se dodirom. Staje i kad ode sa ekrana. */
function VideoCard({ item, index }) {
  const wrapRef = useRef(null);
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    const video = videoRef.current;
    if (!el || !video) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setVisible(true);
        else video.pause(); // ne troši procesor dok nije na ekranu
      },
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // hover samo za miš — dodir na telefonu ide preko togglePlay
  const onPointerEnter = (e) => {
    if (e.pointerType !== "mouse") return;
    videoRef.current?.play().catch(() => {});
  };
  const onPointerLeave = (e) => {
    if (e.pointerType !== "mouse") return;
    videoRef.current?.pause();
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <figure
      ref={wrapRef}
      className={`gv-card ${visible ? "is-visible" : ""} ${playing ? "is-playing" : ""}`}
      style={{ transitionDelay: `${(index % 4) * 70}ms` }}
    >
      <div
        className="gv-media"
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
      >
        <video
          ref={videoRef}
          src={item.src}
          poster={item.poster}
          muted
          loop
          playsInline
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onClick={togglePlay}
          aria-label={item.title}
        />
        <button
          type="button"
          className="gv-play"
          onClick={togglePlay}
          aria-label={playing ? "Pauziraj snimak" : "Pusti snimak"}
        >
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <path d="M8 5v14l11-7z" fill="currentColor" />
          </svg>
        </button>
        <span className="gv-tag">{item.tag}</span>
      </div>
      <figcaption>{item.title}</figcaption>
    </figure>
  );
}

function GalleryVideoSection() {
  return (
    <section id="gallery-video-section-container" className="gv">
      <header className="gv-header">
        <span className="gv-eyebrow">Snimci sa terena</span>
        <h2>Pogledajte kako radimo</h2>
        <p>
          Pravi snimci sa naših gradilišta — bez montaže. Pređite mišem preko
          snimka da ga pustite (na telefonu ga dodirnite).
        </p>
      </header>
      <div className="gv-grid">
        {VIDEOS.map((item, i) => (
          <VideoCard key={item.title} item={item} index={i} />
        ))}
      </div>
    </section>
  );
}

export default GalleryVideoSection;
