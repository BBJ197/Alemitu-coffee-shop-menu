import { Link } from "react-router-dom";
import heroImg from "../assets/images/hero.webp";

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
        <div className="hero-image-wrapper">
          <div className="hero-float">
            <img
              src={heroImg}
              width="1200"
              height="859"
              alt="Traditional Ethiopian jebena coffee pot beside a painted cup with a splash of coffee, surrounded by coffee beans and spices"
              className="hero-image"
            />
            <span className="hero-ripple" aria-hidden="true" />
            <span className="hero-ripple hero-ripple-2" aria-hidden="true" />
            <span className="hero-ripple hero-ripple-3" aria-hidden="true" />
            <span className="hero-steam hero-steam-1" aria-hidden="true" />
            <span className="hero-steam hero-steam-2" aria-hidden="true" />
            <span className="hero-steam hero-steam-3" aria-hidden="true" />
            <span className="hero-steam hero-steam-4" aria-hidden="true" />
            <span className="hero-steam hero-steam-5" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
