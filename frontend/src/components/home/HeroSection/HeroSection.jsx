import style from "./HeroSection.module.css";
import { FaArrowRight } from "react-icons/fa";
import img from "./../../../assets/img4.png";
import { useNavigate } from "react-router-dom";

const HeroSection = () => {
  const navigate = useNavigate();
  return (
    <div className={style.home}>
      <div className={style.shortenProtectTrack}>
        <ul>
          <li>Shorten</li>
          <li>Protect</li>
          <li>Track</li>
        </ul>
      </div>

      <div className={style.headingContent}>
        <div className={style.head}>
          <h1 className={style.head1}>Shorten your links,</h1>
          <h1 className={style.coloredH1}>unlock insights.</h1>
        </div>
        <p>
          Shorten any link, password protected links, track every click,
          <br className={style.desktopBreak} />
          and earn credit - all in one place start free.
        </p>
      </div>
      <button className={style.getStarted} onClick={() => navigate("/login")}>
        Get started for Free
        <FaArrowRight />
      </button>

      <div className={style.imgBox}>
        <img src={img} className={style.homeimg} alt="" />
      </div>

     
    </div>
  );
};

export default HeroSection;
