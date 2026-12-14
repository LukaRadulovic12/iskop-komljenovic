import "./MachineryFleetOfExcavators.css";
import BackgroundImage from "../../assets/radovi/mini-bager-cekic-beton.jpg?w=1920&format=webp";

function MachineryFleetOfExcavators() {
  return (
    <div id="machinery-fleet-of-excavators-container">
      <div id="machinery-fleet-of-excavators-text-container">
        <h1>MEHANIZACIJA: FLOTA BAGERA SPREMNA ZA SVE VRSTE POSLOVA</h1>
      </div>
      <div id="machinery-fleet-of-excavators-background-image-container">
        <img src={BackgroundImage} alt="" />
      </div>
      <div id="machinery-fleet-of-excavators-background-overlay-container"></div>
    </div>
  );
}

export default MachineryFleetOfExcavators;
