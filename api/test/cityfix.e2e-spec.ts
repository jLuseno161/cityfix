import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module.js";

describe("CityFix API (e2e)", () => {
  let app: INestApplication;
  let residentToken: string;
  let adminToken: string;
  let categoryId: number;
  let reportId: number;

  const password = "Password123!";
  const email = `resident_${Date.now()}@test.com`;
  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    const http = app.getHttpServer();

    await request(http).post("/auth/register").send({ name: "E2E Resident", email, password }).expect(201);
    residentToken = (await request(http).post("/auth/login").send({ email, password }).expect(201)).body.accessToken;
    adminToken = (await request(http).post("/auth/login").send({ email: "admin@cityfix.test", password }).expect(201)).body.accessToken;

    categoryId = (await request(http).get("/categories").expect(200)).body[0].id;

    const created = await request(http)
      .post("/reports")
      .set(auth(residentToken))
      .send({ title: "E2E test report", description: "Created by the e2e suite", area: "Test Area", categoryId })
      .expect(201);
    reportId = created.body.id;
  }, 30000);

  afterAll(async () => {
    await app.close();
  });

  it("rejects creating a report without a token (401)", () => {
    return request(app.getHttpServer())
      .post("/reports")
      .send({ title: "No auth", description: "No auth here", area: "X", categoryId })
      .expect(401);
  });

  it("rejects an invalid report payload (400)", () => {
    return request(app.getHttpServer())
      .post("/reports")
      .set(auth(residentToken))
      .send({ title: "x" })
      .expect(400);
  });

  it("stops a resident changing a report status (403)", () => {
    return request(app.getHttpServer())
      .patch(`/admin/reports/${reportId}/status`)
      .set(auth(residentToken))
      .send({ status: "IN_PROGRESS" })
      .expect(403);
  });

  it("allows one upvote and rejects a duplicate (409)", async () => {
    const http = app.getHttpServer();
    await request(http).post(`/reports/${reportId}/upvote`).set(auth(residentToken)).expect(201);
    await request(http).post(`/reports/${reportId}/upvote`).set(auth(residentToken)).expect(409);
  });

  it("rejects an illegal status jump even for an admin (400)", () => {
    return request(app.getHttpServer())
      .patch(`/admin/reports/${reportId}/status`)
      .set(auth(adminToken))
      .send({ status: "RESOLVED" })
      .expect(400);
  });

  it("lets an admin move a report forward and records it on the timeline", async () => {
    const http = app.getHttpServer();
    await request(http)
      .patch(`/admin/reports/${reportId}/status`)
      .set(auth(adminToken))
      .send({ status: "IN_PROGRESS", note: "Team assigned" })
      .expect(200);

    const res = await request(http).get(`/reports/${reportId}`).expect(200);
    expect(res.body.status).toBe("IN_PROGRESS");
    expect(res.body.updates.map((u: any) => u.status)).toEqual(["REPORTED", "IN_PROGRESS"]);
  });
});
