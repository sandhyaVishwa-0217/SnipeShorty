
import Loader from "../../components/Loader/Loader";
import { useState, useEffect } from "react";
import style from "./Register.module.css";
import api from "../../lib/axios";
import { toast } from "react-toastify";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const Register = ({
  handlePanelMove,
  registerRef,
  setIsRegisterLoading,
}) => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [refCode, setRefCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("ref");

    if (code) {
      setRefCode(code.trim());
    }
  }, []);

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

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const newErrors = {
      username: "",
      email: "",
      password: "",
    };

    if (!formData.username.trim()) {
      newErrors.username = "Username is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 10) {
      newErrors.password = "Password must be at least 10 characters";
    }

    setError(newErrors);

    const firstError = Object.values(newErrors).find(Boolean);

    if (firstError) {
      toast.error(firstError);
      return;
    }

    setLoading(true);
    setIsRegisterLoading(true);

    try {
      await api.post("/auth/register", {
        username: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password,
        ...(refCode && { refCode }),
      });

      toast.success("Account Created Successfully");

      setFormData({
        username: "",
        email: "",
        password: "",
      });

      setError({
        username: "",
        email: "",
        password: "",
      });

      navigate("/verify-email");
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Something went wrong";

      toast.error(message);
    } finally {
      setLoading(false);
      setIsRegisterLoading(false);
    }
  };

  return (
    <form
      className={style.RegisterContainer}
      ref={registerRef}
      onSubmit={handleFormSubmit}
      noValidate
    >
      <div className={style.heading}>
        <h1 className={style.headingh1}>Create Account</h1>
      </div>

      <div>
        <input
          className={`${style.input} ${error.username ? style.inputError : ""}`}
          type="text"
          name="username"
          placeholder={error.username || "Enter your Username"}
          value={formData.username}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <input
          className={`${style.input} ${error.email ? style.inputError : ""}`}
          type="email"
          name="email"
          placeholder={error.email || "Enter your Email"}
          value={formData.email}
          onChange={handleChange}
          required
        />
      </div>

      <div className={style.passwordWrapper}>
        <input
          className={`${style.input} ${error.password ? style.inputError : ""}`}
          type={showPassword ? "text" : "password"}
          name="password"
          placeholder={error.password || "Enter your Password"}
          value={formData.password}
          onChange={handleChange}
          required
        />

        <span
          className={style.eyeIcon}
          onClick={() => setShowPassword((prev) => !prev)}
        >
          {showPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      </div>

      <div>
        <button className={style.submitbtn} type="submit" disabled={loading}>
          Sign Up
        </button>
      </div>

      <div>
        <p className={style.registerbottom}>
          Already have an account ?{" "}
          <span onClick={() => handlePanelMove()} className={style.signUp}>
            Sign in
          </span>
        </p>
      </div>
    </form>
  );
};

export default Register;
