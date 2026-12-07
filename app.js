const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const passport = require("passport");
const { configurePassport } = require("./config/passport");
const router = require("./routes");
const { errorHandler, notFound } = require("./middlewares/errorHandler");

const createApp = () => {
  configurePassport();

  const app = express();
  app.use(cors());
  app.use(express.json());
  if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));
  app.use(passport.initialize());
  app.use(router);
  app.use(notFound);
  app.use(errorHandler);

  return app;
};

module.exports = { createApp };
