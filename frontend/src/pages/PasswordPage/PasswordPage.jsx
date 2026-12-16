
import { useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import styles from "./PasswordPage.module.css";

const API = import.meta.env.VITE_API_URL;

export default function PasswordPage() {
  const { shortcode } = useParams();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/url/verify-password`,
        {
          shortcode,
          password,
        },
        {
          withCredentials: true,
        }
      );

      if (res.data.success && res.data.redirecturl) {
        window.location.href = res.data.redirecturl;
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Something went wrong"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <div className={styles.iconBox}>
          <FaLock />
        </div>

        <h2 className={styles.title}>
          This link is protected
        </h2>

        <p className={styles.subtitle}>
          Enter the password to continue
        </p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.inputWrap}>
            <input
              className={`${styles.input} ${
                error ? styles.inputError : ""
              }`}
              type={showPassword ? "text" : "password"}
              placeholder="Enter password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              autoFocus
              required
            />

            <button
              type="button"
              className={styles.eyeBtn}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          {error && (
            <p className={styles.error}>{error}</p>
          )}

          <button
            type="submit"
            className={styles.button}
            disabled={submitting || !password.trim()}
          >
            {submitting ? "Checking..." : "Unlock"}
          </button>
        </form>
      </div>
    </div>
  );
}
