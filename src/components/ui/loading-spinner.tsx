import * as React from "react"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

export interface LoadingSpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "default" | "lg" | "xl"
}

function LoadingSpinner({ className, size = "default", ...props }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    default: "h-6 w-6",
    lg: "h-8 w-8",
    xl: "h-12 w-12"
  }

  return (
    <div className={cn("flex items-center justify-center p-4", className)} {...props}>
      <Loader2 className={cn("animate-spin text-blue-600", sizeClasses[size])} />
      <span className="sr-only">Loading...</span>
    </div>
  )
}

export { LoadingSpinner }
