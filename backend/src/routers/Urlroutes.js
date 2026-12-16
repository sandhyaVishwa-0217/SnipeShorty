import express from "express"
import { authmiddleware } from "../middlewares/authmiddleware.js"
import { createShortUrl, deleteShortUrl, getUrlById, getUrlStats, myUrlShorteners, redirecturl, updateShortUrl, verifyPassword } from "../controller/Urlcontroller.js";
import { checkCreditsMiddleware} from "../middlewares/checkCreditsmiddleware.js";
import { verifyCredits } from "../middlewares/verifyCredits.js";
import { CREDIT_CONFIG } from "../../config/credit.js";


const Urlrouter = express.Router()
Urlrouter.route("/code/:shortcode").get(redirecturl)
Urlrouter.route("/verify-password").post(verifyPassword)
Urlrouter.use(authmiddleware);
Urlrouter.route("/shorten").post(checkCreditsMiddleware,createShortUrl)
Urlrouter.route("/myurls").get(myUrlShorteners)
Urlrouter.route("/id/:id").patch(verifyCredits(CREDIT_CONFIG.MINIMUM_CREDIT),updateShortUrl)
Urlrouter.route("/id/:id").delete(deleteShortUrl)
Urlrouter.route("/id/:id").get(getUrlById)
Urlrouter.route("/stats").get(getUrlStats)

export default Urlrouter;
