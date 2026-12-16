import { useEffect, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../../lib/axios";
import style from "./VerifyLink.module.css";

const VerifyLink = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;

    const verify = async () => {
      const token = params.get("token");
      if (!token) {
        setStatus("error");
        setMessage("Token missing hai");
        return;
      }

      try {
        const res = await api.get("/auth/verify-email", { params: { token } });
        setStatus("success");
        setMessage(res.data.message);
        setTimeout(() => navigate("/login"), 2000);
      } catch (err) {
        setStatus("error");
        setMessage(err.response?.data?.message || "Something went wrong");
      }
    };

    verify();
  }, []);

  return (
    <div className={style.BigContainer}>
      <div className={style.Card}>
        {status === "loading" && (
          <>
            <div className={style.Spinner}></div>
            <h2 className={style.Title}>Verifying...</h2>
            <p className={style.Text}>Please wait while we verify your email.</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className={style.IconSuccess}>✓</div>
            <h2 className={style.Title}>Email Verified!</h2>
            <p className={style.Text}>{message}</p>
            <p className={style.SubText}>Redirecting to login...</p>
          </>
        )}

        {status === "error" && (
          <>
            <div className={style.IconError}>✕</div>
            <h2 className={style.Title}>Verification Failed</h2>
            <p className={style.Text}>{message}</p>
            <button className={style.Btn} onClick={() => navigate("/login")}>
              Back to Login
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyLink;