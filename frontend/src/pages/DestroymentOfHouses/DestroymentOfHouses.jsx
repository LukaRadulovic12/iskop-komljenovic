import "./DestroymentOfHouses.css";
import DestroymentOfHousesFAQ from "../../components/DestroymentOfHousesFAQ/DestroymentOfHousesFAQ";
import DestroymentOfHousesHeroSection from "../../components/DestroymentOfHousesHeroSection/DestroymentOfHousesHeroSection";
import DestroymentOfHousesDestroymentSection from "../../components/DestroymentOfHousesDestroymentSection/DestroymentOfHousesDestroymentSection";
import DestroymentOfHousesPriceEstimator from "../../components/DestroymentOfHousesPriceEstimator/DestroymentOfHousesPriceEstimator";

function DestroymentOfHouses() {
  return (
    <div className="destroyment-of-houses-container">
      <DestroymentOfHousesHeroSection />
      <DestroymentOfHousesDestroymentSection />
      <DestroymentOfHousesPriceEstimator />
      <DestroymentOfHousesFAQ />
    </div>
  );
}

export default DestroymentOfHouses;
