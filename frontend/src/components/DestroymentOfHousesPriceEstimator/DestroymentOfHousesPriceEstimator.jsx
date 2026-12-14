"use client"; // potrebno samo u Next.js (App Router); u Vite/CRA projektu ne smeta

import { useEffect, useRef, useState } from "react";
import {
  PHONE_LABEL,
  PHONE_INTL,
  EMAIL,
  WORK_HOURS,
  WEB3FORMS_KEY,
} from "../../data/contact";

/* =========================================================
   PODEŠAVANJA — samo ovo menjate
   ========================================================= */
const PODESAVANJA = {
  // Dok ovde stoji PRIMER, upit (bez slika) ide preko web3forms ključa iz
  // data/contact.js, kao i ostale forme na sajtu — posetilac slike šalje na Viber.
  // Ako hoćete i slike kroz formu: upišite svoj email (npr. "kontakt@iskopkomljenovic.rs").
  // Posle potvrde, FormSubmit vam pošalje nasumičan kod — upišite ga ovde
  // umesto mejla, da vaša adresa ne stoji javno u kodu sajta.
  formsubmit: "VAS-EMAIL@PRIMER.RS",

  // Telefon u međunarodnom formatu, bez + i bez razmaka (npr. 3816XXXXXXXX)
  telefonMedjunarodni: PHONE_INTL,
  // Kako se broj prikazuje posetiocu
  telefonPrikaz: PHONE_LABEL,
  // Red ispod telefona
  emailIRadnoVreme: `${EMAIL} · ${WORK_HOURS}`,
  // Tekst koji se automatski upiše u WhatsApp poruku
  whatsappTekst: "Zdravo, zanima me procena za rušenje objekta. Šaljem slike:",
};

const MAX_UKUPNO = 9.5 * 1024 * 1024; // FormSubmit prima do 10 MB ukupno po slanju

const SLIKE = [
  { name: "Slika 1 - objekat spolja", label: "1 — OBJEKAT SPOLJA" },
  { name: "Slika 2 - krov", label: "2 — KROV" },
  { name: "Slika 3 - prilaz placu", label: "3 — PRILAZ PLACU" },
];

const TIPOVI = [
  "Porodična kuća",
  "Vikendica / montažni objekat",
  "Pomoćni objekat (garaža, šupa, štala)",
  "Temelji / betonske ploče",
  "Delimično rušenje",
  "Nešto drugo",
];

/* ---------- smanjivanje slike u pregledaču (bez servera) ---------- */
async function smanjiSliku(file, max = 1600, kvalitet = 0.82) {
  if (
    !file ||
    !file.type.startsWith("image/") ||
    typeof createImageBitmap !== "function"
  ) {
    return file;
  }
  try {
    const bmp = await createImageBitmap(file, {
      imageOrientation: "from-image",
    });
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * s);
    canvas.height = Math.round(bmp.height * s);
    canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((res) =>
      canvas.toBlob(res, "image/jpeg", kvalitet),
    );
    if (!blob || blob.size >= file.size) return file;
    const ime = file.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], ime, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}

function KameraIkona() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 34 34"
      fill="none"
      stroke="#171717"
      strokeWidth="2"
      aria-hidden="true"
    >
      <rect x="3" y="8" width="28" height="21" />
      <path d="M11 8l2.5-4h7L23 8" />
      <circle cx="17" cy="18.5" r="5.5" />
    </svg>
  );
}

/* ---------- jedno polje za sliku ---------- */
function SlotZaSliku({ name, label, onPosao }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);

  // oslobađa memoriju stare sličice kad se izabere nova
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  function onChange() {
    const input = inputRef.current;
    const f = input.files && input.files[0];
    setPreview(f ? URL.createObjectURL(f) : null);
    if (!f) return;

    const posao = smanjiSliku(f).then((manja) => {
      if (manja !== f && typeof DataTransfer === "function") {
        try {
          const dt = new DataTransfer();
          dt.items.add(manja);
          input.files = dt.files; // zamenjuje veliku sliku smanjenom
        } catch {
          /* stariji pregledač: šalje se original */
        }
      }
    });
    onPosao(posao);
  }

  return (
    <label className={"pe-slot" + (preview ? " has-img" : "")}>
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept="image/*"
        onChange={onChange}
      />
      {preview ? <img src={preview} alt="" /> : <KameraIkona />}
      <span className="pe-mono pe-tag">{label}</span>
    </label>
  );
}

/* =========================================================
   KOMPONENTA
   ========================================================= */
export default function DestroymentOfHousesPriceEstimator() {
  const formRef = useRef(null);
  const poslovi = useRef(new Set());
  const [poslato, setPoslato] = useState(false);
  const [bezSlika, setBezSlika] = useState(false); // poslato bez slika (web3forms)
  const [nextUrl, setNextUrl] = useState("");
  const [saljem, setSaljem] = useState(false);
  const [status, setStatus] = useState({ tekst: "", greska: false });

  const tel = PODESAVANJA.telefonMedjunarodni;
  const waLink = `https://wa.me/${tel}?text=${encodeURIComponent(PODESAVANJA.whatsappTekst)}`;
  const viberLink = `viber://chat?number=%2B${tel}`;

  useEffect(() => {
    const { protocol, origin, pathname, search } = window.location;
    // posle slanja FormSubmit vraća posetioca ovde, sa ?poslato=1
    if (/^https?:/.test(protocol))
      setNextUrl(`${origin}${pathname}?poslato=1#kontakt`);
    if (new URLSearchParams(search).get("poslato") === "1") setPoslato(true);
  }, []);

  function dodajPosao(p) {
    poslovi.current.add(p);
    p.finally(() => poslovi.current.delete(p));
  }

  function noviZahtev() {
    window.history.replaceState(
      null,
      "",
      window.location.pathname + "#kontakt",
    );
    setPoslato(false);
    setStatus({ tekst: "", greska: false });
  }

  async function onSubmit(e) {
    e.preventDefault();
    const form = formRef.current;
    if (!form.reportValidity()) return;

    // FormSubmit još nije podešen → pošalji tekst preko web3forms (bez slika)
    if (PODESAVANJA.formsubmit.includes("PRIMER")) {
      const fd = new FormData(form);
      const imaSlike = [...form.querySelectorAll('input[type="file"]')].some(
        (i) => i.files && i.files[0],
      );
      setSaljem(true);
      setStatus({ tekst: "Šaljem…", greska: false });
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: `Procena rušenja — ${fd.get("Tip objekta")}, ${fd.get("Lokacija placa")}`,
            from_name: "Sajt — rušenje kuća",
            "Ime i prezime": fd.get("Ime i prezime"),
            Telefon: fd.get("Telefon"),
            "Lokacija placa": fd.get("Lokacija placa"),
            "Tip objekta": fd.get("Tip objekta"),
            "Površina m2": fd.get("Površina m2") || "—",
            Poruka: fd.get("Poruka") || "—",
            Slike: imaSlike
              ? "Posetilac je izabrao slike — zamoljen je da ih pošalje na Viber/WhatsApp."
              : "Nema slika.",
            botcheck: fd.get("_honey") || "",
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) throw new Error("slanje nije uspelo");
        setSaljem(false);
        setStatus({ tekst: "", greska: false });
        setBezSlika(true);
        setPoslato(true);
      } catch {
        setSaljem(false);
        setStatus({
          tekst: `Slanje nije uspelo. Pozovite nas na ${PODESAVANJA.telefonPrikaz} ili pošaljite slike na Viber/WhatsApp.`,
          greska: true,
        });
      }
      return;
    }

    setSaljem(true);
    setStatus({ tekst: "Pripremam slike…", greska: false });
    await Promise.all([...poslovi.current]);

    const ukupno = [...form.querySelectorAll('input[type="file"]')].reduce(
      (sum, i) => sum + (i.files && i.files[0] ? i.files[0].size : 0),
      0,
    );
    if (ukupno > MAX_UKUPNO) {
      setSaljem(false);
      setStatus({
        tekst:
          "Slike su prevelike (max 10 MB ukupno). Izaberite manje ili ih pošaljite na Viber/WhatsApp.",
        greska: true,
      });
      return;
    }

    const fd = new FormData(form);
    form.elements._subject.value = `Procena rušenja — ${fd.get("Tip objekta")}, ${fd.get("Lokacija placa")}`;
    setStatus({ tekst: "Šaljem…", greska: false });
    form.submit(); // obično slanje forme — FormSubmit prosleđuje sve na vaš email, sa slikama
  }

  return (
    <section id="kontakt" className="ik">
      <style>{CSS}</style>
      <div className="pe-wrap">
        {/* LEVA STRANA */}
        <div className="pe-left">
          <span className="pe-mono pe-kicker">[ 07 ] Besplatna procena</span>
          <h2 className="pe-xd pe-h2">
            Pošaljite <span>3</span> slike.
          </h2>
          <p className="pe-lead">
            Na Viber, WhatsApp ili kroz formu. Iz slika dobijate okvirnu cenu, a
            tačnu posle izlaska na teren.
          </p>

          <div className="pe-quick">
            <a
              className="pe-btn pe-btn--orange"
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
            <a className="pe-btn pe-btn--ghost" href={viberLink}>
              Viber
            </a>
          </div>

          <div className="pe-contact">
            <a className="pe-mono pe-phone" href={`tel:+${tel}`}>
              {PODESAVANJA.telefonPrikaz}
            </a>
            <span className="pe-mono pe-small">VIBER · WHATSAPP · POZIV</span>
            <span className="pe-meta">{PODESAVANJA.emailIRadnoVreme}</span>
          </div>
        </div>

        {/* DESNA STRANA: FORMA */}
        <div className="pe-right">
          <div className="pe-card">
            {poslato ? (
              <div className="pe-done">
                <span className="pe-mono pe-label-muted">ZAHTEV PRIMLJEN</span>
                <h3 className="pe-xd">Hvala — stiglo je.</h3>
                {bezSlika ? (
                  <p>
                    Javićemo vam se telefonom. Da bismo brže dali okvirnu
                    cenu, pošaljite slike objekta na{" "}
                    <a href={viberLink}>Viber</a> ili{" "}
                    <a href={waLink} target="_blank" rel="noopener noreferrer">
                      WhatsApp
                    </a>
                    .
                  </p>
                ) : (
                  <p>
                    Pogledaćemo slike i javiti vam se telefonom sa okvirnom
                    procenom. Ako je hitno, slobodno pozovite.
                  </p>
                )}
                <button
                  type="button"
                  className="pe-btn pe-btn--orange pe-shadow"
                  onClick={noviZahtev}
                >
                  Pošalji još jedan zahtev
                </button>
              </div>
            ) : (
              <form
                ref={formRef}
                action={`https://formsubmit.co/${PODESAVANJA.formsubmit}`}
                method="POST"
                encType="multipart/form-data"
                acceptCharset="UTF-8"
                onSubmit={onSubmit}
              >
                <div className="pe-head">
                  <span className="pe-xd pe-card-title">Zahtev za procenu</span>
                  <span className="pe-mono pe-label-muted">
                    BESPLATNO · BEZ OBAVEZE
                  </span>
                </div>

                {/* skrivena podešavanja za FormSubmit */}
                <input
                  type="hidden"
                  name="_subject"
                  defaultValue="Nova procena — rušenje objekta"
                />
                <input type="hidden" name="_template" value="table" readOnly />
                {nextUrl && (
                  <input type="hidden" name="_next" value={nextUrl} readOnly />
                )}
                <input
                  className="pe-hp"
                  type="text"
                  name="_honey"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                <div className="pe-grid">
                  <label className="pe-f">
                    <span className="pe-mono">IME I PREZIME</span>
                    <input
                      className="pe-in"
                      type="text"
                      name="Ime i prezime"
                      autoComplete="name"
                      required
                    />
                  </label>
                  <label className="pe-f">
                    <span className="pe-mono">TELEFON</span>
                    <input
                      className="pe-in"
                      type="tel"
                      name="Telefon"
                      autoComplete="tel"
                      inputMode="tel"
                      required
                    />
                  </label>
                  <label className="pe-f pe-f--full">
                    <span className="pe-mono">LOKACIJA PLACA</span>
                    <input
                      className="pe-in"
                      type="text"
                      name="Lokacija placa"
                      placeholder="Mesto, ulica"
                      required
                    />
                  </label>
                  <label className="pe-f">
                    <span className="pe-mono">TIP OBJEKTA</span>
                    <select
                      className="pe-in"
                      name="Tip objekta"
                      defaultValue={TIPOVI[0]}
                    >
                      {TIPOVI.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  <label className="pe-f">
                    <span className="pe-mono">
                      POVRŠINA (m²) <em>— okvirno</em>
                    </span>
                    <input
                      className="pe-in"
                      type="number"
                      name="Površina m2"
                      min="1"
                      inputMode="numeric"
                      placeholder="npr. 120"
                    />
                  </label>

                  <div
                    className="pe-photos"
                    role="group"
                    aria-label="Slike objekta"
                  >
                    {SLIKE.map((s) => (
                      <SlotZaSliku
                        key={s.name}
                        name={s.name}
                        label={s.label}
                        onPosao={dodajPosao}
                      />
                    ))}
                  </div>

                  <label className="pe-f pe-f--full">
                    <span className="pe-mono">
                      PORUKA <em>— nije obavezno</em>
                    </span>
                    <textarea
                      className="pe-in"
                      name="Poruka"
                      rows={3}
                      placeholder="Ima li podrum, kakav je prilaz za kamion, kad bi trebalo da se radi…"
                    />
                  </label>
                </div>

                <button
                  className="pe-btn pe-btn--orange pe-shadow pe-submit"
                  type="submit"
                  disabled={saljem}
                >
                  {saljem ? "Šaljem…" : "Pošaljite na procenu"}
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                    stroke="#171717"
                    strokeWidth="2.4"
                    aria-hidden="true"
                  >
                    <path d="M2 9h13M10 4l5 5-5 5" />
                  </svg>
                </button>
                <div
                  className={
                    "pe-mono pe-status" + (status.greska ? " err" : "")
                  }
                  role="status"
                  aria-live="polite"
                >
                  {status.tekst}
                </div>
                <p className="pe-mono pe-note">
                  Procena je besplatna i ne obavezuje vas ni na šta.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   STIL (sve klase počinju sa pe- da se ne sudaraju sa sajtom)
   Fontovi: Archivo + JetBrains Mono sa Google Fonts
   ========================================================= */
// Prefiks pe- (price estimator). Ranije je bio ik-, isti kao u 3D sekciji
// stranice „Od placa do kuće“, pa su se stilovi te dve komponente mešali.
const CSS = `
.ik{--ink:#171717;--paper:#e8e6df;--field:#f4f1ea;--orange:#ffcc00;--muted-d:#a2a19c;--muted-l:#51504f;
  background:var(--ink);color:var(--paper);font-family:'Archivo',system-ui,sans-serif;box-sizing:border-box}
.ik *,.ik *::before,.ik *::after{box-sizing:border-box}
.pe-wrap{max-width:1360px;margin:0 auto;padding:clamp(72px,9vw,128px) clamp(20px,4vw,40px);display:flex;flex-wrap:wrap;gap:64px 80px;align-items:flex-start}
.pe-left{flex:1 1 440px;min-width:0}
.pe-right{flex:1 1 480px;min-width:0;max-width:640px}
.pe-mono{font-family:'JetBrains Mono',ui-monospace,monospace}
.pe-xd{font-family:'Archivo',system-ui,sans-serif;font-stretch:125%;font-weight:900;text-transform:uppercase;letter-spacing:-.02em}
.pe-kicker{font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:var(--muted-d)}
.pe-h2{margin:18px 0 0;font-size:clamp(42px,6vw,96px);line-height:.88}
.pe-h2 span{color:var(--orange)}
.pe-lead{margin:28px 0 0;font-size:clamp(17px,1.5vw,20px);line-height:1.5;color:var(--muted-d);max-width:520px}
.pe-quick{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}
.pe-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:16px 22px;border:2px solid var(--ink);font:800 16px 'Archivo',system-ui,sans-serif;text-decoration:none;cursor:pointer;transition:transform .15s}
.pe-btn:hover:not(:disabled){transform:translate(-2px,-2px)}
.pe-btn:disabled{opacity:.7;cursor:progress}
.pe-btn--orange{background:var(--orange);color:var(--ink);box-shadow:4px 4px 0 var(--paper)}
.pe-btn--ghost{background:transparent;color:var(--paper);border-color:var(--paper)}
.pe-shadow{box-shadow:4px 4px 0 var(--ink)}
.pe-submit{margin-top:24px;width:100%;font-size:17px;padding:18px 22px}
.pe-contact{margin-top:48px;border-top:2px solid #454544;padding-top:24px;display:flex;flex-direction:column;gap:10px}
.pe-phone{color:var(--orange);font-size:clamp(24px,2.6vw,36px);font-weight:700;text-decoration:none}
.pe-small{font-size:13px;letter-spacing:1px;color:var(--muted-d)}
.pe-meta{font-size:16px;margin-top:6px}
.pe-card{background:var(--paper);color:var(--ink);padding:clamp(22px,3vw,40px);box-shadow:12px 12px 0 var(--orange)}
.pe-card-title{font-size:clamp(20px,2vw,26px)}
.pe-label-muted{font-size:11px;letter-spacing:1px;color:var(--muted-l)}
.pe-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;border-bottom:2px solid var(--ink);padding-bottom:14px}
.pe-grid{display:flex;flex-wrap:wrap;gap:18px 16px;margin-top:24px}
.pe-f{flex:1 1 220px;min-width:0;display:block}
.pe-f--full{flex-basis:100%}
.pe-f>span{font-size:12px;letter-spacing:1px}
.pe-f>span em{font-style:normal;color:var(--muted-l)}
.pe-in{width:100%;margin-top:8px;padding:14px;border:2px solid var(--ink);background:var(--field);font:500 16px 'Archivo',system-ui,sans-serif;color:var(--ink);border-radius:0;-webkit-appearance:none;appearance:none}
.pe-in:focus{outline:3px solid var(--orange);outline-offset:0}
textarea.pe-in{resize:vertical;min-height:96px}
.pe-photos{flex-basis:100%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.pe-slot{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;aspect-ratio:4/3;border:2px dashed var(--ink);background:var(--field);cursor:pointer;overflow:hidden;text-align:center;padding:8px}
.pe-slot:focus-within{outline:3px solid var(--orange)}
.pe-slot input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%;z-index:2}
.pe-slot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
.pe-tag{position:relative;font-size:11px;letter-spacing:.8px;line-height:1.3}
.pe-slot.has-img .pe-tag{position:absolute;left:0;right:0;bottom:0;background:var(--ink);color:var(--paper);padding:5px 6px}
.pe-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;overflow:hidden}
.pe-status{min-height:20px;margin-top:14px;font-size:13px}
.pe-status.err{color:#8b3a22;font-weight:700}
.pe-note{margin:10px 0 0;font-size:12px;color:var(--muted-l)}
.pe-done h3{margin:10px 0 0;font-size:clamp(26px,3vw,38px);line-height:.95}
.pe-done p{margin:14px 0 22px;font-size:17px;line-height:1.5;color:var(--muted-l)}
@media (max-width:560px){
  .pe-photos{grid-template-columns:1fr 1fr}
  .pe-photos .pe-slot:last-child{grid-column:1/-1;aspect-ratio:8/3}
}
`;
