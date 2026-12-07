const config = require("./config");
const { createApp } = require("./app");

if (!config.jwt.secret) {
  console.error(
    "JWT_SECRET 환경 변수가 필요합니다. .env.example을 참고하세요.",
  );
  process.exit(1);
}

const app = createApp();
app.listen(config.port, () => {
  console.log(`server start : http://localhost:${config.port}/`);
});
