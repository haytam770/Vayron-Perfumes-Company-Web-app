const request = require("supertest")
const { expect } = require("chai")

const BASE_URL = process.env.BASE_URL || "http://localhost:3000"
const unique = () => Date.now()

describe("Job CRUD happy path", () => {
  const email = `rec_${unique()}@example.com`
  const password = "P@ssword123"
  const name = "Recruiter One"
  let jobId

  it("registers a recruiter", async () => {
    const res = await request(BASE_URL)
      .post("/api/auth/register")
      .send({ email, password, name, userType: "recruiter" })
    expect(res.status).to.equal(201)
    expect(res.body).to.have.nested.property("user.role", "RECRUITER")
  })

  it("creates a job as recruiter", async () => {
    const res = await request(BASE_URL)
      .post("/api/jobs")
      .send({
        title: "Perfume Chemist",
        description: "Formulate new scents",
        requirements: "Experience with essential oils",
        salary: "$5000 - $7000/month",
        location: "Remote",
        department: "R&D",
        type: "Full-time",
        userEmail: email,
      })
    expect(res.status).to.equal(201)
    jobId = res.body?.job?.id
    expect(res.body).to.have.property("success", true)
  })

  it("lists jobs", async () => {
    const res = await request(BASE_URL).get("/api/jobs")
    expect(res.status).to.equal(200)
    expect(res.body).to.have.property("jobs").that.is.an("array")
  })

  it("fetches recruiter jobs by email", async () => {
    const res = await request(BASE_URL)
      .get(`/api/jobs?recruiterEmail=${encodeURIComponent(email)}`)
    expect(res.status).to.equal(200)
    expect(res.body).to.have.property("jobs").that.is.an("array")
    if (jobId) {
      const found = res.body.jobs.find((j) => j.id === jobId)
      expect(found).to.exist
    }
  })
})


