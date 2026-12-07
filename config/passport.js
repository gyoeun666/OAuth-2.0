const passport = require("passport");
const { Strategy: GoogleStrategy } = require("passport-google-oauth20");
const config = require("./index");
const authService = require("../services/auth");

const isGoogleConfigured = () =>
  Boolean(config.google.clientID && config.google.clientSecret);

const configurePassport = () => {
  if (!isGoogleConfigured()) return false;

  passport.use(
    new GoogleStrategy(
      {
        clientID: config.google.clientID,
        clientSecret: config.google.clientSecret,
        callbackURL: config.google.callbackURL,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const user = await authService.findOrCreateGoogleUser(profile);
          done(null, user);
        } catch (err) {
          done(err);
        }
      },
    ),
  );
  return true;
};

module.exports = { configurePassport, isGoogleConfigured };
