"use client"

import { createUser, BaseUser, RecruiterUser, JobSeekerUser, AdminUser, NormalizedUserRole } from "@/lib/domain/user"

/**
 * Client-side utility to manage user class instances
 * Reconstructs class instances from localStorage data
 */

export interface StoredUserData {
  id: string
  email: string
  name: string
  role: NormalizedUserRole
  capabilities: string[]
  registeredDate?: string
}

/**
 * Store user class instance data in localStorage
 */
export function storeUserInstance(user: BaseUser, userId?: string): void {
  if (typeof window === "undefined") return

  const userData: StoredUserData = {
    id: userId || "",
    email: user.email,
    name: user.name,
    role: user.userType,
    capabilities: user.getCapabilities(),
    registeredDate: user.registeredDate?.toISOString(),
  }

  localStorage.setItem("userInstance", JSON.stringify(userData))
  localStorage.setItem("isAuthenticated", "true")
  localStorage.setItem("userEmail", user.email)
  localStorage.setItem("userType", user.userType.toLowerCase())
  // Standardize Keys: Store role using exact key 'userRole' for layout fallback
  localStorage.setItem("userRole", user.userType) // Store as "JOB_SEEKER" (uppercase)
}

/**
 * Retrieve and reconstruct user class instance from localStorage
 */
export function getUserInstance(): RecruiterUser | JobSeekerUser | AdminUser | null {
  if (typeof window === "undefined") return null

  const stored = localStorage.getItem("userInstance")
  if (!stored) return null

  try {
    const userData: StoredUserData = JSON.parse(stored)
    return createUser({
      email: userData.email,
      name: userData.name,
      userType: userData.role,
      registeredDate: userData.registeredDate,
    })
  } catch (error) {
    console.error("Failed to reconstruct user instance:", error)
    return null
  }
}

/**
 * Clear user instance from localStorage
 */
export function clearUserInstance(): void {
  if (typeof window === "undefined") return

  localStorage.removeItem("userInstance")
  localStorage.removeItem("isAuthenticated")
  localStorage.removeItem("userEmail")
  localStorage.removeItem("userType")
  localStorage.removeItem("userRole")
}

/**
 * Check if user has a specific capability
 */
export function hasCapability(capability: string): boolean {
  const user = getUserInstance()
  if (!user) return false
  return user.getCapabilities().includes(capability)
}

/**
 * Check if user is a specific type
 */
export function isUserType(type: "JOB_SEEKER" | "RECRUITER" | "ADMIN"): boolean {
  const user = getUserInstance()
  if (!user) return false
  return user.userType === type
}

