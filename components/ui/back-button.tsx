"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { useDarkMode } from "@/hooks/use-dark-mode"

interface BackButtonProps {
  className?: string
}

export function BackButton({ className = "" }: BackButtonProps) {
  const router = useRouter()
  const isDarkMode = useDarkMode()

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back()
    } else {
      router.push("/")
    }
  }

  return (
    <button
      onClick={handleBack}
      className={`group relative flex items-center justify-center h-10 w-10 rounded-lg transition-all duration-300 hover:scale-105 ${className}`}
      style={{
        backgroundColor: isDarkMode 
          ? 'rgba(255, 255, 255, 0.05)' 
          : 'rgba(0, 0, 0, 0.03)',
        border: `1px solid ${isDarkMode 
          ? 'rgba(212, 175, 55, 0.2)' 
          : 'rgba(212, 175, 55, 0.3)'}`,
        boxShadow: isDarkMode
          ? '0 2px 8px 0 rgba(0, 0, 0, 0.2)'
          : '0 2px 8px 0 rgba(0, 0, 0, 0.05)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = isDarkMode 
          ? 'rgba(212, 175, 55, 0.15)' 
          : 'rgba(212, 175, 55, 0.1)'
        e.currentTarget.style.borderColor = isDarkMode 
          ? 'rgba(212, 175, 55, 0.4)' 
          : 'rgba(212, 175, 55, 0.5)'
        e.currentTarget.style.boxShadow = isDarkMode
          ? '0 4px 12px 0 rgba(212, 175, 55, 0.2)'
          : '0 4px 12px 0 rgba(212, 175, 55, 0.15)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = isDarkMode 
          ? 'rgba(255, 255, 255, 0.05)' 
          : 'rgba(0, 0, 0, 0.03)'
        e.currentTarget.style.borderColor = isDarkMode 
          ? 'rgba(212, 175, 55, 0.2)' 
          : 'rgba(212, 175, 55, 0.3)'
        e.currentTarget.style.boxShadow = isDarkMode
          ? '0 2px 8px 0 rgba(0, 0, 0, 0.2)'
          : '0 2px 8px 0 rgba(0, 0, 0, 0.05)'
      }}
      aria-label="Go back"
    >
      <ArrowLeft 
        className="h-5 w-5 transition-all duration-300 group-hover:-translate-x-0.5" 
        style={{
          color: isDarkMode ? '#D4AF37' : '#B8860B',
        }}
      />
    </button>
  )
}


