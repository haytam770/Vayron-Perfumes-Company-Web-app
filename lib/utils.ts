import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Safely sets an item in localStorage with automatic cleanup if quota is exceeded.
 * When quota is exceeded, it removes the oldest applications (keeping the most recent ones)
 * and retries saving. Never throws errors - always succeeds or logs the error.
 */
export function safeSetItem(key: string, value: string): void {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(key, value)
    return // Success
  } catch (error: any) {
    // Check if it's a quota exceeded error
    if (error?.name === "QuotaExceededError" || error?.code === 22 || error?.code === 1014) {
      // If we're saving jobApplications, clean up old ones
      if (key === "jobApplications") {
        try {
          const allApplications = JSON.parse(value)
          
          if (allApplications.length === 0) {
            console.warn("Cannot save empty applications array")
            return
          }
          
          // Sort by CV size (largest first) and then by ID (oldest first) to prioritize removal
          const sortedApps = [...allApplications].sort((a: any, b: any) => {
            const aSize = (a.cvFileData || "").length
            const bSize = (b.cvFileData || "").length
            if (bSize !== aSize) return bSize - aSize
            const aId = a.id || ""
            const bId = b.id || ""
            return aId.localeCompare(bId)
          })
          
          // Remove 30% of applications (prioritizing largest CVs and oldest)
          // Keep the newest/smallest 70%
          const keepCount = Math.max(1, Math.floor(sortedApps.length * 0.7))
          let cleanedApplications = sortedApps.slice(-keepCount)
          
          // Ensure the newest application is included (it should be the last one in original array)
          const newestApp = allApplications[allApplications.length - 1]
          const hasNewest = cleanedApplications.some((app: any) => app.id === newestApp.id)
          if (!hasNewest) {
            cleanedApplications.push(newestApp)
          }
          
          // Try saving the cleaned version
          try {
            localStorage.setItem(key, JSON.stringify(cleanedApplications))
            return
          } catch (sizeError: any) {
            // If still too large, remove CV data from older applications (keep newest with CV)
            cleanedApplications = cleanedApplications.map((app: any, index: number) => {
              const isNewest = app.id === newestApp.id
              if (!isNewest && app.cvFileData) {
                // Remove CV from older apps, keep metadata
                return {
                  ...app,
                  cvFileData: "",
                  _cvRemoved: true
                }
              }
              return app
            })
            
            try {
              localStorage.setItem(key, JSON.stringify(cleanedApplications))
              return
            } catch {
              // If still failing, remove CV from all except newest
              cleanedApplications = cleanedApplications.map((app: any) => {
                const isNewest = app.id === newestApp.id
                if (!isNewest) {
                  return {
                    ...app,
                    cvFileData: "",
                    _cvRemoved: true
                  }
                }
                return app
              })
              // Try one more time
              localStorage.setItem(key, JSON.stringify(cleanedApplications))
              return
            }
          }
        } catch (cleanupError: any) {
          // If still failing, try more aggressive cleanup
          try {
            const allApplications = JSON.parse(value)
            if (allApplications.length === 0) {
              console.warn("Cannot save empty applications array")
              return
            }
            // Keep only the most recent 50 applications, remove CV from older ones
            const recentApps = allApplications.slice(-50)
            const newestApp = allApplications[allApplications.length - 1]
            
            const appsWithCleanedCVs = recentApps.map((app: any) => {
              const isNewest = app.id === newestApp.id
              if (!isNewest && app.cvFileData) {
                return {
                  ...app,
                  cvFileData: "",
                  _cvRemoved: true
                }
              }
              return app
            })
            
            try {
              localStorage.setItem(key, JSON.stringify(appsWithCleanedCVs))
              return
            } catch {
              // If still too large, remove CV from all
              const appsWithoutCVs = appsWithCleanedCVs.map((app: any) => ({
                ...app,
                cvFileData: "",
                _cvRemoved: true
              }))
              localStorage.setItem(key, JSON.stringify(appsWithoutCVs))
              return
            }
          } catch (secondError: any) {
            // Last resort: keep only the newest application, but remove CV data if still too large
            try {
              const allApplications = JSON.parse(value)
              if (allApplications.length > 0) {
                const newestApp = { ...allApplications[allApplications.length - 1] }
                
                // Try saving with CV data first
                try {
                  localStorage.setItem(key, JSON.stringify([newestApp]))
                  return
                } catch (cvError: any) {
                  // If still too large, remove CV file data but keep all other metadata
                  const appWithoutCV = {
                    ...newestApp,
                    cvFileData: "", // Remove CV data
                    cvFileName: newestApp.cvFileName || "", // Keep filename for reference
                    _cvRemoved: true // Flag to indicate CV was removed due to storage limits
                  }
                  localStorage.setItem(key, JSON.stringify([appWithoutCV]))
                  console.warn("CV file data removed from application due to storage limits. Application metadata saved.")
                  return
                }
              }
            } catch (finalError: any) {
              console.error("Failed to save application even after removing CV data:", finalError)
              // Don't throw - just log the error
            }
          }
        }
      } else {
        // For other keys when quota exceeded, log the error but don't throw
        console.error(`Failed to save ${key} to localStorage (quota exceeded):`, error)
      }
    } else {
      // Not a quota error, log it
      console.error(`Error saving ${key} to localStorage:`, error)
    }
  }
}

// Job Seeker Profile Management - User-specific profiles
const JOB_SEEKER_PROFILE_KEY = "jobSeekerProfile"
const JOB_SEEKER_PROFILE_PREFIX = "jobSeekerProfile:"

function parseJSONSafe<T = any>(value: string | null): T | null {
  if (!value) return null
  try {
    return JSON.parse(value) as T
  } catch {
    return null
  }
}

export function normalizeEmail(email?: string | null): string | null {
  if (!email) return null
  const trimmed = email.trim().toLowerCase()
  return trimmed || null
}

export function loadJobSeekerProfile(email?: string | null): any | null {
  if (typeof window === "undefined") return null
  const normalized = normalizeEmail(email)
  const primaryKey = normalized ? `${JOB_SEEKER_PROFILE_PREFIX}${normalized}` : null

  if (primaryKey) {
    const storedProfile = parseJSONSafe(localStorage.getItem(primaryKey))
    if (storedProfile) {
      return storedProfile
    }
  }

  // Don't use fallback - return null if no profile found for this user
  return null
}

export function saveJobSeekerProfile(profile: any, email?: string | null): void {
  if (typeof window === "undefined") return
  const normalized = normalizeEmail(email || profile?.email)
  const key = normalized ? `${JOB_SEEKER_PROFILE_PREFIX}${normalized}` : JOB_SEEKER_PROFILE_KEY

  try {
    localStorage.setItem(key, JSON.stringify(profile))
  } catch (error) {
    console.error("Failed to save job seeker profile:", error)
  }
}

export function removeJobSeekerProfiles(emails: string[]): void {
  if (typeof window === "undefined") return
  const normalizedSet = new Set(
    emails
      .map((email) => normalizeEmail(email))
      .filter((email): email is string => Boolean(email))
  )

  if (normalizedSet.size === 0) {
    return
  }

  const keysToRemove: string[] = []

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key) continue
    if (key.startsWith(JOB_SEEKER_PROFILE_PREFIX)) {
      const keyEmail = key.slice(JOB_SEEKER_PROFILE_PREFIX.length)
      if (normalizedSet.has(keyEmail)) {
        keysToRemove.push(key)
      }
    }
  }

  keysToRemove.forEach((key) => localStorage.removeItem(key))
}
