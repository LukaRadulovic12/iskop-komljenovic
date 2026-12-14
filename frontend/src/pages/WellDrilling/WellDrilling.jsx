import WellDrillingHeroSection from "../../components/WellDrillingHeroSection/WellDrillingHeroSection";
import WellDrillingOurWork from "../../components/WellDrillingOurWork/WellDrillingOurWork";
import WellDrillingOurServices from "../../components/WellDrillingOurServices/WellDrillingOurServices";
import "./WellDrilling.css";

function WellDrilling() {
  return <div className="well-drilling-container">
    <WellDrillingHeroSection />
    <WellDrillingOurServices />
    <WellDrillingOurWork />
  </div>;
}

export default WellDrilling;
