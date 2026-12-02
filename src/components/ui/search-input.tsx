"use client"
import * as React from "react"
import { Search, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"

export interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  onSearch: (value: string) => void
  debounceMs?: number
  isLoading?: boolean
}

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, onSearch, debounceMs = 300, isLoading, ...props }, ref) => {
    const [value, setValue] = React.useState((props.defaultValue || "") as string)
    
    React.useEffect(() => {
      const timer = setTimeout(() => {
        onSearch(value)
      }, debounceMs)
      
      return () => clearTimeout(timer)
    }, [value, debounceMs, onSearch])

    return (
      <div className="relative w-full">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <Input
          {...props}
          ref={ref}
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={cn("pl-9 pr-9", className)}
        />
        {isLoading && (
          <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-slate-500" />
        )}
      </div>
    )
  }
)
SearchInput.displayName = "SearchInput"

export { SearchInput }
