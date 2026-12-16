import { UrlShortener } from "../models/urlshortener.js";
import { Analytics } from "../models/analytics.js";

export const getAnalyticsDashboard = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized user"
            });
        }

        const { shortcode } = req.params;

        const url = await UrlShortener.findOne({
            shortcode,
            user: req.user._id
        });

        if (!url) {
            return res.status(404).json({
                success: false,
                message: "URL not found"
            });
        }

       
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const startOfWeek = new Date();
        startOfWeek.setDate(startOfWeek.getDate() - 7);

        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const last5Minutes = new Date(Date.now() - 5 * 60 * 1000);

        const [
            totalClicks,
            uniqueVisitors,
            todayClicks,
            weekClicks,
            monthClicks,
            recentVisitors,
            firstClick,
            lastClick,
            realtimeClicks,
            peakTrafficHour
        ] = await Promise.all([

            
            Analytics.countDocuments({
                url: url._id
            }),

         
            Analytics.distinct("visitorId", {
                url: url._id
            }),

          
            Analytics.countDocuments({
                url: url._id,
                createdAt: {
                    $gte: startOfDay
                }
            }),

           
            Analytics.countDocuments({
                url: url._id,
                createdAt: {
                    $gte: startOfWeek
                }
            }),

            
            Analytics.countDocuments({
                url: url._id,
                createdAt: {
                    $gte: startOfMonth
                }
            }),

            
            Analytics.find({
                url: url._id
            })
                .select("browser os device country city referrer createdAt")
                .sort({ createdAt: -1 })
                .limit(10),

           
            Analytics.findOne({
                url: url._id
            })
                .sort({ createdAt: 1 })
                .select("createdAt"),

           
            Analytics.findOne({
                url: url._id
            })
                .sort({ createdAt: -1 })
                .select("createdAt"),

            
            Analytics.countDocuments({
                url: url._id,
                createdAt: {
                    $gte: last5Minutes
                }
            }),

        
            Analytics.aggregate([
            {
                $match: {
                    url: url._id
                }
            },
            {
                $group: {
                    _id: {
                        hour: { $hour: "$createdAt" }
                    },
                clicks: { $sum: 1 }
                }
            },
            {
                $sort: {
                    clicks: -1
                }
            },
            {
                $limit: 1
            }
            ])

        ]);

        return res.status(200).json({
            success: true,
            message: "Analytics fetched successfully",

            data: {

                overview: {
                    totalClicks,
                    uniqueVisitors: uniqueVisitors.length,
                    todayClicks,
                    weekClicks,
                    monthClicks,
                    peakTrafficHour: peakTrafficHour[0] || null
                },

                realtime: {
                    clicksLast5Minutes: realtimeClicks
                },

                linkInfo: {
                    originalUrl: url.originalUrl,
                    shortUrl: `http://localhost:${process.env.PORT}/url/code/${url.shortcode}`,
                    shortcode: url.shortcode,
                    createdAt: url.createdAt
                },

                clickInfo: {
                    firstClick: firstClick?.createdAt || null,
                    lastClick: lastClick?.createdAt || null
                },

                recentVisitors

            }

        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Error while fetching analytics dashboard"
        });
    }
};

export const getAnalyticsGraphs = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized user"
            });
        }

        const { shortcode } = req.params;
        const { range = "7d" } = req.query;

        const url = await UrlShortener.findOne({
            shortcode,
            user: req.user._id
        });

        if (!url) {
            return res.status(404).json({
                success: false,
                message: "URL not found"
            });
        }

        const now = Date.now();
        let startDate;
        let groupStage = {};
        let sortStage = {};
        let projectStage = {};

        
        const ONE_HOUR = 60 * 60 * 1000;
        const ONE_DAY = 24 * ONE_HOUR;

        switch (range) {
    case "24h":
        startDate = new Date(now - (24 * ONE_HOUR));

        groupStage = {
            _id: {
                year: { $year: "$createdAt" },
                month: { $month: "$createdAt" },
                day: { $dayOfMonth: "$createdAt" },
                hour: { $hour: "$createdAt" }
            },
            clicks: { $sum: 1 }
        };

        sortStage = {
            "_id.year": 1,
            "_id.month": 1,
            "_id.day": 1,
            "_id.hour": 1
        };

        projectStage = {
            _id: 0,
            label: {
                $concat: [
                    { $toString: "$_id.hour" },
                    ":00"
                ]
            },
            clicks: 1
        };
        break;

    case "7d":
        startDate = new Date(now - (7 * ONE_DAY));

        groupStage = {
            _id: {
                $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt"
                }
            },
            clicks: { $sum: 1 }
        };

        sortStage = { _id: 1 };

        projectStage = {
            _id: 0,
            label: {
                $dateToString: {
                    format: "%d %b",
                    date: {
                        $dateFromString: {
                            dateString: "$_id"
                        }
                    }
                }
            },
            clicks: 1
        };
        break;

    case "1m":
        startDate = new Date(now - (30 * ONE_DAY));

        groupStage = {
            _id: {
                $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt"
                }
            },
            clicks: { $sum: 1 }
        };

        sortStage = { _id: 1 };

        projectStage = {
            _id: 0,
            label: {
                $dateToString: {
                    format: "%d %b",
                    date: {
                        $dateFromString: {
                            dateString: "$_id"
                        }
                    }
                }
            },
            clicks: 1
        };
        break;

    case "3m":
        startDate = new Date(now - (90 * ONE_DAY));

        groupStage = {
            _id: {
                year: { $isoWeekYear: "$createdAt" },
                week: { $isoWeek: "$createdAt" }
            },
            firstDate: { $min: "$createdAt" },
            clicks: { $sum: 1 }
        };

        sortStage = {
            "_id.year": 1,
            "_id.week": 1
        };

        projectStage = {
            _id: 0,
            label: {
                $dateToString: {
                    format: "%d %b",
                    date: "$firstDate"
                }
            },
            clicks: 1
        };
        break;

    case "6m":
        startDate = new Date(now - (180 * ONE_DAY));

        groupStage = {
            _id: {
                year: { $isoWeekYear: "$createdAt" },
                week: { $isoWeek: "$createdAt" }
            },
            firstDate: { $min: "$createdAt" },
            clicks: { $sum: 1 }
        };

        sortStage = {
            "_id.year": 1,
            "_id.week": 1
        };

        projectStage = {
            _id: 0,
            label: {
                $dateToString: {
                    format: "%d %b",
                    date: "$firstDate"
                }
            },
            clicks: 1
        };
        break;

    case "12m":
    case "1y":
        startDate = new Date(now - (365 * ONE_DAY));

        groupStage = {
            _id: {
                year: { $year: "$createdAt" },
                month: { $month: "$createdAt" }
            },
            firstDate: { $min: "$createdAt" },
            clicks: { $sum: 1 }
        };

        sortStage = {
            "_id.year": 1,
            "_id.month": 1
        };

        projectStage = {
            _id: 0,
            label: {
                $dateToString: {
                    format: "%b %Y",
                    date: "$firstDate"
                }
            },
            clicks: 1
        };
        break;

    default:
        return res.status(400).json({
            success: false,
            message: "Invalid range"
        });
}

        const graphData = await Analytics.aggregate([
            {
                $match: {
                    url: url._id,
                    createdAt: { $gte: startDate }
                }
            },
            { $group: groupStage },
            { $sort: sortStage },
            { $project: projectStage }
        ]);

        return res.status(200).json({
            success: true,
            range,
            data: graphData
        });

    } catch (error) {
        console.error("Analytics aggregation error:", error);

        return res.status(500).json({
            success: false,
            message: "Error while fetching graph data"
        });
    }
};

export const getAnalyticsBreakdown = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized user"
            });
        }

        const { shortcode } = req.params;

        const url = await UrlShortener.findOne({
            shortcode,
            user: req.user._id
        });

        if (!url) {
            return res.status(404).json({
                success: false,
                message: "URL not found"
            });
        }

        const breakdown = async (field, limit = 10) => {
            return Analytics.aggregate([
                {
                    $match: {
                        url: url._id
                    }
                },
                {
                    $group: {
                        _id: {
                            $ifNull: [`$${field}`, "Unknown"]
                        },
                        clicks: {
                            $sum: 1
                        }
                    }
                },
                {
                    $sort: {
                        clicks: -1
                    }
                },
                {
                    $limit: limit
                },
                {
                    $project: {
                        _id: 0,
                        label: "$_id",
                        clicks: 1
                    }
                }
            ]);
        };

        const [
            countries,
            regions,
            cities,
            devices,
            browsers,
            operatingSystems,
            referrers
        ] = await Promise.all([
            breakdown("country"),
            breakdown("region"),
            breakdown("city"),
            breakdown("device"),
            breakdown("browser"),
            breakdown("os"),
            breakdown("referrer")
        ]);

        return res.status(200).json({
            success: true,
            data: {
                countries,
                regions,
                cities,
                devices,
                browsers,
                operatingSystems,
                referrers
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Error while fetching analytics breakdown"
        });
    }
};