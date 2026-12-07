const userDao = require("../models/user");
const AppError = require("../utils/appError");

const getUser = async (id) => {
  const user = await userDao.findById(id);
  if (!user) throw new AppError(404, "USER_NOT_FOUND");
  return user;
};

module.exports = { getUser };
