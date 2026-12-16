import React, { useState } from "react";
import style from "./ForgotPage.module.css";
import img from "../../assets/envelope.png";
import api from "../../lib/axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Loader from "../../components/Loader/Loader";

const ForgotPage = () => {
    const [formData ,setFormData] = useState({email:""});
    const [loading,setLoading] = useState(false);
    const navigate = useNavigate()

    const handleChange = (e)=>{
    setFormData((prev)=>({...prev,[e.target.name]:e.target.value}))
    console.log(formData)
  }

    const handleForgotPassword = async(e)=>{
        e.preventDefault();
        if(!formData.email){
          toast.error("Email is Required");
          return
        }
        console.log(formData);
        setLoading(true)
        try {
            const res =await api.post("/auth/forgot-password",{email:formData.email});
            toast.success(res?.data?.message)
            console.log(res?.data?.message)
        } catch (error) {
          console.log(error)
            const errorMessage = error?.response?.data?.message
            console.log(errorMessage)
            toast.error(errorMessage)
        }finally{
          setLoading(false);
          setFormData({email:""})
        }
    };
    const handleBackToLogin = () =>{
        navigate("/login")
    }

 return (
  <div className={style.BigContainer}>
    <div className={style.Container}>

      <div className={style.textcontainer}>
        <h3 className={style.textcontainerh1}>
          Forgot <span className={style.Account}>Password?</span>
        </h3>

        <div className={style.message}>
          <p>
            Enter your registered email address and we'll
            <br className={style.break} />
            send you a link to reset your password.
          </p>

          <label className={style.Label}>Enter Your Email</label>

          <form className={style.Form} onSubmit={handleForgotPassword}>
            <input
              className={style.FormInput}
              value={formData.email}
              name="email"
              type="email"
              onChange={handleChange}
              placeholder="Enter Your Email"
               
            />

            <button type="submit" className={style.btn}>
                Send Reset Link
            </button>
          </form>

          <p className={style.backToLogin} onClick={handleBackToLogin}>
            Back to Login
          </p>
          {loading &&<Loader text="Sending Email..." />}
        </div>
      </div>
    </div>
  </div>
);
}

export default ForgotPage
