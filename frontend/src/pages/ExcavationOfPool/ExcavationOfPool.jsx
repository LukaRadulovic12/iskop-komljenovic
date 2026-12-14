import "./ExcavationOfPool.css";
import ExcavationOfPoolHeroSection from "../../components/ExcavationOfPoolHeroSection/ExcavationOfPoolHeroSection";
import ExcavationOfPoolHowWeDoItSection from "../../components/ExcavationOfPoolHowWeDoItSection/ExcavationOfPoolHowWeDoItSection";
import ExcavationOfPoolOurWork from "../../components/ExcavationOfPoolOurWork/ExcavationOfPoolOurWork";
import ExcavationOfPoolCTASection from "../../components/ExcavationOfPoolCTASection/ExcavationOfPoolCTASection";

function ExcavationOfPool() {
  return (
    <div className="excavation-of-pool-container">
      <ExcavationOfPoolHeroSection />
      <ExcavationOfPoolOurWork />
      <ExcavationOfPoolCTASection />
      <ExcavationOfPoolHowWeDoItSection />
    </div>
  );
}

export default ExcavationOfPool;
