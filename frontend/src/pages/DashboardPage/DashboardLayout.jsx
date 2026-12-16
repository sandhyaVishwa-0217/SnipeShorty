import style from "./DashboardLayout.module.css";
import { MdSpaceDashboard } from "react-icons/md";
import { FaWallet } from "react-icons/fa";
import { HiMiniUserGroup } from "react-icons/hi2";
import { useEffect, useState } from "react";
import { HiMenuAlt3 } from "react-icons/hi";
import DashNavbar from "../../components/Dashboard/DashNavabar/DashNavbar";
import DashboardTab from "../../components/Dashboard/DashboardTab/DashboardTab";
import ReferAFriend from "../../components/Dashboard/ReferAFriend/ReferAFriend";
import SendGiftPoints from "../../components/Dashboard/SendGiftPoints/SendGiftPoints";
import BuyCredits from "../../components/Dashboard/BuyCredits/BuyCredits";
import api from "../../lib/axios";
import Loader from "../../components/Loader/Loader";
import { FaCreditCard } from "react-icons/fa";
import MyGifts from "../../components/Dashboard/MyGifts/MyGifts";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";

const DashboardLayout = () => {
  const [selectedlink, setSelectedLink] = useState("dashboard");
  const [stats, setStats] = useState({
    credit: 0,
    giftPoint: 0,
    totalLinks: 0,
    normalUrls: 0,
    protectedUrls: 0,
    totalClicks: 0,
  });
  const [Allurls, setAllurls] = useState([]);
  const [Allgifts, setAllGifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showConvert, setShowConvert] = useState(false);
  const [points, setPoints] = useState("");
  const [converting, setConverting] = useState(false);
  const { user, isAuthLoading } = useAuth();
  const userName = user?.name || user?.username || "";
const userInitial = userName.charAt(0).toUpperCase();
const userEmail = user?.email || "";

  const numPoints = Number(points) || 0;
  const creditsPreview = Math.floor(numPoints * 0.5);
  const hasEnough = stats.giftPoint >= 10;
  const canConvert =
    Number.isInteger(numPoints) &&
    numPoints >= 10 &&
    numPoints <= stats.giftPoint;

  const closeConvert = () => {
    setShowConvert(false);
    setPoints("");
  };

  const handleConvert = async () => {
    if (!canConvert || converting) return;
    setConverting(true);
    try {
      const res = await api.post("/gift/convert", { points: numPoints });
      toast.success(res.data.message);
      setStats((prev) => ({
        ...prev,
        credit: res.data.credits,
        giftPoint: res.data.giftPoints,
      }));
      closeConvert();
    } catch (error) {
      toast.error(error.response?.data?.message || "Convert failed");
    } finally {
      setConverting(false);
    }
  };

  const handleUrlDelete = (id) => {
    const deleted = Allurls.find((url) => url._id === id);
    setAllurls((prev) => prev.filter((url) => url._id !== id));
    setStats((prev) => ({
      ...prev,
      totalLinks: prev.totalLinks - 1,
      normalUrls: deleted?.isProtected ? prev.normalUrls : prev.normalUrls - 1,
      protectedUrls: deleted?.isProtected
        ? prev.protectedUrls - 1
        : prev.protectedUrls,
      totalClicks: prev.totalClicks - (deleted?.click || 0),
    }));
  };
  const handleGiftUpdate = (id) => {
    setAllGifts((prev) => prev.filter((gift) => gift._id !== id));
  };

  const refreshStats = async () => {
    try {
      const res = await api.get("/url/stats");

      const {
        totalClicks,
        credit,
        giftPoints,
        normalurls,
        protectedurl,
        totalLink,
      } = res.data;

      setStats((prev) => ({
        ...prev,
        credit,
        giftPoint: giftPoints,
        totalLinks: totalLink,
        normalUrls: normalurls,
        protectedUrls: protectedurl,
        totalClicks,
      }));
    } catch (error) {
      console.log(error);
    }
  };

  const loadDate = async () => {
    setLoading(true);
    try {
      const [stats, Allurls, Allgifts] = await Promise.all([
        api.get("/url/stats"),
        api.get("/url/myUrls"),
        api.get("/gift/pending"),
      ]);
      setAllGifts(Allgifts.data.gifts);
      const {
        totalClicks,
        credit,
        giftPoints,
        normalurls,
        protectedurl,
        totalLink,
      } = stats.data;
      const { urlShorteners } = Allurls.data || "";
      setStats({
        credit: credit,
        giftPoint: giftPoints,
        totalLinks: totalLink,
        normalUrls: normalurls,
        protectedUrls: protectedurl,
        totalClicks: totalClicks,
      });
      setAllurls(urlShorteners);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

 useEffect(() => {
  if (!isAuthLoading && user) {
    loadDate();
  }
}, [isAuthLoading, user]);

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className={style.dashboard}>
          <DashNavbar
            stats={stats}
            onConvertClick={() => setShowConvert(true)}
            userInitial={userInitial}
          />
          <div className={style.dashboard_content}>
            {showConvert && (
              <div className={style.modalOverlay} onClick={closeConvert}>
                <div
                  className={style.modal}
                  onClick={(e) => e.stopPropagation()}
                >
                  <h3 className={style.modalTitle}>Convert Gift Points</h3>
                  <p className={style.modalText}>
                    You have {stats.giftPoint} gift points
                  </p>

                  {!hasEnough && (
                    <p className={style.lowPointsMsg}>
                      You need at least 10 gift points to convert.
                    </p>
                  )}

                  <div className={style.convertInputRow}>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      className={style.convertInput}
                      placeholder="Enter points"
                      value={points}
                      onChange={(e) =>
                        setPoints(e.target.value.replace(/\D/g, ""))
                      }
                      disabled={!hasEnough}
                    />
                    <button
                      className={style.maxBtn}
                      onClick={() => setPoints(String(stats.giftPoint))}
                      disabled={!hasEnough}
                    >
                      Max
                    </button>
                  </div>

                  <div className={style.previewBox}>
                    <p>You will get</p>
                    <h2>{creditsPreview} Credits</h2>
                  </div>

                  <p className={style.rateInfo}>
                    2 gift points = 1 credit. Minimum 10 points.
                  </p>

                  <div className={style.modalActions}>
                    <button className={style.cancelBtn} onClick={closeConvert}>
                      Cancel
                    </button>
                    <button
                      className={style.convertBtn}
                      onClick={handleConvert}
                      disabled={!hasEnough || !canConvert || converting}
                    >
                      {converting ? "Converting..." : "Convert"}
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className={style.sidebar}>
              <nav className={style.sidebar_nav}>
                <ul className={style.sidebar_nav_ul}>
                  <li
                    className={
                      selectedlink == "dashboard"
                        ? style.sidebar_navlink_active
                        : style.sidebar_navlink
                    }
                    onClick={() => setSelectedLink("dashboard")}
                  >
                    <MdSpaceDashboard />
                    <a>Dashboard</a>
                  </li>
                  <li
                    className={
                      selectedlink == "MyGifts"
                        ? style.sidebar_navlink_active
                        : style.sidebar_navlink
                    }
                    onClick={() => setSelectedLink("MyGifts")}
                  >
                    <MdSpaceDashboard />
                    <a>MyGifts</a>
                  </li>
                  <li
                    className={
                      selectedlink == "SendGiftPoints"
                        ? style.sidebar_navlink_active
                        : style.sidebar_navlink
                    }
                    onClick={() => setSelectedLink("SendGiftPoints")}
                  >
                    <FaWallet />
                    <a>Send Gift Points</a>
                  </li>
                  <li
                    className={
                      selectedlink == "Refer&Earn"
                        ? style.sidebar_navlink_active
                        : style.sidebar_navlink
                    }
                    onClick={() => setSelectedLink("Refer&Earn")}
                  >
                    <HiMiniUserGroup />
                    <a>
                      Refer & Earn{" "}
                      <span className={style.bonus}>100 BONUS</span>
                    </a>
                  </li>
                  <li
                    className={
                      selectedlink == "BuyCredits"
                        ? style.sidebar_navlink_active
                        : style.sidebar_navlink
                    }
                    onClick={() => setSelectedLink("BuyCredits")}
                  >
                    <FaCreditCard />
                    <a>BuyCredits</a>
                  </li>
                </ul>
              </nav>
              <div className={style.sidebar_user}>
                <div className={style.sidebar_avatar}>{userInitial}</div>
                <div className={style.sidebar_userinfo}>
                  <p className={style.sidebar_username}>{userName}</p>
                  <p className={style.sidebar_useremail}>{userEmail}</p>
                </div>
              </div>
              <button className={style.menubtn}>
                <HiMenuAlt3 />
              </button>
            </div>
            <div className={style.main}>
              {selectedlink == "dashboard" ? (
                <DashboardTab
                  onDelete={handleUrlDelete}
                  stats={stats}
                  Allurls={Allurls}
                />
              ) : (
                ""
              )}
              {selectedlink == "Refer&Earn" ? <ReferAFriend /> : ""}
              {selectedlink == "SendGiftPoints" ? (
                <SendGiftPoints
                  giftPoints={stats.giftPoint}
                  credit={stats.credit}
                  onGiftSuccess={(updatedgiftpoint) => {
                    setStats((prev) => ({
                      ...prev,
                      giftPoint: updatedgiftpoint,
                    }));
                  }}
                />
              ) : (
                ""
              )}
              {selectedlink == "BuyCredits" ? (
                <BuyCredits onPaymentSuccess={refreshStats} />
              ) : (
                ""
              )}
              {selectedlink == "MyGifts" ? (
                <MyGifts
                  setCredit={(updatedCredit) => {
                    setStats((prev) => ({ ...prev, credit: updatedCredit }));
                  }}
                  Allgifts={Allgifts}
                  onGiftResponded={handleGiftUpdate}
                />
              ) : (
                ""
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DashboardLayout;
