import { UrlShortener } from "../models/urlshortener.js";
import argon2 from "argon2";
import { UAParser } from "ua-parser-js";
import crypto from "crypto";
import { Analytics } from "../models/analytics.js";
import geoip from "geoip-lite";

export const findShortcode = async (shortcode) => {
  return await UrlShortener.findOne({ shortcode: shortcode });
};

export const AllUrlShorteners = async (userid) => {
  return await UrlShortener.find({ user: userid });
};

export const verifyhashpassword = async (hashedpassword, password) => {
  console.log("hash:", hashedpassword, "| plain:", password);
  return await argon2.verify(hashedpassword, password);
};


export const trackUrlClick = async (req, res, url) => {
  try {
    const rawIp = req.headers["x-forwarded-for"] || req.ip || "";
    let ip = rawIp.split(",")[0].trim();

    if (ip === "::1" || ip === "127.0.0.1") {
      ip = "223.236.99.155";
    }

    const geo = geoip.lookup(ip);
    const country = geo?.country || "Unknown";
    const region = geo?.region || "Unknown";
    const city = geo?.city || "Unknown";

    const referrer = req.headers.referer || "Direct";

    const parser = new UAParser(req.headers["user-agent"]);
    const result = parser.getResult();

    const browser = result.browser.name || "Unknown";
    const os = result.os.name || "Unknown";

    const deviceType = result.device.type;

    const device =
      deviceType === "mobile"
        ? "Mobile"
        : deviceType === "tablet"
          ? "Tablet"
          : "Desktop";

    let visitorId = req.cookies.visitorId;

    if (!visitorId) {
      visitorId = crypto.randomUUID();

      res.cookie("visitorId", visitorId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 1000 * 60 * 60 * 24 * 365,
      });
    }

    await UrlShortener.updateOne(
      { _id: url._id },
      { $inc: { click: 1 } }
    );

    await Analytics.create({
      shortcode: url.shortcode,
      url: url._id,
      user: url.user,
      ip,
      country,
      city,
      region,
      browser,
      os,
      device,
      referrer,
      visitorId,
    });

    console.log("Analytics saved successfully");
  } catch (error) {
    console.error("Analytics DB Save Error:", error);
    throw error;
  }
};
