import { FiSend, FiUser, FiAward } from "react-icons/fi";
import style from "./SendGiftPoints.module.css";
import { useState } from "react";
import api from "../../../lib/axios";
import { toast } from "react-toastify";
import Loader from "../../Loader/Loader";

const SendGiftPoints = ({ giftPoints, credit, onGiftSuccess }) => {
  const [formData, setFormData] = useState({
    receiverUsername: "",
    giftPoints: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    console.log(typeof formData.giftPoints);
    
    if (!formData.receiverUsername.trim()) {
  setError("Please enter your friend's username.");
  return;
}
   if (!formData.giftPoints.trim()) {
  setError("Please enter your GiftPoints.");
  return;
}


if (!formData.giftPoints || Number(formData.giftPoints) < 10) {
  setError("Minimum 10 gift points are required.");
  return;
}

if (Number(formData.giftPoints) > giftPoints) {
  setError("You don't have enough gift points.");
  return;
}
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/gift/send", {
        receiverUsername: formData.receiverUsername,
        giftPoints: Number(formData.giftPoints),
      });
      console.log(res);
      toast.success(res.data.message);
      setFormData({ receiverUsername: "", giftPoints: "" });
      onGiftSuccess(res.data.giftPoints);
      setError("");
    } catch (error) {
      console.log("Status:", error.response?.status);
      console.log("Backend Error:", error.response?.data.message);
      toast.error(error.response?.data);
      setError(error.response?.data.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className={`${style.Details} ${style.SendGiftDetails}`}>
          <div className={style.CreateShortUrl}>
            <h3>
              <span className={`${style.icon} ${style.purple}`}>
                <FiSend />
              </span>
              Send Gift Points to Friend
              <span className={style.balance}>Available: {giftPoints} pts</span>
            </h3>
          </div>

          <p className={style.info}>
            Send gift points to a friend&apos;s username so they can get extra
            credits.
          </p>

          <form className={style.GiftForm} onSubmit={handleFormSubmit}>
            <div className={style.inputGroup}>
              <label className={style.label} htmlFor="gift-username">
                Friend&apos;s Username
              </label>
              <div className={style.inputBox}>
                <FiUser className={style.inputIcon} />
                <input
                  disabled={giftPoints === 0}
                  name="receiverUsername"
                  value={formData.receiverUsername}
                  onChange={(e) => {
                    setFormData((prev) => ({
                      ...prev,
                      [e.target.name]: e.target.value,
                    }));
                  }}
                  id="gift-username"
                  type="text"
                  className={style.input}
                  placeholder="e.g. john_doe"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className={style.inputGroup}>
              <label className={style.label} htmlFor="gift-points">
                Points to Send
              </label>
              <div className={style.inputBox}>
                <FiAward className={style.inputIcon} />
                <input
                  disabled={giftPoints === 0}
                  name="giftPoints"
                  value={formData.giftPoints}
                  onChange={(e) => {
                    setFormData((prev) => ({
                      ...prev,
                      [e.target.name]: e.target.value,
                    }));
                  }}
                  id="gift-points"
                  type="number"
                  className={style.input}
                  placeholder={`Max ${giftPoints}`}
                  min="1"
                  max={giftPoints}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={giftPoints === 0}
              className={style.btn}
            >
              <FiSend /> Send Gift Points
            </button>
            {giftPoints === 0 && <p>No gift points available.</p>}
            {error ? <p className={style.errorP}>{error}</p> : ""}
          </form>

          <div className={style.referalBox}>
            <p className={style.info}>
              Points are deducted instantly from your account.
            </p>
            <p className={style.info}>
              If the receiver does not accept the gift within 10 days, it will
              expire and the points will automatically be returned to your
              account.
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default SendGiftPoints;
