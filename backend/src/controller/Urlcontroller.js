import { success } from "zod";
import { UrlShortener } from "../models/urlshortener.js";
import {
  AllUrlShorteners,
  findShortcode,
  trackUrlClick,
} from "../services/urlshortenerService.js";
import {
  updateUrlSchema,
  urlShortenerSchema,
  verifyPasswordSchema,
} from "../validators/urlvalidator.js";
import { nanoid } from "nanoid";
import mongoose from "mongoose";
import { hashPassword } from "../services/authservices.js";
import { verifyhashpassword } from "../services/urlshortenerService.js";
import { CREDIT_CONFIG } from "../../config/credit.js";
import { User } from "../models/user.js";
import { UAParser } from "ua-parser-js";
import { Analytics } from "../models/analytics.js";
import crypto from "crypto";

import geoip from "geoip-lite";


export const createShortUrl = async (req, res) => {
  let session;
  try {
    const requiredcredit = req.requiredcredit;

    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized. User not found." });
    }
    const user = req.user;

    const validationResult = urlShortenerSchema.safeParse(req.body);
    console.log(req.body);
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "error in validation",
        error: validationResult.error.issues[0].message,
      });
    }

    const {
      originalUrl,
      shortcode: UserShortCode,
      title,
      isProtected,
      password,
    } = validationResult.data;

    const existTitle = await UrlShortener.findOne({
      title,
      user: req.user._id,
    });
    if (existTitle) {
      return res.status(409).json({
        success: false,
        message: "Title already exists",
      });
    }

    let finalShortCode;
    if (UserShortCode && UserShortCode.trim() !== "") {
      const existShortcode = await findShortcode(UserShortCode);
      if (existShortcode) {
        return res.status(409).json({
          message: "Shortcode already exists. Please try another one.",
        });
      }
      finalShortCode = UserShortCode;
    } else {
      let isexist;
      do {
        finalShortCode = nanoid(9);
        isexist = await findShortcode(finalShortCode);
      } while (isexist);
    }

    let hashedpassword = null;

    if (isProtected) {
      if (!password) {
        return res.status(400).json({
          success: false,
          message: "password is required for protected url.",
        });
      }
      hashedpassword = await hashPassword(password);
    }

    session = await mongoose.startSession();
    session.startTransaction();
    const UpdatedUser = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        credits: { $gte: requiredcredit },
      },
      {
        $inc: { credits: -requiredcredit },
      },
      {
        new: true,
        session,
      },
    );

    if (!UpdatedUser) {
      await session.abortTransaction();
      return res.status(403).json({
        success: false,
        message: "Insufficient credits",
      });
    }

    const urlshortener = await UrlShortener.create(
      [
        {
          title,
          originalUrl,
          shortcode: finalShortCode,
          user: req.user._id,
          isProtected,
          password: hashedpassword,
          creditCost: requiredcredit,
        },
      ],
      { session },
    );

    await session.commitTransaction();

    return res.status(201).json({
      success: true,
      message: "URL shortener created successfully",
      data: urlshortener,
    });
  } catch (error) {
    if (session?.inTransaction()) {
      await session.abortTransaction();
    }
    return res.status(500).json({ success: false, message: error.message });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

export const myUrlShorteners = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }
    const urlShorteners = await AllUrlShorteners(req.user._id);

    if (!urlShorteners || urlShorteners.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No URLs created yet.",
      });
    }
    console.log(urlShorteners);

    return res.status(200).json({
      success: true,
      urlShorteners: urlShorteners,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const getUrlById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid URL id" });
    }

    const url = await UrlShortener.findOne({ _id: id, user: req.user._id });
    if (!url) return res.status(404).json({ message: "URL not found" });
    res.json({ url });
  } catch (error) {
    console.error("getUrlById error:", error);
    res.status(500).json({ message: "Something went wrong" });
  }
};

export const updateShortUrl = async (req, res) => {
  console.log("update route");
  let session = null;
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const { id: urlId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(urlId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid URL id",
      });
    }

    const validationResult = updateUrlSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: validationResult.error.issues[0].message,
      });
    }
    const { originalUrl, title, isProtected, password, newpassword } =
      validationResult.data;
    session = await mongoose.startSession();
    console.log("consoleing");
    console.log(originalUrl, title, isProtected, password, newpassword);
    session.startTransaction();
    const urlExist = await UrlShortener.findOne({
      _id: urlId,
      user: userId,
    }).session(session);

    if (!urlExist) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: "URL not found",
      });
    }

    let totalcost = 0;
    let wasProtected = urlExist.isProtected;

    if (wasProtected) {
      if (!password) {
        await session.abortTransaction();
        return res.status(400).json({
          success: false,
          message: "current password is required",
        });
      }
      const passwordCheck = await verifyhashpassword(
        urlExist.password,
        password,
      );
      if (!passwordCheck) {
        await session.abortTransaction();
        return res.status(400).json({
          success: false,
          message: "password is wrong",
        });
      }
      if (isProtected === false) {
        urlExist.isProtected = false;
        urlExist.password = null;
      }

      if (isProtected === true) {
        if (newpassword) {
          const samepassword = await verifyhashpassword(
            urlExist.password,
            newpassword,
          );
          if (samepassword) {
            await session.abortTransaction();
            return res.status(400).json({
              success: false,
              message: "newpassword should be difference from password",
            });
          }
          totalcost += CREDIT_CONFIG.PASSWORD_CHANGE_COST;
          console.log("new password ke liye 5 ");
          urlExist.password = await hashPassword(newpassword);
        }
      }
    }

   
    if (!wasProtected && isProtected === true) {
      if (!password) {
        await session.abortTransaction();
        return res.status(400).json({
          message: "password is required",
        });
      }
      console.log("unprote to prodfjbh");
      totalcost += CREDIT_CONFIG.NORMALURL_TO_PROTECTED_COST;
      console.log("2 kat gaya protect ko true ke liye");
      urlExist.password = await hashPassword(password);
      urlExist.isProtected = true;
    }

    if (title) {
      const titleTaken = await UrlShortener.findOne({
        title,
        user: userId,
        _id: { $ne: urlId },
      }).session(session);

      if (titleTaken) {
        await session.abortTransaction();
        return res.status(400).json({
          success: false,
          message: "Title already exists",
        });
      }
      if (urlExist.title !== title) {
        totalcost += CREDIT_CONFIG.TITLE_UPDATE_COST;
        console.log("title ke liye 5");
      }
      urlExist.title = title;
    }

    if (originalUrl && originalUrl !== urlExist.originalUrl) {
      totalcost += CREDIT_CONFIG.ORIGINALURL_UPDATE_COST;
      console.log("url ko change 5");
      urlExist.originalUrl = originalUrl;
    }

    let updateduser = await User.findOneAndUpdate(
      { _id: req.user._id, credits: { $gte: totalcost } },
      { $inc: { credits: -totalcost } },
      { new: true, session },
    );

    if (!updateduser) {
      await session.abortTransaction();
      return res.status(403).json({
        success: false,
        message: "insufficient credits",
      });
    }
    await urlExist.save({ session });
    await session.commitTransaction();

    return res.status(200).json({
      success: true,
      message: "URL updated successfully",
    });
  } catch (error) {
    if (session?.inTransaction()) {
      await session.abortTransaction();
    }
    console.log("error", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

export const deleteShortUrl = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized User",
      });
    }

    const { id: urlId } = req.params;
    const userId = req.user._id;
    const deletedUrl = await UrlShortener.findOneAndDelete({
      _id: urlId,
      user: userId,
    });

    if (!deletedUrl) {
      return res.status(404).json({
        success: false,
        message: "URL not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "url deleted successfully",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const redirecturl = async (req, res) => {
  try {
    const { shortcode } = req.params;
    const url = await UrlShortener.findOne({ shortcode });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: "url is not found",
      });
    }

    if (url.isProtected) {
      return res.redirect(
        302,
        `${process.env.FRONTEND_URL}/protected/${shortcode}`,
      );
    }

    const rawIp = req.headers["x-forwarded-for"] || req.ip || "";
    let ip = rawIp.split(",")[0].trim();

    if (ip === "::1" || ip === "127.0.0.1") {
      ip = "223.236.99.155";
    }

    const geo = geoip.lookup(ip);
    const country = geo ? geo.country : "Unknown";
    const region = geo ? geo.region : "Unknown";
    const city = geo ? geo.city : "Unknown";

    const referrer = req.headers.referer || "Direct";
    const parser = new UAParser(req.headers["user-agent"]);
    const result = parser.getResult();
    const browser = result.browser.name || "Unknown";
    const os = result.os.name || "Unknown";
    const device = result.device.type || "Desktop";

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

    const isPrefetch =
      req.headers["sec-purpose"]?.includes("prefetch") ||
      req.headers["sec-purpose"]?.includes("prerender");

    res.redirect(302, url.originalUrl);

    if (!isPrefetch) {
      process.nextTick(async () => {
        try {
          (await UrlShortener.updateOne(
            { _id: url._id },
            { $inc: { click: 1 } },
          ),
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
            }));
        } catch (dbErr) {
          console.error("Analytics DB Save Error:", dbErr);
        }
      });
    }
  } catch (error) {
    console.error("Redirect Error:", error);
    return res.status(500).json({
      success: false,
      message: "server error in redirect",
    });
  }
};

export const verifyPassword = async (req, res) => {
  try {
    console.log("verfiy");
    const validationResult = verifyPasswordSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        error: validationResult.error.issues[0].message,
      });
    }
    const { shortcode, password } = validationResult.data;

    const existShortcode = await UrlShortener.findOne({ shortcode });

    if (!existShortcode) {
      return res.status(404).json({ message: "shortcode not found" });
    }

    if (!existShortcode.isProtected) {
      return res
        .status(400)
        .json({ success: false, message: "this url is not protected" });
    }

    const comparepassword = await verifyhashpassword(
      existShortcode.password,
      password,
    );
    console.log(comparepassword);
    if (!comparepassword) {
      return res.status(401).json({
        success: false,
        message: "Incorrect password.",
      });
    }

    await trackUrlClick(req, res, existShortcode);

    return res.status(200).json({
      success: true,
      redirecturl: existShortcode.originalUrl,
    });
  } catch (error) {
    console.log("error", error);
    return res.status(500).json({
      message: "server eror",
    });
  }
};

export const getUrlStats = async (req, res) => {
  try {
    const UserId = req.user._id;
    console.log(req.user);
    const credit = req.user.credits;
    const giftPoints = req.user.giftPoints;
    const totalLink = await UrlShortener.countDocuments({ user: UserId });
    const protectedurl = await UrlShortener.countDocuments({
      user: UserId,
      isProtected: true,
    });
    const normalurls = await UrlShortener.countDocuments({
      user: UserId,
      isProtected: false,
    });
    const clicksResult = await UrlShortener.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(UserId) } },
      { $group: { _id: null, totalClicks: { $sum: "$click" } } },
    ]);

    const totalClicks = clicksResult[0]?.totalClicks || 0;

    console.log(UserId);
    return res.status(200).json({
      success: true,
      credit,
      giftPoints,
      totalLink,
      protectedurl,
      normalurls,
      totalClicks,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
