const request = require("supertest")
const { expect } = require("chai")

const BASE_URL = process.env.BASE_URL || "http://localhost:3000"

describe("Data validation: missing fields", () => {
  it("rejects job creation without title", async () => {
    const res = await request(BASE_URL)
      .post("/api/jobs")
      .send({ description: "x", location: "y", department: "z", userEmail: "nope@example.com" })
    expect(res.status).to.equal(400)
  })

  it("rejects registration with short password", async () => {
    const res = await request(BASE_URL)
      .post("/api/auth/register")
      .send({ email: "short@example.com", password: "short", name: "Short", userType: "job-seeker" })
    expect(res.status).to.equal(400)
  })
})


