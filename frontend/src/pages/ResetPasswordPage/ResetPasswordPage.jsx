import React from "react";
import style from "./ResetPasswordPage.module.css";
import img from "../../assets/envelope.png";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../lib/axios";

const ResetPasswordPage = () => {
  const [formData, setFormData] = useState({
    newPassword: "",
    ConfirmPassword: "",
  });
  const [loading,setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  console.log("token", token);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    console.log(formData);
  };

  const handleResetPassword = async(e) => {
    e.preventDefault();
    console.log(formData)
    if(formData.newPassword != formData.ConfirmPassword){
        return toast.error("both password should same")
    }

    setLoading(true)

    try {
        const res = await api.post("/auth/reset-password",{token:token,newPassword:formData.newPassword})
        console.log(res?.data?.message)
        toast.success(res.data?.message)
        navigate("/login",{replace:true})
    } catch (error) {
        const errorMessage =error?.response?.data?.message
        console.log(errorMessage)
        toast.error(errorMessage)
    }finally{
      setLoading(false)
    }

    setFormData({newPassword:"",ConfirmPassword:""})
  };
  const handleBackToLogin = () => {
    navigate("/login");
  };

  return (
    <div className={style.BigContainer}>
      <div className={style.Container}>

        <div className={style.textcontainer}>
          <h3 className={style.textcontainerh1}>
            Reset <span className={style.Account}>Password</span>
          </h3>

          <div className={style.message}>
            <p>
              Create a new password for your account.
              <br className={style.break} />
              Make sure it's strong and secure.
            </p>

            <form className={style.Form} onSubmit={handleResetPassword}>
              <input
                className={style.FormInput}
                type="password"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="Enter New Password"
                required
              />

              <input
                className={style.FormInput}
                type="password"
                name="ConfirmPassword"
                value={formData.ConfirmPassword}
                onChange={handleChange}
                placeholder="Confirm New Password"
                required
              />

              <button type="submit" className={style.btn}>
                Reset Password
              </button>
            </form>

            <p className={style.backToLogin} onClick={handleBackToLogin}>
              Back to Login
            </p>
            {loading &&<p>Loading..</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
