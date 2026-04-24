import express from "express";
import passport from "passport";
import { generateToken } from "../utils/jwt.js";
import Models from "../models/Models.js";

const router = express.Router();

router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);

router.get("/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/login",
    session: false,
  }),
  (req, res) => {
    const token = generateToken(req.user);
    
    res.cookie("access_token", token, {
      httpOnly: false, // or true if you handle auth differently
      path: "/",
      sameSite: "lax",
      secure: true, // if HTTPS
    });
    res.redirect(
      `${process.env.FRONTEND_URL}/oauth-success?token=${token}&userId=${req.user.id}`
    );
    // res.redirect(`${process.env.FRONTEND_URL}/edit?userId=${req.user.id}`);
    // `${process.env.FRONTEND_URL}/oauth-success?token=${token}&userId=${req.user.id}`
  }
);

export default router;