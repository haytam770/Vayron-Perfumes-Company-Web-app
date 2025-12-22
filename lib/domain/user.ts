export type NormalizedUserRole = "JOB_SEEKER" | "RECRUITER" | "ADMIN"

export interface BaseUserProps {
  email: string
  name?: string
  userType: string
  registeredDate?: Date | string
}

function normalizeUserRole(userType: string): NormalizedUserRole {
  const normalized = userType.trim().toUpperCase()
  
  if (normalized === "RECRUITER" || normalized === "EMPLOYER") {
    return "RECRUITER"
  }
  if (normalized === "ADMIN" || normalized === "ADMINISTRATOR") {
    return "ADMIN"
  }
  
  return "JOB_SEEKER"
}

abstract class BaseUser {
  protected props: BaseUserProps
  protected role: NormalizedUserRole

  constructor(props: BaseUserProps) {
    this.role = normalizeUserRole(props.userType)
    this.props = { ...props, userType: this.role }
  }

  get email() {
    return this.props.email
  }

  get name() {
    return this.props.name || "User"
  }

  get userType(): NormalizedUserRole {
    return this.role
  }

  get registeredDate() {
    return this.props.registeredDate
      ? new Date(this.props.registeredDate)
      : undefined
  }

  abstract getCapabilities(): string[]

  toJSON() {
    return {
      email: this.email,
      name: this.name,
      userType: this.userType,
      registeredDate: this.registeredDate,
      capabilities: this.getCapabilities(),
    }
  }
}

class RecruiterUser extends BaseUser {
  getCapabilities() {
    return [
      "post:jobs",
      "review:applications",
      "schedule:interviews",
      "view:candidates",
    ]
  }
}

class JobSeekerUser extends BaseUser {
  constructor(props: BaseUserProps) {
    super({ ...props, userType: "JOB_SEEKER" })
    // Explicitly enforce the role for hard refresh scenarios
    this.role = "JOB_SEEKER"
    this.props = { ...this.props, userType: "JOB_SEEKER" }
  }
  getCapabilities() {
    return [
      "apply:jobs",
      "view:applications",
      "manage:profile",
      "save:jobs",
    ]
  }
}

class AdminUser extends BaseUser {
  getCapabilities() {
    return [
      "manage:users",
      "view:reports",
      "moderate:jobs",
      "configure:system",
    ]
  }
}

/**
 * Factory function to create user class instances from Prisma data
 * Maps database User model to appropriate TypeScript class (Inheritance Pattern)
 */
export function createUserFromPrisma(prismaUser: {
  id: string
  email: string
  name: string
  role: "JOB_SEEKER" | "RECRUITER" | "ADMIN"
  createdAt: Date
}): RecruiterUser | JobSeekerUser | AdminUser {
  const props: BaseUserProps = {
    email: prismaUser.email,
    name: prismaUser.name,
    userType: prismaUser.role,
    registeredDate: prismaUser.createdAt,
  }

  switch (prismaUser.role) {
    case "RECRUITER":
      return new RecruiterUser(props)
    case "ADMIN":
      return new AdminUser(props)
    case "JOB_SEEKER":
    default:
      return new JobSeekerUser(props)
  }
}

/**
 * Factory function for creating user instances from plain data (client-side)
 */
export function createUser(data: {
  email: string
  name?: string
  userType: string
  registeredDate?: Date | string
}): RecruiterUser | JobSeekerUser | AdminUser {
  const normalizedType = normalizeUserRole(data.userType)
  
  const props: BaseUserProps = {
    email: data.email,
    name: data.name,
    userType: normalizedType,
    registeredDate: data.registeredDate,
  }

  switch (normalizedType) {
    case "RECRUITER":
      return new RecruiterUser(props)
    case "ADMIN":
      return new AdminUser(props)
    case "JOB_SEEKER":
    default:
      return new JobSeekerUser(props)
  }
}

export { BaseUser, RecruiterUser, JobSeekerUser, AdminUser }

