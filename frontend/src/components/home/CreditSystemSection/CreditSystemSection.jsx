
import React from "react";
import style from "./CreditSystemSection.module.css";
import { FaLink, FaLock, FaPen } from "react-icons/fa";

const CreditSystemSection = () => {
  return (
    <section id="credit-system" className={style.CreditSystemSection}>
      <div className={style.pricingContainer}>

        <div className={style.heading}>
          <span className={style.eyebrow}>CREDIT PRICING</span>

          <h2>
            Simple pricing.
            <span> Complete control.</span>
          </h2>

          <p>
            Start for free and use credits only when you need them.
            Every credit is accounted for.
          </p>
        </div>

        <div className={style.freeCard}>
          <div>
            <span className={style.freeLabel}>GET STARTED</span>
            <h3>Start with 100 free credits</h3>
            <p>
              Create your account and get 100 credits instantly.
              No payment required.
            </p>
          </div>

          <div className={style.freeCredit}>
            <strong>100</strong>
            <span>FREE CREDITS</span>
          </div>
        </div>

        <h3 className={style.subHeading}>Credit usage</h3>

        <div className={style.usageGrid}>
          <div className={style.usageCard}>
            <div className={style.cardIcon}>
              <FaLink />
            </div>
            <h4>Normal Short URL</h4>
            <p>Create a regular short link.</p>
            <div className={style.creditValue}>
              10 <span>credits</span>
            </div>
          </div>

          <div className={style.usageCard}>
            <div className={style.cardIcon}>
              <FaLock />
            </div>
            <h4>Password Protected</h4>
            <p>Secure your short URL with a password.</p>
            <div className={style.creditValue}>
              20 <span>credits</span>
            </div>
          </div>

          <div className={style.usageCard}>
            <div className={style.cardIcon}>
              <FaPen />
            </div>
            <h4>Edit URL Details</h4>
            <p>Edit the title or original URL.</p>
            <div className={style.creditValue}>
              5 <span>credits</span>
            </div>
          </div>
        </div>

        <div className={style.referralSection}>
          <div>
            <span className={style.referralLabel}>REFER & EARN</span>
            <h3>Share the benefits. Earn credits.</h3>
            <p>
              Invite your friends to SnipeShorty and both of you
              get rewarded.
            </p>
          </div>

          <div className={style.rewardGrid}>
            <div className={style.rewardCard}>
              <strong>100</strong>
              <span>Credits for you</span>
              <small>When someone uses your referral code</small>
            </div>

            <div className={style.rewardCard}>
              <strong>60</strong>
              <span>Credits for your friend</span>
              <small>When they sign up using your code</small>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default CreditSystemSection;
