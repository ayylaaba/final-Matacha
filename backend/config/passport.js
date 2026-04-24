import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import Models from "../models/Models.js";

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "https://localhost/api/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;

        // check if user exists
        const users = await Models.User.filter({ email });
        let user = users[0];

        // create user if not exists
        if (!user) {
          user = await Models.User.create({
            username:
              profile.displayName.replace(/\s/g, "") +
              Math.floor(Math.random() * 10000),
            email: email,
            password: null,
            is_verified: true,
            is_active: true,
          });

          console.log("✅ OAuth user created:", user.id);
        }

        return done(null, user);
      } catch (err) {
        console.error("OAuth error:", err);
        return done(err, null);
      }
    }
  )
);

export default passport;