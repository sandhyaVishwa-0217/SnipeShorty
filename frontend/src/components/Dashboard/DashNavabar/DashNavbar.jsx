import { FaLink } from "react-icons/fa";
import style from "./DashNavbar.module.css";

const DashNavbar = ({ stats, onConvertClick,userInitial }) => {
  return (
    <div className={style.topbar}>
      <div className={style.ShipeShorty}>
        <span className={style.LinkyIcon}>
          <FaLink />
        </span>
        <h1>
          <span className={style.Shipe}>Snipe</span>Shorty
        </h1>
      </div>

      <div className={style.sidebar_user}>
        <div className={style.sidebar_avatar}>{userInitial}</div>
      </div>

      <div className={style.dashboard_nav_list}>
        <span className={`${style.pill} ${style.credit}`}>
          Credits: {stats.credit}
        </span>
        <span className={`${style.pill} ${style.giftpoint}`}>
          Gift Pts: {stats.giftPoint}
        </span>
        <button
          onClick={onConvertClick}
          className={`${style.btn} ${style.ConvertzGiftBtn}`}
        >
          Convert GiftPts
        </button>
      </div>
      
    </div>
  );
};

export default DashNavbar;
