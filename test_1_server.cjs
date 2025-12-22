const request = require("supertest")
const { expect } = require("chai")

const BASE_URL = process.env.BASE_URL || "http://localhost:3000"

describe("Server startup & health", function () {
  this.timeout(8000) // allow time for dev server to respond

  it("responds on base URL", async () => {
    const res = await request(BASE_URL).get("/")
    expect(res.status).to.be.oneOf([200, 301, 302])
  })

  it("jobs endpoint responds", async () => {
    const res = await request(BASE_URL).get("/api/jobs")
    expect(res.status).to.equal(200)
    expect(res.body).to.have.property("success", true)
  })
})

