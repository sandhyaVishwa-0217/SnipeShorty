import { FiGift } from "react-icons/fi";
import styles from "./MyGifts.module.css";
import api from "../../../lib/axios";
import { useState } from "react";
import Loader from "../../Loader/Loader";
import { toast } from "react-toastify";

const MyGifts = ({ Allgifts, onGiftResponded ,setCredit}) => {
  const [loading, setLoading] = useState(false);
  const formatDate = (date) => new Date(date).toLocaleDateString("en-CA");

  const getExpiryDate = (createdAt) => {
    const d = new Date(createdAt);
    d.setDate(d.getDate() + 30);
    return formatDate(d);
  };

  const handleActionEvent = async (id, action) => {
    console.log(id, action);
    setLoading(true);
    try {
      const res = await api.patch(`/gift/${id}/${action}`);
      console.log(res);
      onGiftResponded(id);
      console.log(res.data)
      setCredit(res.data.credit)
      toast.success("Gift points added to your credits!");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className={styles.container}>
          <div className={styles.header}>
            <div className={styles.titleWrapper}>
              <h1 className={styles.title}>
                All Gifts Activity ({Allgifts.length})
              </h1>
            </div>
          </div>

          <div className={styles.grid}>
            {Allgifts.length === 0 && (
              <p className={styles.emptyText}>
                No pending gifts right now. When a friend sends you gift points,
                they'll show up here.
              </p>
            )}
            {Allgifts.map((gift) => (
              <div key={gift._id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <span className={styles.giftIcon}>
                    <FiGift />
                  </span>
                  <span className={styles.pointsBadge}>
                    {gift.giftPoints} Points
                  </span>
                </div>

                <div className={styles.cardDetails}>
                  {gift.status === "pending" ? (
                    <p className={styles.detailText}>
                      <span className={styles.detailLabel}>From:</span>{" "}
                      {gift.senderId.username}
                    </p>
                  ) : (
                    <p className={styles.detailText}>
                      <span className={styles.detailLabel}>To:</span>{" "}
                      {gift.toName}
                    </p>
                  )}

                  <div className={styles.metaInfo}>
                    <p>
                      Sent Date:{" "}
                      <span className={styles.dateText}>
                        {formatDate(gift.createdAt)}
                      </span>
                    </p>
                    <p>
                      Expires On:{" "}
                      <span className={styles.dateText}>
                        {getExpiryDate(gift.createdAt)}
                      </span>{" "}
                      <span className={styles.monthText}>(30 Days)</span>
                    </p>
                  </div>
                </div>

                <div className={styles.divider}></div>

                <div className={styles.cardFooter}>
                  <span className={styles.statusLabel}>Status</span>
                  {gift.status === "pending" ? (
                    <div className={styles.actionButtons}>
                      
                      <button
                        className={styles.acceptBtn}
                        onClick={() => handleActionEvent(gift._id, "accepted")}
                      >
                        Claim Now
                      </button>
                    </div>
                  ) : (
                    <span
                      className={`${styles.statusBadge} ${styles[gift.status]}`}
                    >
                      {gift.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default MyGifts;
