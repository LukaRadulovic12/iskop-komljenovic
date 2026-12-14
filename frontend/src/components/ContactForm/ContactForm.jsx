import { useState } from "react";
import "./ContactForm.css";
import { PHONE, PHONE_LABEL, WEB3FORMS_KEY } from "../../data/contact";

// Ključ dobiješ besplatno na web3forms.com (upišeš email vlasnika → stigne ti ključ na mejl).
// Ovaj ključ SME da bude javan u kodu – on samo šalje upite na tvoj mejl.
const ACCESS_KEY = WEB3FORMS_KEY;
const TELEFON = PHONE_LABEL;

const USLUGE = [
  "Iskop temelja",
  "Kanali i priključci",
  "Rušenje objekata",
  "Ravnanje terena",
  "Bušenje bunara",
  "Odvoz zemlje i šuta",
  "Pesak i šljunak",
];

function ContactForm() {
  const [status, setStatus] = useState(""); // "" | "slanje" | "uspeh" | "greska"
  const [usluga, setUsluga] = useState(USLUGE[0]);

  async function posalji(e) {
    e.preventDefault();
    setStatus("slanje");
    const data = new FormData(e.target);
    data.append("access_key", ACCESS_KEY);
    data.append("subject", `🚜 Novi upit: ${usluga}`);
    data.append("from_name", "Sajt Iskop Komljenović");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: data,
      });
      const json = await res.json();
      if (json.success) {
        setStatus("uspeh");
        e.target.reset();
        setUsluga(USLUGE[0]);
      } else setStatus("greska");
    } catch {
      setStatus("greska");
    }
  }

  return (
    <section className="kf">
      <div className="kf-traka" aria-hidden="true" />

      <div className="kf-telo">
        {/* LEVO: poziv na akciju */}
        <div className="kf-info">
          <span className="kf-oznaka">Besplatna procena</span>
          <h2 className="kf-naslov">
            Zatražite ponudu <span>za 2 minuta</span>
          </h2>
          <p className="kf-podnaslov">
            Opišite posao, a mi vas zovemo sa cenom i terminom. Izlazak na teren
            u celom Beogradu.
          </p>
          <ul className="kf-prednosti">
            <li>Odgovor isti dan</li>
            <li>Bageri i kamioni na jednom mestu</li>
            <li>Od 2005. godine</li>
          </ul>
          <a className="kf-poziv" href={`tel:${PHONE}`}>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
            </svg>
            <span>
              <small>Ili odmah pozovite</small>
              {TELEFON}
            </span>
          </a>
        </div>

        {/* DESNO: forma */}
        <div className="kf-kartica">
          {status === "uspeh" ? (
            <div className="kf-uspeh" role="status">
              <div className="kf-uspeh-ikona" aria-hidden="true">
                ✓
              </div>
              <h3>Upit je poslat!</h3>
              <p>Javljamo vam se uskoro na broj koji ste ostavili.</p>
              <button
                type="button"
                className="kf-dugme"
                onClick={() => setStatus("")}
              >
                Pošalji novi upit
              </button>
            </div>
          ) : (
            <form onSubmit={posalji} className="kf-forma">
              <fieldset className="kf-usluge">
                <legend>Šta vam treba?</legend>
                <div className="kf-cipovi">
                  {USLUGE.map((u) => (
                    <label
                      key={u}
                      className={`kf-cip ${usluga === u ? "aktivan" : ""}`}
                    >
                      <input
                        type="radio"
                        name="Usluga"
                        value={u}
                        checked={usluga === u}
                        onChange={() => setUsluga(u)}
                      />
                      {u}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="kf-red">
                <div className="kf-polje">
                  <input
                    id="kf-ime"
                    name="Ime"
                    placeholder=" "
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                  />
                  <label htmlFor="kf-ime">Ime i prezime</label>
                </div>
                <div className="kf-polje">
                  <input
                    id="kf-tel"
                    name="Telefon"
                    type="tel"
                    placeholder=" "
                    required
                    minLength={8}
                    maxLength={20}
                    autoComplete="tel"
                  />
                  <label htmlFor="kf-tel">Telefon</label>
                </div>
              </div>

              <div className="kf-polje">
                <input
                  id="kf-lok"
                  name="Lokacija"
                  placeholder=" "
                  maxLength={120}
                />
                <label htmlFor="kf-lok">Lokacija (npr. Zemun, Batajnica)</label>
              </div>

              <div className="kf-polje">
                <textarea
                  id="kf-opis"
                  name="Opis"
                  placeholder=" "
                  rows={4}
                  maxLength={1500}
                />
                <label htmlFor="kf-opis">
                  Opis posla – dimenzije, rok, pristup placu…
                </label>
              </div>

              {/* Zaštita od botova (honeypot) – ljudi ovo ne vide */}
              <input
                type="checkbox"
                name="botcheck"
                className="kf-hp"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              {status === "greska" && (
                <p className="kf-greska" role="alert">
                  Slanje nije uspelo. Pokušajte ponovo ili nas pozovite.
                </p>
              )}

              <button
                type="submit"
                className="kf-dugme"
                disabled={status === "slanje"}
              >
                {status === "slanje" ? (
                  <span className="kf-spiner" aria-hidden="true" />
                ) : null}
                {status === "slanje" ? "Šaljem…" : "Pošalji upit"}
                {status !== "slanje" && (
                  <span className="kf-strelica" aria-hidden="true">
                    →
                  </span>
                )}
              </button>
              <p className="kf-napomena">
                Vaši podaci služe samo da vas kontaktiramo.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export default ContactForm;
