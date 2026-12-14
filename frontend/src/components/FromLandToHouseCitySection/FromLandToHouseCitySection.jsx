/*
 * FromLandToHouseCitySection — 05: gradski kvart sa sedam faza gradnje (3D).
 * 3D svet je u cityWorld.js, interfejs u ../FromLandToHouseShared/LotExplorer.jsx,
 * tekstovi faza u src/data/fromLandToHouse.js (CITY_PHASES).
 */
import LotExplorer from "../FromLandToHouseShared/LotExplorer";
import { CITY_PHASES } from "../../data/fromLandToHouse";

// 3D kod (~139 KB izvornog koda) se preuzima tek kad zatreba
const loadWorld = () => import("./cityWorld.js").then((m) => m.createWorld);

const WORLD_OPTIONS = {
  modelUrls: {
    excavator: "/models/excavator.glb",
    truck: "/models/truck.glb",
  },
  cityUrl: "/models/dallas.glb",
};

export default function FromLandToHouseCitySection() {
  return (
    <LotExplorer
      id="u-gradu"
      theme="city"
      chapter="05"
      chapterLabel="U gradu · 7 faza"
      title={["Ceo kvart,", "faza po faza"]}
      lead="Isti posao, gušći grad: od iskolčenja i iskopa uz komšijske zidove do instalacija, betoniranja i useljenja."
      phases={CITY_PHASES}
      loadWorld={loadWorld}
      worldOptions={WORLD_OPTIONS}
      ariaLabel="3D prikaz gradskog kvarta sa sedam placeva u različitim fazama gradnje"
      loadingText="Učitavam grad"
    />
  );
}
