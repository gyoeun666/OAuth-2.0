const authService = require("../services/auth");

const googleCallback = (req, res) => {
  const accessToken = authService.issueToken(req.user);
  res.status(200).json({ message: "LOGIN_SUCCESS", accessToken });
};

module.exports = { googleCallback };
