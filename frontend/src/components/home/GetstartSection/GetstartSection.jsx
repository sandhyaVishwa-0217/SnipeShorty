import React from 'react'
import style from "./GetstartSection.module.css"

const GetstartSection = () => {
  return (
    <div id="steps" className={style.GetstartSection}>
        <div className={style.shortenProtectTrack}>
          <ul>
            <li>Getting started</li>
          </ul>
        </div>

        <div className={style.headingContent}>
          <div className={style.head}>
            <h1 className={style.head1}>Up and running in three steps</h1>
          </div>
          <p> No credit card, no waiting — create your account and you're ready to go.</p>
        </div>

       <div className={style.getStartedContainer}>

        <div className={style.stepBox}>
          <div className={style.coveredcontainer}><div className={style.stepNo}>01</div></div>
          <h3 className={style.stepHeading}>Create your account</h3>
          <p className={style.stepDetail}>Sign up with email or Google and get 100 free credits instantly.</p>
        </div>

        <div className={style.stepBox}>
          <div className={style.coveredcontainer}><div className={style.stepNo}>02</div></div>
          <h3 className={style.stepHeading}>Shorten your link</h3>
          <p className={style.stepDetail}>Paste any URL, pick a custom alias or password protect it if needed.</p>
        </div>


        <div className={style.stepBox}>
          <div className={style.coveredcontainer}><div className={style.stepNo}>03</div></div>
          <h3 className={style.stepHeading}>Share & track it</h3>
          <p className={style.stepDetail}>Share your short link anywhere and watch detailed analytics roll in.</p>
        </div>

       </div>

    </div>
  )
}

export default GetstartSection