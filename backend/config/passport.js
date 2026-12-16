import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const googleUser = {
          googleId: profile.id,
          email: profile.emails?.[0]?.value?.toLowerCase(),
          username: profile.displayName,
          isEmailVerified: profile._json.email_verified,
        };

        if (!googleUser.email || googleUser.isEmailVerified !== true) {
          return done(null, false);
        }

        return done(null, googleUser);
      } catch (error) {
        return done(error, null);
      }
    }
  )
);

export default passport;