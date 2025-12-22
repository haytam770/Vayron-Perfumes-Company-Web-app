"use client"

import { ReactNode } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { usePathname } from "next/navigation"
import { ThemeToggle } from "@/components/theme-toggle"

interface SharedAuthLayoutProps {
  children: ReactNode
}

export function SharedAuthLayout({ children }: SharedAuthLayoutProps) {
  const pathname = usePathname()

  return (
    <div className="h-screen grid grid-cols-1 md:grid-cols-2 relative">
      {/* Dark Mode Toggle - Fixed to viewport, always top right */}
      <div className="fixed top-6 right-6 z-[100]">
        <ThemeToggle />
      </div>

      {/* Left Column - Persistent Image (Anchor) */}
      <div className="hidden md:block relative h-screen overflow-hidden">
        <div className="absolute inset-0 w-full h-full">
          <Image
            src="/good perfume.jpg"
            alt="VAYRON Perfume"
            fill
            className="object-cover"
            priority
          />
        </div>
      </div>

      {/* Right Column - Animated Form Container */}
      <div className="bg-background dark:bg-gray-900 flex flex-col justify-center items-center p-12 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{
              duration: 0.5,
              ease: "easeInOut"
            }}
            className="w-full max-w-md space-y-10"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

