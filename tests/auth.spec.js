const assert = require("node:assert/strict");
const request = require("supertest");
const jwt = require("jsonwebtoken");
const { createApp } = require("../app");
const authService = require("../services/auth");
const { stubUserDao, restoreUserDao } = require("./helpers");

describe("GET /auth/google", () => {
  it("Google 로그인 페이지로 리다이렉트", async () => {
    const res = await request(createApp()).get("/auth/google").expect(302);
    const url = new URL(res.headers.location);
    assert.equal(url.hostname, "accounts.google.com");
    assert.equal(url.searchParams.get("client_id"), "test-client-id");
    assert.equal(url.searchParams.get("scope"), "profile email");
  });
});

describe("authService.findOrCreateGoogleUser", () => {
  afterEach(restoreUserDao);

  const profile = {
    id: "google-123",
    displayName: "Tester",
    emails: [{ value: "tester@example.com" }],
  };

  it("이미 가입한 사용자는 그대로 반환", async () => {
    const existing = { id: 7, email: "tester@example.com" };
    let created = false;
    stubUserDao({
      findBySnsId: async (provider, snsId) =>
        provider === "google" && snsId === "google-123" ? existing : undefined,
      createUser: async () => {
        created = true;
      },
    });
    assert.equal(await authService.findOrCreateGoogleUser(profile), existing);
    assert.equal(created, false);
  });

  it("처음 로그인하면 사용자를 만든다", async () => {
    let input;
    stubUserDao({
      findBySnsId: async () => undefined,
      createUser: async (data) => {
        input = data;
        return { id: 8, ...data };
      },
    });
    const user = await authService.findOrCreateGoogleUser(profile);
    assert.equal(user.id, 8);
    assert.deepEqual(input, {
      email: "tester@example.com",
      name: "Tester",
      provider: "google",
      snsId: "google-123",
    });
  });

  it("이메일이 없으면 400", async () => {
    stubUserDao({ findBySnsId: async () => undefined });
    await assert.rejects(
      authService.findOrCreateGoogleUser({ id: "x", emails: [] }),
      { statusCode: 400, message: "GOOGLE_EMAIL_NOT_PROVIDED" },
    );
  });
});

describe("authService.issueToken", () => {
  it("sub에 사용자 id를 담고 만료 시간을 둔다", () => {
    const payload = jwt.verify(
      authService.issueToken({ id: 5 }),
      "test-secret",
    );
    assert.equal(payload.sub, "5");
    assert.ok(payload.exp > payload.iat);
  });
});
