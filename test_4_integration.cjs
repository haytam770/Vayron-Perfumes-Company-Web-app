const request = require("supertest")
const { expect } = require("chai")

const BASE_URL = process.env.BASE_URL || "http://localhost:3000"
const unique = () => `${Date.now()}_${Math.floor(Math.random() * 1e6)}`

describe("Integration flow: recruiter -> job -> seeker view", () => {
  const recEmail = `rec_${unique()}@example.com`
  const seekerEmail = `js_${unique()}@example.com`
  const password = "P@ssword123"
  let jobId

  it("register recruiter and job seeker", async () => {
    const rec = await request(BASE_URL)
      .post("/api/auth/register")
      .send({ email: recEmail, password, name: "Recruiter", userType: "recruiter" })
    expect(rec.status).to.equal(201)

    const js = await request(BASE_URL)
      .post("/api/auth/register")
      .send({ email: seekerEmail, password, name: "Seeker", userType: "job-seeker" })
    expect(js.status).to.equal(201)
  })

  it("recruiter posts a job", async () => {
    const res = await request(BASE_URL)
      .post("/api/jobs")
      .send({
        title: "Brand Manager",
        description: "Manage perfume brand launches",
        requirements: "3+ years marketing",
        salary: "$4000-6000",
        location: "Paris",
        department: "Marketing",
        type: "Full-time",
        userEmail: recEmail,
      })
    expect(res.status).to.equal(201)
    jobId = res.body?.job?.id
    expect(jobId).to.be.a("string")
  })

  it("job seeker can view the posted job", async () => {
    const res = await request(BASE_URL).get("/api/jobs")
    expect(res.status).to.equal(200)
    const found = res.body.jobs.find((j) => j.id === jobId)
    expect(found).to.exist
  })
})

