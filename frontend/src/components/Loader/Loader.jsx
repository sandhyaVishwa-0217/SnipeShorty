import React from "react";
import style from "./Loader.module.css";

const Loader = ({ text = "Please wait..." }) => {
  return (
    <div className={style.overlay}>
      <div className={style.spinner}></div>
      <p>{text}</p>
    </div>
  );
};

export default Loader;