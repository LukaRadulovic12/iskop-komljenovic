import { useEffect } from "react";
import PavingTheRoadHeroSection from "../../components/PavingTheRoadHeroSection/PavingTheRoadHeroSection";
import PavingTheRoadMachineryNeeded from "../../components/PavingTheRoadMachineryNeeded/PavingTheRoadMachineryNeeded";
import PavingTheRoadMenu from "../../components/PavingTheRoadMenu/PavingTheRoadMenu";
import "./PavingTheRoad.css";
import MachineryQuestions from "../../components/MachineryPreview/MachineryQuestions";
// nove sekcije (GSAP)
import RoadLayers from "../../components/PavingTheRoadNew/RoadLayers";
import RoadUses from "../../components/PavingTheRoadNew/RoadUses";
import RoadProcess from "../../components/PavingTheRoadNew/RoadProcess";
import RoadCalculator from "../../components/PavingTheRoadNew/RoadCalculator";
import RoadFaq from "../../components/PavingTheRoadNew/RoadFaq";
import { ScrollTrigger } from "../../components/PavingTheRoadNew/gsap";

/*
 * Poglavlja za donju traku — id-jevi moraju da postoje na stranici.
 * (Ranije su id-jevi „usluge“, „proces“, „pitanja“… falili, pa je traka stajala na 1/6.)
 */
const CHAPTERS = [
  { id: "paving-the-road-hero-section-container", label: "Početak" },
  { id: "usluge", label: "Slojevi puta" },
  { id: "proces", label: "Od poziva do ugradnje" },
  { id: "paving-the-road-machinery-needed-container", label: "Potrebna mehanizacija" },
  { id: "kalkulator", label: "Kalkulator materijala" },
  { id: "pitanja", label: "Česta pitanja" },
  { id: "upitnik", label: "Upitnik" },
];

function PavingTheRoad() {
  // kad se fontovi učitaju, visine teksta se promene → preračunaj tačke skrola
  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => alive && ScrollTrigger.refresh());
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="paving-the-road-container">
      <PavingTheRoadHeroSection />
      <RoadLayers /> {/* novo — id="usluge" */}
      <RoadUses /> {/* novo */}
      <RoadProcess /> {/* novo — id="proces" */}
      <PavingTheRoadMenu chapters={CHAPTERS} />
      <PavingTheRoadMachineryNeeded />
      <RoadCalculator /> {/* novo — id="kalkulator" */}
      <RoadFaq /> {/* novo — id="pitanja" */}
      <MachineryQuestions />
    </div>
  );
}

export default PavingTheRoad;
