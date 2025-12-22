const request = require("supertest")
const { expect } = require("chai")

const BASE_URL = process.env.BASE_URL || "http://localhost:3000"
const unique = () => Date.now()

describe("User creation and login", () => {
  const email = `js_${unique()}@example.com`
  const password = "P@ssword123"
  const name = "Job Seeker One"

  it("registers a job seeker", async () => {
    const res = await request(BASE_URL)
      .post("/api/auth/register")
      .send({ email, password, name, userType: "job-seeker" })
    expect(res.status).to.equal(201)
    expect(res.body).to.have.nested.property("user.role", "JOB_SEEKER")
  })

  it("logs in with correct credentials", async () => {
    const res = await request(BASE_URL)
      .post("/api/auth/login")
      .send({ email, password })
    expect(res.status).to.equal(200)
    expect(res.body).to.have.nested.property("user.role", "JOB_SEEKER")
    expect(res.body).to.have.nested.property("user.capabilities").that.is.an("array")
  })
})


