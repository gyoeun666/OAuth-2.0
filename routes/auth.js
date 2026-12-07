const express = require("express");
const passport = require("passport");
const { isGoogleConfigured } = require("../config/passport");
const authController = require("../controllers/auth");

const router = express.Router();

router.use("/google", (_req, res, next) => {
  if (!isGoogleConfigured()) {
    return res.status(503).json({ message: "GOOGLE_OAUTH_NOT_CONFIGURED" });
  }
  next();
});

router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  }),
);

router.get(
  "/google/callback",
  passport.authenticate("google", { session: false }),
  authController.googleCallback,
);

module.exports = router;
