import SellingMaterialsHeroSection from "../../components/SellingMaterialsHeroSection/SellingMaterialsHeroSection";
import SellingMaterialsCardsSection from "../../components/SellingMaterialsCardsSection/SellingMaterialsCardsSection";
import SellingMaterialsFaq from "../../components/SellingMaterialsFaq/SellingMaterials";
import "./SellingMaterials.css";

function SellingMaterials() {
  return (
    <div id="selling-materials-container">
      <SellingMaterialsHeroSection />
      <SellingMaterialsCardsSection />
      <SellingMaterialsFaq /> 
    </div>
  );
}

export default SellingMaterials;
