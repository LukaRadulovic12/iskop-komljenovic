// Bušenje bunara — tvoja stranica (u izradi); Kako se kopa bunar — vodič za Google
import { lazy, Suspense } from "react";
import HeroSection from "./components/heroSection/HeroSection";

const PriceOfExcavationOfWell = lazy(
  () => import("./pages/PricesOfExcavationOfWell/PricesOfExcavationOfWell"),
);
import OurServices from "./components/ourServices/OurServices";
import WhyWorkWithUs from "./components/whyWorkWithUs/WhyWorkWithUs";
import OurProjects from "./components/ourProjects/OurProjects";
import Footer from "./components/footer/Footer";
import { Routes, Route } from "react-router-dom";
// sekcije početne (crno-žuti dizajn, zajednički stil u HomeShared/)
import HomeCalculator from "./components/HomeCalculator/HomeCalculator";
import HomePriceFinder from "./components/HomePriceFinder/HomePriceFinder";
import HomeAccessCheck from "./components/HomeAccessCheck/HomeAccessCheck";
import HomeServiceArea from "./components/HomeServiceArea/HomeServiceArea";
import HomeFaq from "./components/HomeFaq/HomeFaq";
import HomeQuickQuote from "./components/HomeQuickQuote/HomeQuickQuote";

/*
 * Ostale stranice se učitavaju tek kad se otvore — svaka ima svoj JS i CSS fajl,
 * pa početna (i svaka druga stranica) ne skida ceo sajt odjednom.
 * Zato CSS jedne stranice NE SME da zavisi od CSS-a druge:
 * globalna pravila idu samo u src/index.css.
 */
// 3D bager (three.js + excavator.glb) — učitava se samo kad se otvori početna,
// a ne na svakoj stranici kao ranije (modul na učitavanju odmah kreće da skida model).
const ExcavatorExplode = lazy(() => import("./components/ExcavatorExplode"));

const AboutUs = lazy(() => import("./pages/aboutUs/AboutUs"));
const Gallery = lazy(() => import("./pages/gallery/Gallery"));
const PricesAndOffers = lazy(
  () => import("./pages/PricesAndOffers/PricesAndOffers"),
);
const Machinery = lazy(() => import("./pages/Machinery/Machinery"));
const ServicesAndOffers = lazy(
  () => import("./pages/ServicesAndOffers/ServicesAndOffers"),
);
const Contact = lazy(() => import("./pages/Contact/Contact"));
const SellingMaterials = lazy(
  () => import("./pages/SellingMaterials/SellingMaterials"),
);
const Refference = lazy(() => import("./pages/Refference/Refference"));
const GroundWork = lazy(() => import("./pages/GroundWork/GroundWork"));
const PriceOfExcavationOfFundation = lazy(
  () =>
    import("./pages/PriceOfExcavationOfFundation/PriceOfExcavationOfFundation"),
);
const FromLandToHouse = lazy(
  () => import("./pages/FromLandToHouse/FromLandToHouse"),
);
const DestroymentOfHouses = lazy(
  () => import("./pages/DestroymentOfHouses/DestroymentOfHouses"),
);
const ExcavationOfPool = lazy(
  () => import("./pages/ExcavationOfPool/ExcavationOfPool"),
);
const PavingTheRoad = lazy(() => import("./pages/PavingTheRoad/PavingTheRoad"));
const ConcreteBreaking = lazy(
  () => import("./pages/ConcreteBreaking/ConcreteBreaking"),
);
// Bušenje bunara — tvoja stranica (u izradi); Kako se kopa bunar — vodič za Google
const WellDrilling = lazy(() => import("./pages/WellDrilling/WellDrilling"));
const WellGuide = lazy(() => import("./pages/WellGuide/WellGuide"));
const NotFound = lazy(() => import("./pages/NotFound/NotFound"));

function Home() {
  return (
    <>
      <HeroSection />
      <OurServices />
      <HomeCalculator /> {/* interaktivno: kubikaža i ture kamiona */}
      <HomePriceFinder /> {/* interaktivno: od čega zavisi cena */}
      <WhyWorkWithUs />
      <HomeAccessCheck /> {/* interaktivno: da li mašina prolazi kroz kapiju */}
      <HomeServiceArea />
      <OurProjects />
      <HomeFaq />
      <HomeQuickQuote /> {/* interaktivno: id="kontakt" — upit preko WhatsApp/Viber/SMS */}
      {/* 3D bager — dok se učita, drži visinu da se strana ne pomera */}
      <Suspense fallback={<div style={{ height: "800vh", background: "#0b0b0c" }} aria-hidden="true" />}>
        <ExcavatorExplode />
      </Suspense>
    </>
  );
}

// Dok se stranica učitava, drži mesto da footer/navigacija ne skaču
function PageFallback() {
  return <div style={{ minHeight: "100vh" }} aria-busy="true" />;
}

function App() {
  return (
    <>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/o-nama" element={<AboutUs />} />
          <Route path="/" element={<Home />} />
          <Route
            path="/cena-iskopa-bunara"
            element={<PriceOfExcavationOfWell />}
          />
          <Route path="/galerija" element={<Gallery />} />
          <Route path="/cenovnik-i-ponude" element={<PricesAndOffers />} />
          <Route path="/mehanizacija" element={<Machinery />} />
          <Route path="/usluge-i-ponude" element={<ServicesAndOffers />} />
          <Route path="/kontakt" element={<Contact />} />
          <Route path="/prodaja-materijala" element={<SellingMaterials />} />
          <Route path="/reference" element={<Refference />} />
          <Route path="/zemljani-radovi" element={<GroundWork />} />
          <Route
            path="/cena-iskopa-temelja"
            element={<PriceOfExcavationOfFundation />}
          />
          <Route path="/iskop-bazena" element={<ExcavationOfPool />} />
          <Route path="/od-placa-do-kuce" element={<FromLandToHouse />} />
          <Route path="/rusenje-kuca" element={<DestroymentOfHouses />} />
          <Route path="/lupanje-betona" element={<ConcreteBreaking />} />
          <Route path="/nasipanje-puta" element={<PavingTheRoad />} />
          <Route path="/busenje-bunara" element={<WellDrilling />} />
          <Route path="/kako-se-kopa-bunar" element={<WellGuide />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      {/* footer je isti na svim stranicama */}
      <Footer />
    </>
  );
}

export default App;
