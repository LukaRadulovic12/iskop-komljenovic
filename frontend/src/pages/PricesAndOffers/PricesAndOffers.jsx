import "./PricesAndOffers.css";
import HeroSectionPricesAndOffers from "../../components/HeroSectionPricesAndOffers/HeroSectionPricesAndOffers";
import PricesAndOffersJobsByWorkDone from "../../components/JobsByWorkDone/PricesAndOffersJobsByWorkDone";
import PricesAndOffersOffersSection from "../../components/PricesAndOffersOffersSection/PricesAndOffersOffersSection";

function PricesAndOffers() {
  return (
    <>
      <HeroSectionPricesAndOffers />
      <PricesAndOffersJobsByWorkDone />
      <PricesAndOffersOffersSection />
    </>
  );
}

export default PricesAndOffers;
