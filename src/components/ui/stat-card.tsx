import * as React from "react"
import { ArrowDownIcon, ArrowUpIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export interface StatCardProps {
  title: string
  value: string | number
  icon?: React.ReactNode
  description?: string
  trend?: {
    value: number
    label?: string
  }
  className?: string
}

function StatCard({ title, value, icon, description, trend, className }: StatCardProps) {
  return (
    <Card className={cn("", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon && <div className="text-slate-500">{icon}</div>}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {(description || trend) && (
          <div className="flex items-center text-xs mt-1">
            {trend && (
              <span
                className={cn(
                  "flex items-center font-medium mr-2",
                  trend.value > 0 ? "text-green-600" : trend.value < 0 ? "text-red-600" : "text-slate-500"
                )}
              >
                {trend.value > 0 ? (
                  <ArrowUpIcon className="h-3 w-3 mr-1" />
                ) : trend.value < 0 ? (
                  <ArrowDownIcon className="h-3 w-3 mr-1" />
                ) : null}
                {Math.abs(trend.value)}%
              </span>
            )}
            {description && <span className="text-slate-500">{description}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export { StatCard }
