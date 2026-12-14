import "./FromLandToHouse.css";
import FromLandToHouseHeroSection from "../../components/FromLandToHouseHeroSection/FromLandToHouseHeroSection";
import FromLandToHouseTicker from "../../components/FromLandToHouseTicker/FromLandToHouseTicker";
import FromLandToHouseIntro from "../../components/FromLandToHouseIntro/FromLandToHouseIntro";
import FromLandToHouseProcess from "../../components/FromLandToHouseProcess/FromLandToHouseProcess";
import FromLandToHouseBeforeAfter from "../../components/FromLandToHouseBeforeAfter/FromLandToHouseBeforeAfter";
import FromLandToHouseCitySection from "../../components/FromLandToHouseCitySection/FromLandToHouseCitySection";
import FromLandToHouseMachines from "../../components/FromLandToHouseMachines/FromLandToHouseMachines";
import FromLandToHousePackages from "../../components/FromLandToHousePackages/FromLandToHousePackages";
import FromLandToHouseAnimationSection from "../../components/FromLandToHouseAnimationSection/FromLandToHouseAnimationSection";
import FromLandToHouseChecklist from "../../components/FromLandToHouseChecklist/FromLandToHouseChecklist";
import FromLandToHouseFaq from "../../components/FromLandToHouseFaq/FromLandToHouseFaq";
import FromLandToHouseCta from "../../components/FromLandToHouseCta/FromLandToHouseCta";

/*
 * OD PLACA DO KUĆE
 * 01 3D placevi → traka → 02 jedan izvođač → 03 proces → 04 pre/posle
 * → 05 3D kvart → 06 mehanizacija → 07 paketi → 08 3D presek tla
 * → 09 pre početka → 10 pitanja → 11 sledeći korak
 * Svi tekstovi: src/data/fromLandToHouse.js
 */
function FromLandToHouse() {
  return (
    <main className="flh from-land-to-house-container">
      <FromLandToHouseHeroSection />
      <FromLandToHouseTicker />
      <FromLandToHouseIntro />
      <FromLandToHouseProcess />
      <FromLandToHouseBeforeAfter />
      <FromLandToHouseCitySection />
      <FromLandToHouseMachines />
      <FromLandToHousePackages />
      <FromLandToHouseAnimationSection />
      <FromLandToHouseChecklist />
      <FromLandToHouseFaq />
      <FromLandToHouseCta />
    </main>
  );
}

export default FromLandToHouse;
