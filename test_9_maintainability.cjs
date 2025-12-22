const request = require("supertest")
const { expect } = require("chai")

const BASE_URL = process.env.BASE_URL || "http://localhost:3000"

describe("Maintainability: consistent response shape", () => {
  it("jobs response has success and jobs array", async () => {
    const res = await request(BASE_URL).get("/api/jobs")
    expect(res.status).to.equal(200)
    expect(res.body).to.have.property("success", true)
    expect(res.body).to.have.property("jobs").that.is.an("array")
  })
})


