import "./PriceOfExcavationOfFundation.css";
import PriceOfExcavationOfFundationHeroSection from "../../components/PriceOfExcavationOfFundationHeroSection/PriceOfExcavationOfFundationHeroSection";
import PriceOfExcavationOfFundationImagePreviewSection from "../../components/PriceOfExcavationOfFundationImagePreviewSection/PriceOfExcavationOfFundationImagePreviewSection";
import PricesOfExcavationOfFundationCalculator from "../../components/PricesOfExcavationOfFundationCalculator/PricesOfExcavationOfFundationCalculator";
import PricesOfExcavationOfFundationPricesSection from "../../components/PricesOfExcavationOfFundationPricesSection/PricesOfExcavationOfFundationPricesSection";
import {
  ArticleSummary,
  ArticlePricingMethods,
  ArticleExample,
  ArticleFactors,
  ArticleExtras,
  ArticleTips,
  ArticleFaq,
} from "../../components/PriceOfExcavationOfFundationContent/PriceOfExcavationOfFundationContent";

function PriceOfExcavationOfFundation() {
  return (
    <div className="price-of-excavation-of-fundation-container">
      <PriceOfExcavationOfFundationHeroSection />
      <PriceOfExcavationOfFundationImagePreviewSection />
      <ArticleSummary />
      <ArticlePricingMethods />
      <PricesOfExcavationOfFundationPricesSection />
      <ArticleExample />
      <ArticleFactors />
      <ArticleExtras />
      <ArticleTips />
      <PricesOfExcavationOfFundationCalculator />
      <ArticleFaq />
    </div>
  );
}

export default PriceOfExcavationOfFundation;
