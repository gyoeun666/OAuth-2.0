const assert = require("node:assert/strict");
const request = require("supertest");
const { createApp } = require("../app");
const authService = require("../services/auth");
const { stubUserDao, restoreUserDao } = require("./helpers");

const user = { id: 1, email: "test@example.com", name: "tester" };

describe("GET /users/me", () => {
  const app = createApp();
  afterEach(restoreUserDao);

  it("토큰이 없으면 401", async () => {
    const res = await request(app).get("/users/me").expect(401);
    assert.equal(res.body.message, "TOKEN_REQUIRED");
  });

  it("잘못된 토큰이면 401", async () => {
    const res = await request(app)
      .get("/users/me")
      .set("Authorization", "Bearer not-a-jwt")
      .expect(401);
    assert.equal(res.body.message, "INVALID_TOKEN");
  });

  it("유효한 토큰이면 사용자 정보를 반환", async () => {
    stubUserDao({ findById: async (id) => (id === 1 ? user : undefined) });
    const token = authService.issueToken(user);
    const res = await request(app)
      .get("/users/me")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    assert.deepEqual(res.body.user, user);
  });

  it("토큰의 사용자가 없으면 404", async () => {
    stubUserDao({ findById: async () => undefined });
    const token = authService.issueToken({ id: 99 });
    const res = await request(app)
      .get("/users/me")
      .set("Authorization", `Bearer ${token}`)
      .expect(404);
    assert.equal(res.body.message, "USER_NOT_FOUND");
  });

  it("DB 오류는 내부 메시지를 숨기고 500", async () => {
    stubUserDao({
      findById: async () => {
        throw new Error("connection refused");
      },
    });
    const token = authService.issueToken(user);
    const res = await request(app)
      .get("/users/me")
      .set("Authorization", `Bearer ${token}`)
      .expect(500);
    assert.equal(res.body.message, "INTERNAL_SERVER_ERROR");
  });
});

describe("기타 라우트", () => {
  const app = createApp();

  it("GET /health", async () => {
    await request(app).get("/health").expect(200, { status: "ok" });
  });

  it("없는 경로는 404 JSON", async () => {
    await request(app).get("/nope").expect(404, { message: "NOT_FOUND" });
  });
});
