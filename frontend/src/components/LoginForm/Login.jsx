
import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import style from "./Login.module.css";
import { FcGoogle } from "react-icons/fc";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { toast } from "react-toastify";
import api from "../../lib/axios";
import { useAuth } from "../../context/AuthContext.jsx";

const Login = ({ handlePanelMoveRight, LoginRef }) => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState({
    email: "",
    password: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { setUser } = useAuth();


  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  
  const handleLogin = async (e) => {
    e.preventDefault();

    if (isLoading) return;

    const newErrors = {
      email: "",
      password: "",
    };

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    }

    setError(newErrors);

    if (Object.values(newErrors).some(Boolean)) return;

    setIsLoading(true);

    try {
      const response = await api.post("/auth/login", formData);

      toast.success(response.data.message);

      const me = await api.get("/auth/getme");

      setUser(me.data);

      navigate("/dashboard", {
        replace: true,
      });

    } catch (error) {
      console.log("Login error:", error);

      const errorMessage = error.response?.data?.message;

      const message = Array.isArray(errorMessage)
        ? errorMessage[0]?.message
        : errorMessage;

      toast.error(
        typeof message === "string" && message.trim()
          ? message
          : "Login failed. Please try again."
      );

    } finally {
      setIsLoading(false);
    }
  };


  const handleGoogleLogin = () => {
    const referralCode = searchParams.get("ref");

    const backendURL = import.meta.env.VITE_BACKEND_URL;

    const googleAuthURL = new URL(
  "/api/auth/google",
  window.location.origin
);

    if (referralCode) {
      googleAuthURL.searchParams.set("ref", referralCode);
    }

    window.location.href = googleAuthURL.toString();
  };


  const handleRegister = () => {
    const referralCode = searchParams.get("ref");

    if (referralCode) {
      const newUrl = `${window.location.pathname}?ref=${encodeURIComponent(referralCode)}`;

      window.history.replaceState(
        null,
        "",
        newUrl
      );
    }

    handlePanelMoveRight();
  };

 
  const handleForgotPasswordEvent = () => {
    navigate("/forgot-password");
  };

  return (
    <form
      className={style.LoginContainer}
      ref={LoginRef}
      onSubmit={handleLogin}
      noValidate
    >
      <div className={style.heading}>
        <h1 className={style.headingh1}>Sign In</h1>
      </div>

  
      <div>
        <input
          className={`${style.input} ${
            error.email ? style.inputError : ""
          }`}
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder={error.email || "Email Address"}
        />
      </div>

     
      <div className={style.passwordWrapper}>
        <input
          className={`${style.input} ${
            error.password ? style.inputError : ""
          }`}
          type={showPassword ? "text" : "password"}
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder={error.password || "Password"}
        />

        <span
          className={style.eyeIcon}
          onClick={() =>
            setShowPassword((prev) => !prev)
          }
        >
          {showPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      </div>

     
      <div
        className={style.forgetpassword}
        onClick={handleForgotPasswordEvent}
      >
        <p>Forget Password</p>
      </div>

      <div>
        <button
          className={style.submitbtn}
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? "Logging In.." : "LOGIN"}
        </button>
      </div>

    
      <div>
        <button
          type="button"
          onClick={handleGoogleLogin}
          className={style.googleBtn}
        >
          <FcGoogle size={21} />
          Continue with Google
        </button>
      </div>

     
      <div>
        <p className={style.registerbottom}>
          Don't have an account ?{" "}
          <span
            onClick={handleRegister}
            className={style.signUp}
          >
            Sign Up
          </span>
        </p>
      </div>
    </form>
  );
};

export default Login;
