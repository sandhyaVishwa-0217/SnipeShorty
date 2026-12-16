import React from 'react'
import style from "./FeatureSection.module.css"
import { FaChartBar } from "react-icons/fa";
import { FaLock } from "react-icons/fa";
import { BsCreditCard2BackFill } from "react-icons/bs";
import charts from "./../../../assets/charts.jpeg";
import lock from "./../../../assets/lock.jpeg";
import credit from "./../../../assets/credit.png";



const FeatureSection = () => {
  return (
    <div id="features" className={style.featureSection}>
        <div className={style.shortenProtectTrack}>
          <ul>
            <li>Everything Inclued</li>
          </ul>
        </div>

        <div className={style.headingContent}>
          <div className={style.head}>
            <h1 className={style.head1}>More than just a shorter link.</h1>
          </div>
          <p>Create, manage, protect, and track your links with powerful tools built<br className={style.desktopBreak}/> for creators, marketers, and growing businesses.
          </p>
        </div>

        <div className={style.featuresContainer}>
          <div className={style.featurebox}>
            <div className={style.featureIconContiner}>
              <span className={style.featureIcon}><FaChartBar  /></span>
            </div>
            <h1 className={style.featureH1}>Detailed URL Analytics</h1>
            <p className={style.feactureP}>Track clicks, locations, devices, browsers, and referrers for every single link — updated live</p>
            <div className={style.chart}>
              <img src={charts} className={style.img} alt="" />
            </div>
          </div>


          <div className={style.featurebox}>
            <div className={style.featureIconContiner}>
              <span className={style.featureIcon}><FaLock /></span>
            </div>
            <h1 className={style.featureH1}>Password Protected URLs</h1>
            <p className={style.feactureP}>Lock any link behind a password so only the people you choose can open it.</p>
            <div className={style.chart}>
              <img src={lock} className={style.img} alt="" />
              
            </div>
          </div>

          <div className={style.featurebox}>
            <div className={style.featureIconContiner}>
              <span className={style.featureIcon}><BsCreditCard2BackFill /></span>
            </div>
            <h1 className={style.featureH1}>Credit System</h1>
            <p className={style.feactureP}>Every link costs a small number of credits — get 100 free credits just for signing up.</p>
            <div className={style.chart}>
              <img src={credit} className={style.img} alt="" />

            </div>
          </div>
        </div>


    </div>
  )
}

export default FeatureSection