const userService = require("../services/user");

const getMe = async (req, res) => {
  const user = await userService.getUser(req.userId);
  res.status(200).json({ user });
};

module.exports = { getMe };
