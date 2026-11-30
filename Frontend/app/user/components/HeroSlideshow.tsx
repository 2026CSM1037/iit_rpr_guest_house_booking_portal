"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PortalText } from "../PortalText";

const slides = [
  { image: "https://files.yappe.in/place/full/iit-ropar-guest-house-6381511.webp", alt: "IIT Ropar Guest House campus view" },
  { image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=2000&q=85", alt: "Comfortable hotel accommodation" },
  { image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=2000&q=85", alt: "Guest room with comfortable furnishings" },
  { image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2000&q=85", alt: "Welcoming modern lounge interior" },
];

export default function HeroSlideshow() {
  const [active, setActive] = useState(0);
  // Slides are only mounted once they are current or up next, so we never download all 4 large photos at once.
  const [loaded, setLoaded] = useState<number[]>([0, 1]);

  useEffect(() => {
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 5500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const upNext = (active + 1) % slides.length;
    setLoaded((prev) => Array.from(new Set([...prev, active, upNext])));
  }, [active]);

  const previous = () => setActive((current) => (current - 1 + slides.length) % slides.length);
  const next = () => setActive((current) => (current + 1) % slides.length);

  return (
    <section className="hero" aria-label={slides[active].alt}>
      <div className="hero-image-placeholder">
        {slides.map((slide, index) =>
          loaded.includes(index) ? (
            <div
              key={slide.image}
              className={`hero-slide${active === index ? " is-active" : ""}`}
              style={{ backgroundImage: `url("${slide.image}")` }}
              role="img"
              aria-label={slide.alt}
              aria-hidden={active !== index}
            />
          ) : null
        )}
        <div className="hero-overlay" key={active}>
          <span className="hero-eyebrow"><PortalText id="hero.eyebrow" /></span>
          <h1><PortalText id="hero.title" /></h1>
          <h2><PortalText id="hero.subtitle" /></h2>
          <p><PortalText id="hero.description" /></p>
          <Link href="/user/book" className="primary-button hero-button"><span aria-hidden="true">▣</span> <PortalText id="nav.book" /> <span aria-hidden="true">→</span></Link>
        </div>
        <button type="button" className="hero-arrow hero-prev" onClick={previous} aria-label="Previous photo">‹</button>
        <button type="button" className="hero-arrow hero-next" onClick={next} aria-label="Next photo">›</button>
        <div className="hero-slide-controls" aria-label="Choose photo">
          {slides.map((slide, index) => <button key={slide.image} type="button" aria-label={`Show photo ${index + 1}`} aria-current={active === index ? "true" : undefined} className={active === index ? "active" : ""} onClick={() => setActive(index)} />)}
        </div>
        <span className="hero-photo-count">{String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
      </div>
    </section>
  );
}
