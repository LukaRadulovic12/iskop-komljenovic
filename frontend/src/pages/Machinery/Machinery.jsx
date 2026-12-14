import "./Machinery.css";
import MachineryQuestions from "../../components/MachineryPreview/MachineryQuestions";
import ExcavatorLoadingTruck from "../../components/ExcavatorLoadingTruck/ExcavatorLoadingTruck";
import MachineryFleetOfExcavators from "../../components/MachineryFleetOfExcavators/MachineryFleetOfExcavators";
import MachineryMachinerySection from "../../components/MachineryMachinerySection/MachineryMachinerySection";

function Machinery() {
  return (
    <>
      <ExcavatorLoadingTruck />
      <MachineryFleetOfExcavators />
      <MachineryMachinerySection />
      <MachineryQuestions />
    </>
  );
}

export default Machinery;
