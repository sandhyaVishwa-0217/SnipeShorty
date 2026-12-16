import React from 'react';
import style from "./Toggle.module.css";
import { FaRegUserCircle } from "react-icons/fa";

const Toggle = ({ref,isLogin , contentref}) => {
  return (
    <div className={style.togglePanel} ref={ref}>
      <div className={style.RegisterPanel} ref={contentref}>
        <div className={style.profileIcon}>
          <FaRegUserCircle className={style.Profile} size={40}/>
        </div>
        <h1> {isLogin ? "Welcome Back!":"Welcome Aboard!" }</h1>
        <p>{isLogin? "Glad to see you again!Login to ":"Create your account and start"} </p>
        <p>Continue shortening and Analyzing</p>
        <p>your links.</p>
      </div>
    </div>
  );
};

export default Toggle;