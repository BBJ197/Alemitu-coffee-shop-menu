import { Link } from "react-router-dom";
import heroImg from "../assets/images/hero.webp";
import CoffeeSteam from "./CoffeeSteam";

export default function Hero() {
  return (
    <section className="hero-section">
      <div className="section-content">
        <div className="hero-details">
          <p className="hero-eyebrow">
            <span className="hero-eyebrow-line" aria-hidden="true" />
            Addisu Gebeya · Addis Ababa
          </p>
          <h1 className="title">
            Ethiopian <em>coffee.</em>
          </h1>
          <p className="description">
            We roast our beans fresh and brew each pot in a traditional jebena.
            Join us at Alemitu for a cup.
          </p>
          <div className="buttons">
            <Link to="/menu" className="button order-now">
              View Menu <span aria-hidden="true">→</span>
            </Link>
            <a href="#contact" className="button contact-us">
              Contact Us
            </a>
          </div>
          <p className="hero-hours">Tue – Sun · 9 AM – 5 PM</p>
        </div>
      </div>
      <div className="hero-scene">
        <div className="hero-photo">
          <img
            src={heroImg}
            width="1402"
            height="1122"
            fetchPriority="high"
            alt="Black clay jebena on a woven stand beside a floral coffee cup and burning incense"
          />
          <CoffeeSteam />
        </div>
      </div>
    </section>
  );
}
