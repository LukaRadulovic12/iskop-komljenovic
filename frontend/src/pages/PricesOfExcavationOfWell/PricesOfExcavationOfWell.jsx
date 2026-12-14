import {
  WellPriceHero,
  WellPriceTable,
  WellPriceCalculator,
  WellPriceExample,
  WellPriceFactors,
  WellPriceFaq,
  WellPriceCta,
} from "../../components/WellPrice/WellPrice";

/* Cena iskopa bunara — /cena-iskopa-bunara
   Cene se upisuju u src/data/wellPrices.js */
function PricesOfExcavationOfWell() {
  return (
    <main className="prices-of-excavation-of-well-container">
      <WellPriceHero />
      <WellPriceTable />
      <WellPriceCalculator />
      <WellPriceExample />
      <WellPriceFactors />
      <WellPriceFaq />
      <WellPriceCta />
    </main>
  );
}

export default PricesOfExcavationOfWell;
