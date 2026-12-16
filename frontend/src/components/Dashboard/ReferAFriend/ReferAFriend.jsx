import style from "./ReferAFriend.module.css";
import { FaUserFriends } from "react-icons/fa";
import { toast } from "react-toastify";
import { useAuth } from "../../../context/AuthContext";

const ReferAFriend = () => {
  const { user } = useAuth();


const referralLink = user?.refCode
  ? `${window.location.origin}/login?ref=${user.refCode}`
  : "";

  const handleCopy = async () => {
    if (!referralLink) return;

    try {
      await navigator.clipboard.writeText(referralLink);
      toast.success("Referral link copied!");
    } catch (error) {
      toast.error("Copy failed");
    }
  };

  return (
    <div className={`${style.Details} ${style.CreateShortUrlDetails}`}>
      <div className={style.CreateShortUrl}>
        <span className={`${style.icon} ${style.purple}`}>
          <FaUserFriends />
        </span>

        <h2>Refer & Earn Bonus Credits</h2>

        <p className={style.info}>
          Share your referral link with friends. Both of you earn credits
          after your friend verifies their email.
        </p>
      </div>

      <div className={style.referalBox}>
        <p className={style.referalcode}>
          {referralLink || "Loading..."}
        </p>

        <button
          className={style.btn}
          onClick={handleCopy}
          disabled={!referralLink}
        >
          Copy Link
        </button>
      </div>
    </div>
  );
};

export default ReferAFriend;