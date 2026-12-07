const jwt = require("jsonwebtoken");
const config = require("../config");
const userDao = require("../models/user");
const AppError = require("../utils/appError");

const findOrCreateGoogleUser = async (profile) => {
  const existing = await userDao.findBySnsId("google", profile.id);
  if (existing) return existing;

  const email = profile.emails?.[0]?.value;
  if (!email) throw new AppError(400, "GOOGLE_EMAIL_NOT_PROVIDED");

  return userDao.createUser({
    email,
    name: profile.displayName || email.split("@")[0],
    provider: "google",
    snsId: profile.id,
  });
};

const issueToken = (user) =>
  jwt.sign({ sub: String(user.id) }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });

const verifyToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch {
    throw new AppError(401, "INVALID_TOKEN");
  }
};

module.exports = { findOrCreateGoogleUser, issueToken, verifyToken };
