import React, { useState } from "react";
import style from "./VerifyEmail.module.css";
import img from "../../assets/envelope.png";
import { FaLink } from "react-icons/fa6";
import { IoMdArrowRoundForward } from "react-icons/io";
import { BiRevision } from "react-icons/bi";
import OTPInput from "react-otp-input";
import api from "../../lib/axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Loader from "../../components/Loader/Loader";

const VerifyEmail = () => {
  const [formData, setFormData] = useState({ email: "", otp: "" });
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  const handleVerifyOtpBtn = () => {
    setShowForm(true);
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    console.log(formData);
  };

  const handleOtpChange = (value) => {
    setFormData((prev) => ({ ...prev, otp: value }));
    console.log(formData);
  };

  const handleResendEmailEvent = async () => {
    if (!formData.email) {
      toast.error("Email is Required");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/auth/resendVerificationEmail", {
        email: formData.email,
      });
      console.log("response", res.data);
      toast.success(res.data.message);
    } catch (error) {
      const errorMessage = error.response?.data?.message;
      console.log("error", errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!formData.email) {
      toast.error("Email is Required");
      return;
    }
    console.log("Form submitted");
    setLoading(true);
    try {
      const res = await api.post("/auth/verify-email", formData);
      const SuccessMessage = res.data.message;
      toast.success(SuccessMessage);
      navigate("/login");
    } catch (error) {
      const errorMessage = error.response?.data?.message;
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }

    setFormData({ email: "", otp: "" });
  };

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className={style.VerifyEmailContainer}>
          <div className={style.ShipeShorty}>
            <span className={style.LinkyIcon}>
              <FaLink />
            </span>
            <h1>ShipeShorty</h1>
          </div>

          <div className={style.Container}>
            <div className={style.textcontainer}>
              <h3 className={style.textcontainerh1}>
                Please Verify <span className={style.Account}>Account</span>
              </h3>

              {!showForm && (
                <div className={style.message}>
                  <p>We've sent a verification link to your email address.</p>
                  <p>
                    Please check your inbox and click on the verification link
                    to verify
                    <br className={style.break} /> your account. Or, choose OTP
                    verification by clicking the button below.
                  </p>
                  <label className={style.otpLabel}>Enter Your Email</label>

                  <input
                    className={style.otpFormInput}
                    value={formData.email}
                    name="email"
                    onChange={handleChange}
                    placeholder="Enter Your Email"
                    required
                  />
                  <button className={style.btn} onClick={handleVerifyOtpBtn}>
                    <span className={style.verifyOtpSpan}>verify with Otp</span>
                    <IoMdArrowRoundForward />
                  </button>
                </div>
              )}

              {showForm && (
                <form onSubmit={handleVerifyOtp} className={style.otpForm}>
                  <input
                    className={style.otpFormInput}
                    value={formData.email}
                    name="email"
                    onChange={handleChange}
                    placeholder="Enter Your Email"
                    required
                  />
                  <label className={style.otpLabel}>Enter Your OTP</label>
                  <OTPInput
                    containerStyle={{
                      display: "flex",
                      gap: "6px",
                      justifyContent: "center",
                    }}
                    inputStyle={{
                      color: "white",
                      outline: "none",
                      borderRadius: "2px",
                      border: "1px solid rgba(30, 72, 241, 0.642)",
                      width: "35px",
                      height: "35px",
                      fontSize: "1.3rem",
                      backgroundColor: "#0c0f20",
                    }}
                    value={formData.otp}
                    onChange={handleOtpChange}
                    numInputs={6}
                    renderInput={(prop) => (
                      <input className={style.otpBox} {...prop} />
                    )}
                  />
                  <button type="submit" className={style.otpSubmitBtn}>
                    Submit
                  </button>
                </form>
              )}

              <div className={style.resendEmailContainer}>
                <BiRevision />
                <p
                  onClick={handleResendEmailEvent}
                  className={style.resendEmail}
                >
                  Resend Email
                </p>
              </div>
              <p className={style.loginRedirect}>
                Already verified your email?{" "}
                <span onClick={() => navigate("/login")}>Log in</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VerifyEmail;
