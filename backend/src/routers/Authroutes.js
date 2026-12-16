import express from "express"
import { forgotPassword, getme, login, logout, refreshToken, register, resendVerification, resetPassword, verifyEmail, verifyEmailOtp } from "../controller/Authcontroller.js"
import { authmiddleware } from "../middlewares/authmiddleware.js"
import passport from "passport"
import {
  googleCallback,
  saveGoogleReferral,
  verifyGoogleOAuthState,
} from "../controller/GoogleAuthController.js";
const router = express.Router()
router.route("/register").post(register)
router.route("/login").post(login)
router.route("/getme").get(authmiddleware,getme)
router.route("/refresh-token").get(refreshToken)
router.route("/logout").post(authmiddleware,logout)
router.route("/verify-email").get(verifyEmail)
router.route("/verify-email").post(verifyEmailOtp)
router.route("/resendVerificationEmail").post(resendVerification)
router.route("/forgot-password").post(forgotPassword)
router.route("/reset-password").post(resetPassword)

router.get("/google", saveGoogleReferral);

router.get(
  "/google/callback",
  verifyGoogleOAuthState,
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${process.env.FRONTEND_URL}/login?error=google_auth_failed`,
  }),
  googleCallback
);
export default router
