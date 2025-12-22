const request = require("supertest")
const { expect } = require("chai")

const BASE_URL = process.env.BASE_URL || "http://localhost:3000"

describe("System behavior: fallback and empty results", () => {
  it("returns empty jobs array for unknown recruiterEmail", async () => {
    const res = await request(BASE_URL)
      .get("/api/jobs?recruiterEmail=unknown@example.com")
    expect(res.status).to.equal(200)
    expect(res.body).to.have.property("jobs").that.is.an("array")
  })

  it("applications endpoint requires email", async () => {
    const res = await request(BASE_URL).get("/api/applications")
    expect(res.status).to.equal(400)
  })
})


