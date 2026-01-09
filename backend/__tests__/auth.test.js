process.env.DB_PATH = ":memory:";
const request = require("supertest");
const { app, dbReady } = require("../src/app");

beforeAll(async () => {
  await dbReady;
});

describe("Auth & Tasks API", () => {
  it("logs in with seeded demo credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ username: "demo", password: "password" });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.username).toBe("demo");
  });

  it("rejects unauthenticated task access", async () => {
    const res = await request(app).get("/api/tasks");
    expect(res.status).toBe(401);
  });
});

