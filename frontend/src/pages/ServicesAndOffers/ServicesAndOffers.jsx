import "./ServicesAndOffers.css";
import ServicesAndOffersAnimation from "../../components/ServicesAndOffersAnimation/ServicesAndOffersAnimation";
import HeroSectionServicesAndOffers from "../../components/HeroSectionServicesAndOffers/HeroSectionServicesAndOffers";
import ServicesAndOffersCards from "../../components/ServicesAndOffers/ServicesAndOffersCards";
import ContactForm from "../../components/ContactForm/ContactForm";

function ServicesAndOffers() {
  return (
    <div className="services-and-offers-container">
      <HeroSectionServicesAndOffers />
      <ContactForm />
      <ServicesAndOffersCards />
      <ServicesAndOffersCards />
      <ServicesAndOffersAnimation />
    </div>
  );
}

export default ServicesAndOffers;
