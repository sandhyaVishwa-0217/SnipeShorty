import style from "./DashboardTab.module.css";
import { FaLink, FaGlobe, FaLock } from "react-icons/fa";
import { FiTrendingUp } from "react-icons/fi";
import { AiOutlineThunderbolt } from "react-icons/ai";
import { MdAdd } from "react-icons/md";
import { FaSearch } from "react-icons/fa";
import { IoLink } from "react-icons/io5";
import { IoIosCopy } from "react-icons/io";
import { MdEdit } from "react-icons/md";
import { MdDelete } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";
import api from "../../../lib/axios";
import { FaChartLine } from "react-icons/fa";

const DashboardTab = ({ stats, Allurls, onDelete }) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  const confirmDelete = async () => {
    try {
      await api.delete(`/url/id/${deleteId}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
      setDeleteId(null);
      return;
    }
    onDelete(deleteId);
    toast.success("Link deleted");
    setDeleteId(null);
  };

  const handleCopy = async (shortcode) => {
    const shortUrl = `${import.meta.env.VITE_BACKEND_URL}/url/code/${shortcode}`;
    try {
      await navigator.clipboard.writeText(shortUrl);
      toast.success("Link copied");
    } catch (error) {
      toast.error("Copy failed");
    }
  };

  const filteredUrls = Allurls
    ? Allurls.filter((url) => {
        const q = search.trim().toLowerCase();
        return url.title?.toLowerCase().includes(q);
      })
    : [];

  const array = [
    {
      id: 1,
      label: "Total Links",
      value: stats.totalLinks,
      icon: <FaLink />,
    },
    {
      id: 2,
      label: "Normal URLs",
      value: stats.normalUrls,
      icon: <FaGlobe />,
    },
    {
      id: 3,
      label: "Protected URLs",
      value: stats.protectedUrls,
      icon: <FaLock />,
    },
    {
      id: 4,
      label: "Total Clicks",
      value: stats.totalClicks,
      icon: <FiTrendingUp />,
    },
  ];
  return (
    <div className={style.DashboardTab}>
      <div className={style.grid}>
        {array.map(({ id, label, value, icon }) => (
          <div className={style.card} key={id}>
            <span className={style.iconBox}>{icon}</span>
            <div>
              <p>{label}</p>
              <p>{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className={style.Details}>
        <p>
          <span className={style.icon}>
            <AiOutlineThunderbolt />
          </span>
          Pricing & Edit Rules:
        </p>
        <div className={style.Credit_Cost}>
          <span className={style.pill}>
            Normal Link = <span className={style.pillblue}>10 Credits</span>
          </span>
          <span className={style.pill}>
            Protected = <span className={style.pillpink}>20 Credits</span>
          </span>
          <span className={style.pill}>
            Edit Title & OriginalURL ={" "}
            <span className={style.pillyellow}>5 Credits</span>
          </span>
          <span className={style.pill}>
            Add Password = <span className={style.pillgreen}>10 Credits</span>
          </span>
        </div>
      </div>

      <div className={`${style.Details} ${style.CreateShortUrlDetails}`}>
        <div className={style.CreateShortUrl}>
          <h3 className={style.CreateShortUrlh3}>
            <span className={`${style.icon} ${style.purple}`}>
              <AiOutlineThunderbolt />
            </span>
            Create Short URL
          </h3>
          <p>
            Shorten long destination links with custom aliases and password
            protection.
          </p>
        </div>
        <button className={style.btn} onClick={() => navigate("/create-url")}>
          <MdAdd />
          Shorten Link Now
        </button>
      </div>

      <div className={`${style.Details} ${style.MyUrlBox}`}>
        <div className={style.MyUrlTopheading}>
          <h3>
            <span className={style.purple}>
              <IoLink />
            </span>
            Your Created Short Links ({filteredUrls.length})
          </h3>
          <div className={style.MyUrlSearchBox}>
            <span>
              <FaSearch />
            </span>{" "}
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={style.SearchInput}
              placeholder="Search Your Links.."
            />
          </div>
        </div>

        <div className={style.MyUrlList}>
          {filteredUrls.length === 0 && <p>No links found</p>}
          {filteredUrls.map((curElem) => {
            return (
              <div key={curElem._id} className={style.LinkCard}>
                <div className={style.info}>
                  <div className={style.titleInfo}>
                    <h3>{curElem.title}</h3>
                    {curElem.isProtected && (
                      <div className={style.protected}>
                        <FaLock className={style.protectedICon} size={9} />
                        Protected
                      </div>
                    )}
                  </div>
                  <div className={style.UrlsInfo}>
                    <p>
                      <span className={style.shorturl}>
                        {curElem.shortcode}
                      </span>
                      -{curElem.originalUrl}
                    </p>
                  </div>
                </div>
                <div className={style.icons}>
                  <div className={style.totalclicks}>
                    <h3>{curElem.click || 0} clicks</h3>
                    <p>
                      {new Date(curElem.createdAt).toLocaleDateString("en-CA")}
                    </p>
                  </div>
                  <div className={style.actionIcons}>
                    <FaChartLine
                      title="View Analytics"
                      onClick={() =>
                        navigate(
                          `/analytics/${encodeURIComponent(curElem.shortcode)}`,
                        )
                      }
                      className={`${style.LinkCardIcon} ${style.pillgreen}`}
                    />
                    <IoIosCopy
                      onClick={() => handleCopy(curElem.shortcode)}
                      className={`${style.LinkCardIcon} ${style.pillblue}`}
                    />
                    <MdEdit
                      onClick={() => navigate(`/edit/${curElem._id}`)}
                      className={`${style.LinkCardIcon} ${style.pillyellow}`}
                    />
                    <MdDelete
                      onClick={() => setDeleteId(curElem._id)}
                      className={`${style.LinkCardIcon} ${style.red}`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {deleteId && (
        <div className={style.modalOverlay} onClick={() => setDeleteId(null)}>
          <div className={style.modal} onClick={(e) => e.stopPropagation()}>
            <h3 className={style.modalTitle}>Delete link?</h3>
            <p className={style.modalText}>This action cannot be undone.</p>
            <div className={style.modalActions}>
              <button
                className={style.cancelBtn}
                onClick={() => setDeleteId(null)}
              >
                Cancel
              </button>
              <button className={style.deleteBtn} onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardTab;
