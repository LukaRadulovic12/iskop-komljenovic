import BeforeAfterSlider from "./ExcavationOfPoolOurWorkBeforeAndAfterSection2";
import beforeAfterData from "./beforeAfterData";
import "./ExcavationOfPoolOurWorkBeforeAndAfterSection.css";

/**
 * Cela sekcija: naslov + svi slajderi napravljeni iz niza preko .map().
 *
 * Najjednostavnije korišćenje (u App.jsx):
 *   <ExcavationOfPoolOurWorkBeforeAndAfterSection />
 *
 * Sa svojim podešavanjima:
 *   <ExcavationOfPoolOurWorkBeforeAndAfterSection
 *     items={mojeSlike}       // tvoj niz; podrazumevano beforeAfterData.js
 *     title="Naši radovi"
 *     subtitle="Prevuci liniju i uporedi."
 *     autoPlay={true}         // false = bez samostalnog pomeranja
 *     cycle={7}               // sekundi za jedan krug
 *     range={32}              // koliko daleko od sredine ide linija (%)
 *     resumeAfter={2500}      // ms do ponovnog pomeranja; null = nikad
 *     aspectRatio="16 / 9"    // za sve slajdere
 *   />
 */
export default function ExcavationOfPoolOurWorkBeforeAndAfterSection({
  items = beforeAfterData,
  autoPlay = true,
  ...sharedProps
}) {
  return (
    <section className="ba-section">
      <header className="ba-header"></header>

      <div className="ba-grid">
        {items.map((item, index) => (
          <figure className="ba-item" key={item.id ?? index}>
            <BeforeAfterSlider
              autoPlay={autoPlay}
              offset={index * 1.3}
              {...sharedProps}
              {...item}
            />

            {(item.title || item.description) && (
              <figcaption className="ba-caption">
                {item.title && (
                  <h3 className="ba-caption-title">{item.title}</h3>
                )}
                {item.description && (
                  <p className="ba-caption-text">{item.description}</p>
                )}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </section>
  );
}
