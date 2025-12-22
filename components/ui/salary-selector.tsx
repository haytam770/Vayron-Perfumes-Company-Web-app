"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ChevronDown } from "lucide-react"

interface SalarySelectorProps {
  value: string
  onChange: (value: string) => void
  className?: string
}

const salaryOptions = [
  "$5,000/month",
  "$6,000/month",
  "$7,000/month",
  "$8,000/month",
  "$9,000/month",
  "$10,000/month",
  "$11,000/month",
  "$12,000/month",
  "$13,000/month",
  "$14,000/month",
  "$15,000/month",
  "$16,000/month",
  "$17,000/month",
  "$18,000/month",
  "$19,000/month",
  "$20,000/month",
]

export function SalarySelector({ value, onChange, className }: SalarySelectorProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className={`relative ${className}`}>
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g., $10,000/month"
          className="flex-1 bg-input border border-border rounded-lg px-3 py-2 text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="px-3 border-border hover:bg-accent/50"
              onClick={(e) => {
                e.preventDefault()
                setOpen(!open)
              }}
            >
              <ChevronDown className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-2" align="end">
            <div className="max-h-[300px] overflow-y-auto">
              {salaryOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    onChange(option)
                    setOpen(false)
                  }}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm hover:bg-accent/50 transition-colors ${
                    value === option ? "bg-accent text-accent-foreground font-medium" : ""
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}




