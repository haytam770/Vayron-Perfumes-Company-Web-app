const request = require("supertest")
const { expect } = require("chai")

const BASE_URL = process.env.BASE_URL || "http://localhost:3000"
const unique = () => Date.now()

describe("Security: role enforcement on job creation", () => {
  const seekerEmail = `sec_js_${unique()}@example.com`
  const password = "P@ssword123"

  it("registers a job seeker", async () => {
    const res = await request(BASE_URL)
      .post("/api/auth/register")
      .send({ email: seekerEmail, password, name: "Sec Seeker", userType: "job-seeker" })
    expect(res.status).to.equal(201)
  })

  it("prevents job creation by non-recruiter", async () => {
    const res = await request(BASE_URL)
      .post("/api/jobs")
      .send({
        title: "Should Fail",
        description: "Not recruiter",
        requirements: "None",
        salary: "$1000",
        location: "Nowhere",
        department: "None",
        type: "Contract",
        userEmail: seekerEmail,
      })
    expect(res.status).to.be.oneOf([403, 404])
  })
})


