import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import "./HeroSectionAboutUsPage.css";

const Spline = lazy(() => import("@splinetool/react-spline"));

const SCENE_URL =
  "https://prod.spline.design/HdS5qqCqEV4rP-Cs/scene.splinecode";

function HeroSectionAboutUsPage() {
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Pokreće preuzimanje 3D scene odmah pri učitavanju komponente
    const link = document.createElement("link");
    link.rel = "preload";
    link.href = SCENE_URL;
    link.as = "fetch";
    link.crossOrigin = "anonymous";
    document.head.appendChild(link);

    // Spline postoji samo dok je hero na ekranu.
    // Kad odeš niže, scena se potpuno ugasi i oslobodi grafičku za bagera.
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0 },
    );
    if (containerRef.current) observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      if (document.head.contains(link)) document.head.removeChild(link);
    };
  }, []);

  return (
    <div id="hero-section-about-us-page-container" ref={containerRef}>
      <h1>UPOZNAJTE BOLJE NAŠE POSLOVANJE I NAŠU FIRMU</h1>
      <div id="spline-container">
        <Suspense fallback={<div className="spline-placeholder" />}>
          {isVisible && <Spline scene={SCENE_URL} />}
        </Suspense>
      </div>
    </div>
  );
}

export default HeroSectionAboutUsPage;