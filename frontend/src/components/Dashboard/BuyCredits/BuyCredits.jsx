import { useEffect, useState } from "react";
import style from "./BuyCredits.module.css";
import { FiShoppingBag, FiCheck } from "react-icons/fi";
import { FaFire } from "react-icons/fa";
import { toast } from "react-toastify";
import api from "../../../lib/axios";
import { useAuth } from "../../../context/AuthContext";

const tagClass = {
  starter: style.tagStarter,
  pro: style.tagPro,
  ultra: style.tagUltra,
};

const BuyCredits = ({ onPaymentSuccess }) => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { refreshUser } = useAuth();

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const res = await api.get("/plans");
        setPlans(res.data.plans);
      } catch (err) {
        setError(err.response?.data?.message || "Plans load nahi hue");
      } finally {
        setLoading(false);
      }
    };
    loadPlans();
  }, []);

  const handleBuy = async (planId) => {
    try {
      const res = await api.post("/payment/create-order", { planId });

      const { order, key } = res.data;

      const options = {
        key,
        amount: order.amount,
        currency: order.currency,
        name: "ShipeShorty",
        description: "Buy Credits",
        order_id: order.id,

        handler: async function (response) {
          try {
            const verifyRes = await api.post(
              "/payment/verify-payment",
              response,
            );

            if (verifyRes.data.success) {
              await onPaymentSuccess();
              toast.success("Payment successful! Credits added.");
            }
          } catch (error) {
            toast.error(
              error.response?.data?.message || "Payment verification failed",
            );
          }
        },

        prefill: {},
        theme: {
          color: "#6366f1",
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.open();
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Unable to start payment");
    }
  };

  return (
    <div className={style.Store}>
      <div className={style.StoreHeader}>
        <span className={style.headerIcon}>
          <FiShoppingBag />
        </span>
        <div>
          <h3>Buy Credits Store</h3>
          <p>
            Upgrade your credit balance instantly to create more short links
          </p>
        </div>
      </div>

      {loading && <p>Loading plans...</p>}
      {error && <p>{error}</p>}

      <div className={style.plans}>
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`${style.card} ${plan.popular ? style.cardPopular : ""}`}
          >
            {plan.popular && (
              <span className={style.popularBadge}>
                Popular <FaFire />
              </span>
            )}

            <span className={`${style.tag} ${tagClass[plan.id] || ""}`}>
              {plan.name}
            </span>

            <p className={style.price}>₹{plan.price}</p>

            <div className={style.creditsRow}>
              <span className={style.creditsNum}>{plan.credits}</span>
              <span className={style.creditsText}>Credits</span>
              {plan.giftPts > 0 && (
                <span className={style.giftPill}>+{plan.giftPts} Gift Pts</span>
              )}
            </div>

            <ul className={style.features}>
              {plan.features.map((f) => (
                <li key={f}>
                  <FiCheck className={style.check} />
                  {f}
                </li>
              ))}
            </ul>

            <button
              type="button"
              className={`${style.buyBtn} ${plan.popular ? style.buyBtnPrimary : ""}`}
              onClick={() => handleBuy(plan.id)}
            >
              Buy {plan.name} (₹{plan.price})
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BuyCredits;
