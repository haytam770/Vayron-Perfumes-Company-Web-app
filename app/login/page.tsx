"use client"

import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full h-screen relative flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Background Image - Fixed */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/flower.jpg')",
          backgroundAttachment: "fixed"
        }}
      />
      
      {/* Dark Mode Overlay - Similar to Homepage */}
      <div className="fixed inset-0 z-0 bg-gradient-to-br from-white/60 via-white/30 to-transparent dark:from-gray-900/80 dark:via-gray-900/60 dark:to-transparent" />
      
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      
      {/* Content */}
      <div className="relative z-10 w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-14 h-14 rounded-lg bg-gray-900/90 backdrop-blur-sm border border-gray-800/50 flex items-center justify-center text-white font-bold">
              V
            </div>
          </div>
          <h1 
            className="text-4xl font-serif text-slate-900 dark:text-gray-100" 
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Welcome Back
          </h1>
          <p className="text-sm text-slate-900 dark:text-gray-200">Choose how you want to sign in</p>
        </div>

        {/* Selection Cards - Premium Membership Style */}
        <div className="grid grid-cols-1 gap-4">
          <Link href="/login/job-seeker">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg shadow-gray-200/50 dark:shadow-gray-900/50 border border-gray-100 dark:border-gray-700 hover:border-amber-400 dark:hover:border-amber-500 hover:shadow-xl hover:shadow-gray-300/60 dark:hover:shadow-gray-900/60 hover:-translate-y-1 transition-all duration-300 cursor-pointer group">
              <div className="flex items-center gap-6">
                {/* Job Seeker Icon - Gold */}
                <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center">
                  <svg 
                    className="w-8 h-8 text-amber-500 group-hover:text-amber-600 transition-colors duration-200" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" 
                    />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-gray-100 mb-1">Job Seeker</h3>
                  <p className="text-sm text-gray-700 dark:text-gray-300">Sign in to find opportunities</p>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/login/employer">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg shadow-gray-200/50 dark:shadow-gray-900/50 border border-gray-100 dark:border-gray-700 hover:border-amber-400 dark:hover:border-amber-500 hover:shadow-xl hover:shadow-gray-300/60 dark:hover:shadow-gray-900/60 hover:-translate-y-1 transition-all duration-300 cursor-pointer group">
              <div className="flex items-center gap-6">
                {/* Recruiter Icon - Gold */}
                <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center">
                  <svg 
                    className="w-8 h-8 text-amber-500 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors duration-200" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" 
                    />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-gray-100 mb-1">Recruiter</h3>
                  <p className="text-sm text-gray-700 dark:text-gray-300">Sign in to manage jobs and candidates</p>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Footer Links */}
        <div className="text-center text-sm pt-4 space-y-2">
          <div>
            <span className="text-slate-900 dark:text-gray-200">Don't have an account? </span>
            <Link href="/register" className="bg-gradient-to-r from-amber-400 to-yellow-500 dark:from-amber-500 dark:to-yellow-400 bg-clip-text text-transparent font-bold hover:from-amber-500 hover:to-yellow-600 dark:hover:from-amber-400 dark:hover:to-yellow-300 transition-all">
              Sign up here
            </Link>
          </div>
          <div>
            <Link 
              href="/" 
              className="text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:hover:text-gray-100 font-medium hover:underline inline-flex items-center gap-1"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
