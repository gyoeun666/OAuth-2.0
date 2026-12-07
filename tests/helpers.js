const userDao = require("../models/user");

const originals = { ...userDao };

// 테스트마다 DB 대신 쓸 가짜 함수로 바꾼다
const stubUserDao = (overrides) => Object.assign(userDao, overrides);
const restoreUserDao = () => Object.assign(userDao, originals);

module.exports = { stubUserDao, restoreUserDao };
