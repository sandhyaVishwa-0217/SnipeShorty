import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  FiArrowLeft,
  FiCopy,
  FiMousePointer,
  FiUsers,
  FiCalendar,
  FiTrendingUp,
  FiGlobe,
  FiClock,
  FiActivity,
  FiMapPin,
  FiMonitor,
  FiCompass,
  FiCpu,
  FiExternalLink,
  FiCheckCircle
} from "react-icons/fi";
import { toast } from "react-toastify";
import style from "./AnalyticsPage.module.css";
import api from "../../../lib/axios";

const COLORS = [
  "#818cf8",
  "#22d3ee",
  "#34d399",
  "#fbbf24",
  "#f472b6",
  "#a78bfa",
  "#fb7185"
];

const ranges = [
  { label: "24 Hours", value: "24h" },
  { label: "7 Days", value: "7d" },
  { label: "1 Month", value: "1m" },
  { label: "3 Months", value: "3m" },
  { label: "6 Months", value: "6m" },
  { label: "1 Year", value: "12m" }
];

const breakdownOptions = [
  { label: "Countries", value: "countries", icon: <FiGlobe /> },
  { label: "Regions", value: "regions", icon: <FiMapPin /> },
  { label: "Cities", value: "cities", icon: <FiMapPin /> },
  { label: "Devices", value: "devices", icon: <FiMonitor /> },
  { label: "Browsers", value: "browsers", icon: <FiCompass /> },
  { label: "Operating Systems", value: "operatingSystems", icon: <FiCpu /> },
  { label: "Referrers", value: "referrers", icon: <FiExternalLink /> }
];

const formatPeakHour = (peak) => {
  const hour = peak?._id?.hour;
  if (hour === undefined || hour === null) return "—";
  const formattedHour = hour % 12 || 12;
  const period = hour >= 12 ? "PM" : "AM";
  return `${formattedHour}:00 ${period}`;
};

const formatDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

const formatDateTime = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const AnalyticsPage = () => {
  const { shortcode } = useParams();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [graphData, setGraphData] = useState([]);
  const [breakdown, setBreakdown] = useState(null);

  const [range, setRange] = useState("7d");
  const [activeBreakdown, setActiveBreakdown] = useState("countries");

  const [loading, setLoading] = useState(true);
  const [graphLoading, setGraphLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await api.get(
        `/analytics/${encodeURIComponent(shortcode)}/dashboard`
      );
      setDashboard(res.data.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  }, [shortcode]);

  const fetchGraph = useCallback(async () => {
    try {
      setGraphLoading(true);
      const res = await api.get(
        `/analytics/${encodeURIComponent(shortcode)}/dashboard/graphs`,
        { params: { range } }
      );
      setGraphData(res.data.data || []);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Unable to load graph data."
      );
      setGraphData([]);
    } finally {
      setGraphLoading(false);
    }
  }, [shortcode, range]);

  const fetchBreakdown = useCallback(async () => {
    try {
      const res = await api.get(
        `/analytics/${encodeURIComponent(shortcode)}/dashboard/breakdown`
      );
      setBreakdown(res.data.data);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Unable to load breakdown data."
      );
    }
  }, [shortcode]);

  useEffect(() => {
    setLoading(true);
    setDashboard(null);
    setGraphData([]);
    setBreakdown(null);
    fetchDashboard();
    fetchBreakdown();
  }, [fetchDashboard, fetchBreakdown]);

  useEffect(() => {
    fetchGraph();
  }, [fetchGraph]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchDashboard();
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchDashboard]);

  const overview = dashboard?.overview || {};
  const linkInfo = dashboard?.linkInfo || {};
  const realtime = dashboard?.realtime || {};
  const clickInfo = dashboard?.clickInfo || {};
  const recentVisitors = dashboard?.recentVisitors || [];

  const statCards = [
    {
      title: "Total Clicks",
      value: overview.totalClicks ?? 0,
      icon: <FiMousePointer />,
      accent: "#818cf8",
      subtitle: "All time"
    },
    {
      title: "Unique Visitors",
      value: overview.uniqueVisitors ?? 0,
      icon: <FiUsers />,
      accent: "#22d3ee",
      subtitle: "Distinct users"
    },
    {
      title: "Today",
      value: overview.todayClicks ?? 0,
      icon: <FiCalendar />,
      accent: "#34d399",
      subtitle: "Since midnight"
    },
    {
      title: "Last 7 Days",
      value: overview.weekClicks ?? 0,
      icon: <FiTrendingUp />,
      accent: "#fbbf24",
      subtitle: "Weekly total"
    },
    {
      title: "This Month",
      value: overview.monthClicks ?? 0,
      icon: <FiGlobe />,
      accent: "#f472b6",
      subtitle: "Monthly total"
    },
    {
      title: "Peak Traffic Hour",
      value: formatPeakHour(overview.peakTrafficHour),
      icon: <FiClock />,
      accent: "#a78bfa",
      subtitle: "Busiest time"
    }
  ];

  const currentBreakdown = useMemo(() => {
    return breakdown?.[activeBreakdown] || [];
  }, [breakdown, activeBreakdown]);

  const totalBreakdownClicks = currentBreakdown.reduce(
    (total, item) => total + (Number(item.clicks) || 0),
    0
  );

  const chartData = useMemo(() => {
    return graphData.map((item) => ({
      label: item.label,
      clicks: Number(item.clicks) || 0
    }));
  }, [graphData]);

  const handleCopy = async () => {
    if (!linkInfo.shortUrl) {
      toast.error("Short URL is not available.");
      return;
    }
    try {
      await navigator.clipboard.writeText(linkInfo.shortUrl);
      toast.success("Short URL copied!");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy URL.");
    }
  };

  if (loading) {
    return (
      <div className={style.analyticsCenter}>
        <div className={style.analyticsSpinner} />
        <p>Loading analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={style.analyticsCenter}>
        <h2>Analytics unavailable</h2>
        <p>{error}</p>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className={style.analyticsPage}>
      <div className={style.bgGlow} />

      <div className={style.analyticsHeader}>
        <button
          className={style.analyticsBack}
          onClick={() => navigate("/dashboard")}
        >
          <FiArrowLeft />
          <span>Back to Dashboard</span>
        </button>

        <div className={style.headerTitle}>
          <h1>Link Analytics</h1>
          <p>Track your short link performance in real-time</p>
        </div>
      </div>

      <div className={style.analyticsLinkCard}>
        <div className={style.linkCardContent}>
          <span className={style.analyticsLabel}>SHORT LINK</span>
          <h3>{linkInfo.shortUrl || shortcode}</h3>
          <p>{linkInfo.originalUrl || "Original URL unavailable"}</p>
        </div>

        <button className={style.copyBtn} onClick={handleCopy}>
          {copied ? <FiCheckCircle /> : <FiCopy />}
          <span>{copied ? "Copied!" : "Copy Link"}</span>
        </button>
      </div>

      <div className={style.analyticsRealtime}>
        <div className={style.realtimeLeft}>
          <span className={style.liveDot} />
          <span className={style.liveLabel}>Live Activity</span>
        </div>
        <div className={style.realtimeRight}>
          <strong>{realtime.clicksLast5Minutes ?? 0}</strong>
          <span>clicks in the last 5 minutes</span>
        </div>
      </div>

      <section className={style.analyticsStats}>
        {statCards.map((card) => (
          <div
            className={style.analyticsStatCard}
            key={card.title}
            style={{ "--accent": card.accent }}
          >
            <div className={style.statCardTop}>
              <div className={style.analyticsStatIcon}>{card.icon}</div>
              <span className={style.statSubtitle}>{card.subtitle}</span>
            </div>
            <p>{card.title}</p>
            <h2>{card.value}</h2>
            <div className={style.statGlow} />
          </div>
        ))}
      </section>

      <section className={style.analyticsCard}>
        <div className={style.analyticsSectionHeader}>
          <div>
            <h2>
              <FiActivity className={style.sectionIcon} />
              Click Performance
            </h2>
            <p>Understand how your link performs over time</p>
          </div>

          <select
            className={style.rangeSelect}
            value={range}
            onChange={(e) => setRange(e.target.value)}
          >
            {ranges.map((item) => (
              <option value={item.value} key={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className={style.analyticsChart}>
          {graphLoading ? (
            <div className={style.analyticsChartMessage}>
              <div className={style.analyticsSpinner} />
              <span>Loading graph...</span>
            </div>
          ) : chartData.length === 0 ? (
            <div className={style.analyticsChartMessage}>
              <FiActivity size={32} />
              <span>No click data available for this period.</span>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 15, right: 15, left: -15, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="clickGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818cf8" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" vertical={false} />

                <XAxis
                  dataKey="label"
                  tick={{ fill: "#71717a", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#71717a", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    background: "#1a1a2e",
                    border: "1px solid #34344a",
                    borderRadius: "12px",
                    color: "#fff",
                    boxShadow: "0 8px 32px rgba(0,0,0,0.4)"
                  }}
                  labelStyle={{ color: "#a1a1aa" }}
                  cursor={{ stroke: "#818cf8", strokeWidth: 1, strokeDasharray: "4 4" }}
                />

                <Area
                  type="monotone"
                  dataKey="clicks"
                  stroke="#818cf8"
                  strokeWidth={3}
                  fill="url(#clickGradient)"
                  activeDot={{ r: 6, fill: "#818cf8", stroke: "#fff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className={style.analyticsCard}>
        <div className={style.analyticsSectionHeader}>
          <div>
            <h2>
              <FiUsers className={style.sectionIcon} />
              Visitor Breakdown
            </h2>
            <p>Know where your visitors come from</p>
          </div>
        </div>

        <div className={style.analyticsBreakdownTabs}>
          {breakdownOptions.map((item) => (
            <button
              key={item.value}
              className={activeBreakdown === item.value ? style.active : ""}
              onClick={() => setActiveBreakdown(item.value)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {currentBreakdown.length === 0 ? (
          <div className={style.analyticsChartMessage}>
            <FiUsers size={32} />
            <span>No breakdown data available.</span>
          </div>
        ) : (
          <div className={style.analyticsBreakdownLayout}>
            <div className={style.analyticsBreakdownList}>
              {currentBreakdown.map((item, index) => {
                const percentage =
                  totalBreakdownClicks > 0
                    ? (item.clicks / totalBreakdownClicks) * 100
                    : 0;

                return (
                  <div
                    className={style.analyticsBreakdownItem}
                    key={`${item.label}-${index}`}
                  >
                    <div className={style.analyticsBreakdownInfo}>
                      <div className={style.breakdownLabelWrap}>
                        <span
                          className={style.breakdownDot}
                          style={{ background: COLORS[index % COLORS.length] }}
                        />
                        <span>{item.label || "Unknown"}</span>
                      </div>
                      <strong>{item.clicks}</strong>
                    </div>

                    <div className={style.analyticsProgress}>
                      <div
                        className={style.progressBar}
                        style={{
                          width: `${percentage}%`,
                          background: `linear-gradient(90deg, ${COLORS[index % COLORS.length]}, ${COLORS[index % COLORS.length]}88)`
                        }}
                      />
                    </div>

                    <small>{percentage.toFixed(1)}%</small>
                  </div>
                );
              })}
            </div>

            <div className={style.analyticsDoughnut}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={currentBreakdown}
                    dataKey="clicks"
                    nameKey="label"
                    innerRadius="58%"
                    outerRadius="85%"
                    paddingAngle={3}
                    stroke="none"
                  >
                    {currentBreakdown.map((item, index) => (
                      <Cell
                        key={`${item.label}-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    contentStyle={{
                      background: "#1a1a2e",
                      border: "1px solid #34344a",
                      borderRadius: "12px",
                      color: "#fff",
                      boxShadow: "0 8px 32px rgba(0,0,0,0.4)"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </section>

      <section className={style.analyticsTwoColumn}>
        <div className={style.analyticsCard}>
          <h2 className={style.cardTitle}>
            <FiClock className={style.sectionIcon} />
            Click Timeline
          </h2>

          <div className={style.analyticsTimelineItem}>
            <span className={style.timelineDot} style={{ background: "#34d399" }} />
            <div>
              <strong>First Click</strong>
              <p>{formatDate(clickInfo.firstClick)}</p>
            </div>
          </div>

          <div className={style.analyticsTimelineItem}>
            <span className={style.timelineDot} style={{ background: "#f472b6" }} />
            <div>
              <strong>Last Click</strong>
              <p>{formatDate(clickInfo.lastClick)}</p>
            </div>
          </div>

          <div className={style.analyticsTimelineItem}>
            <span className={style.timelineDot} style={{ background: "#818cf8" }} />
            <div>
              <strong>Link Created</strong>
              <p>{formatDate(linkInfo.createdAt)}</p>
            </div>
          </div>
        </div>

        <div className={style.analyticsCard}>
          <h2 className={style.cardTitle}>
            <FiExternalLink className={style.sectionIcon} />
            Link Information
          </h2>

          <div className={style.analyticsInfoRow}>
            <span>Shortcode</span>
            <strong className={style.mono}>{linkInfo.shortcode || shortcode}</strong>
          </div>

          <div className={style.analyticsInfoRow}>
            <span>Created At</span>
            <strong>{formatDate(linkInfo.createdAt)}</strong>
          </div>

          <div className={style.analyticsInfoRow}>
            <span>Total Clicks</span>
            <strong>{overview.totalClicks ?? 0}</strong>
          </div>

          <div className={style.analyticsInfoRow}>
            <span>Unique Visitors</span>
            <strong>{overview.uniqueVisitors ?? 0}</strong>
          </div>
        </div>
      </section>

      <section className={style.analyticsCard}>
        <div className={style.analyticsSectionHeader}>
          <div>
            <h2>
              <FiUsers className={style.sectionIcon} />
              Recent Visitors
            </h2>
            <p>Latest visitors who clicked your link</p>
          </div>
        </div>

        {recentVisitors.length === 0 ? (
          <div className={style.analyticsChartMessage}>
            <FiUsers size={32} />
            <span>No visitor information available.</span>
          </div>
        ) : (
          <div className={style.analyticsTableWrapper}>
            <table className={style.analyticsTable}>
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Device</th>
                  <th>Browser</th>
                  <th>Operating System</th>
                  <th>Referrer</th>
                  <th>Time</th>
                </tr>
              </thead>

              <tbody>
                {recentVisitors.map((visitor, index) => (
                  <tr key={visitor._id || index}>
                    <td>
                      <span className={style.locationCell}>
                        <FiMapPin className={style.rowIcon} />
                        {[visitor.city, visitor.country]
                          .filter(Boolean)
                          .join(", ") || "Unknown"}
                      </span>
                    </td>
                    <td>
                      <span className={style.badge}>{visitor.device || "Unknown"}</span>
                    </td>
                    <td>{visitor.browser || "Unknown"}</td>
                    <td>{visitor.os || "Unknown"}</td>
                    <td>{visitor.referrer || "Direct"}</td>
                    <td className={style.timeCell}>
                      {formatDateTime(visitor.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AnalyticsPage;