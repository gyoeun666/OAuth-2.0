const authService = require("../services/auth");
const AppError = require("../utils/appError");

const validateToken = (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new AppError(401, "TOKEN_REQUIRED");
  }
  req.userId = Number(authService.verifyToken(token).sub);
  next();
};

module.exports = { validateToken };
