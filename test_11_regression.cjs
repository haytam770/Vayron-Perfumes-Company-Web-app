const request = require("supertest")
const { expect } = require("chai")

const BASE_URL = process.env.BASE_URL || "http://localhost:3000"
const unique = () => Date.now()

describe("Regression: role casing and login response", () => {
  const adminEmail = `admin_${unique()}@example.com`
  const password = "P@ssword123"

  it("registers admin with correct role casing", async () => {
    const res = await request(BASE_URL)
      .post("/api/auth/register")
      .send({ email: adminEmail, password, name: "Admin", userType: "admin" })
    expect(res.status).to.equal(201)
    expect(res.body).to.have.nested.property("user.role", "ADMIN")
  })

  it("login returns capabilities array", async () => {
    const res = await request(BASE_URL)
      .post("/api/auth/login")
      .send({ email: adminEmail, password })
    expect(res.status).to.equal(200)
    expect(res.body).to.have.nested.property("user.capabilities").that.is.an("array")
  })
})


