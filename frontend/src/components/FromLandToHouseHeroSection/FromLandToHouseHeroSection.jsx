/*
 * FromLandToHouseHeroSection — 01: pet placeva u pet faza zemljanih radova (3D).
 * 3D svet je u heroWorld.js, interfejs u ../FromLandToHouseShared/LotExplorer.jsx,
 * tekstovi faza u src/data/fromLandToHouse.js (LOT_PHASES).
 */
import LotExplorer from "../FromLandToHouseShared/LotExplorer";
import { LOT_PHASES } from "../../data/fromLandToHouse";

// 3D kod (~118 KB izvornog koda) se preuzima tek kad zatreba
const loadWorld = () => import("./heroWorld.js").then((m) => m.createWorld);

const WORLD_OPTIONS = {
  modelUrls: {
    excavator: "/models/excavator.glb",
    truck: "/models/truck.glb",
    hall: "/models/hall.glb",
    house: "/models/house.glb",
  },
};

export default function FromLandToHouseHeroSection() {
  return (
    <LotExplorer
      id="na-placu"
      as="h1"
      theme="day"
      chapter="01"
      chapterLabel="Na placu · 5 faza"
      title={["Od placa", "do kuće"]}
      lead="Sve faze zemljanih radova na jednom mestu: iskolčenje, iskop temelja, odvoz zemlje, nivelacija i uređenje dvorišta — jedna ekipa, sopstvene mašine."
      phases={LOT_PHASES}
      loadWorld={loadWorld}
      worldOptions={WORLD_OPTIONS}
      ariaLabel="3D prikaz pet placeva u različitim fazama zemljanih radova"
      loadingText="Učitavam mašine"
    />
  );
}
