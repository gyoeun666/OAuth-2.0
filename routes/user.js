const express = require("express");
const { validateToken } = require("../middlewares/auth");
const userController = require("../controllers/user");

const router = express.Router();

router.get("/me", validateToken, userController.getMe);

module.exports = router;
