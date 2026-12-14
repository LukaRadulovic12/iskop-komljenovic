import "./Gallery.css";
import GalleryHeroSection from "../../components/GalleryHeroSection/GalleryHeroSection";
import GallerySection from "../../components/Gallery/Gallery";
import GalleryVideoSection from "../../components/GalleryVideoSection/GalleryVideoSection";

function Gallery() {
  return (
    <>
      <GalleryHeroSection />
      <GallerySection />
      <GalleryVideoSection />
    </>
  );
}

export default Gallery;
