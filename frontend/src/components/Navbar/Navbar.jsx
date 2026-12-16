import React, { useState } from "react";
import style from "./Navbar.module.css";
import { useNavigate } from "react-router-dom";
import { TiThMenu } from "react-icons/ti";
import { IoClose } from "react-icons/io5";

const Navbar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const scrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);

    if (section) {
      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }

    setMenuOpen(false);
  };

  const handleNavigate = () => {
    navigate("/login");
    setMenuOpen(false);
  };

  return (
    <div
      className={`${style.Navbar} ${menuOpen ? style.NavbarOpen : ""}`}
    >
      <div className={style.LogoContainer}>
        <span className={style.logoName}>Snipe</span>
        <span>Shorty</span>
      </div>

      <div className={style.navlinks}>
        <ul className={style.navul}>
          <li onClick={() => scrollToSection("features")}>Features</li>
          <li onClick={() => scrollToSection("steps")}>How to start</li>
          <li onClick={() => scrollToSection("credit-system")}>
            Credits Pricing
          </li>
        </ul>
      </div>

      <button className={style.GetStartedFree} onClick={handleNavigate}>
        Get Started Free
      </button>

      <button
        className={style.menu}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
      >
        {menuOpen ? <IoClose size={25} /> : <TiThMenu size={25} />}
      </button>

      {menuOpen && (
        <div className={style.mobileMenu}>
          <ul>
            <li onClick={() => scrollToSection("features")}>Features</li>

            <li onClick={() => scrollToSection("steps")}>How to start</li>

            <li onClick={() => scrollToSection("credit-system")}>
              Credits Pricing
            </li>
          </ul>

          <button
            className={style.mobileGetStarted}
            onClick={handleNavigate}
          >
            Get Started Free
          </button>
        </div>
      )}
    </div>
  );
};

export default Navbar;