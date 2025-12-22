const request = require("supertest")
const { expect } = require("chai")

const BASE_URL = process.env.BASE_URL || "http://localhost:3000"

describe("Load: multiple parallel job fetches", function () {
  this.timeout(8000) // allow more time under load

  it("handles 20 concurrent GET /api/jobs", async () => {
    const calls = Array.from({ length: 20 }, () => request(BASE_URL).get("/api/jobs"))
    const results = await Promise.all(calls)
    results.forEach((res) => {
      expect(res.status).to.equal(200)
      expect(res.body).to.have.property("success", true)
    })
  })
})

