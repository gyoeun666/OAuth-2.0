const express = require("express");
const authRouter = require("./auth");
const userRouter = require("./user");

const router = express.Router();

router.get("/health", (_req, res) => res.json({ status: "ok" }));
router.use("/auth", authRouter);
router.use("/users", userRouter);

module.exports = router;
