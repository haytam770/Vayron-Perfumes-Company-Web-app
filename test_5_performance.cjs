const request = require("supertest")
const { expect } = require("chai")

const BASE_URL = process.env.BASE_URL || "http://localhost:3000"

describe("Performance: GET /api/jobs", () => {
  it("responds within 1s", async () => {
    const start = Date.now()
    const res = await request(BASE_URL).get("/api/jobs")
    const elapsed = Date.now() - start
    expect(res.status).to.equal(200)
    expect(elapsed).to.be.below(1000)
  })
})


