"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

const RadioGroupContext = React.createContext<{
  name: string
  value?: string
  onChange: (value: string) => void
}>({
  name: "",
  onChange: () => {},
})

export interface RadioGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  name?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ className, name: nameProp, value, defaultValue, onValueChange, children, ...props }, ref) => {
    const defaultName = React.useId()
    const name = nameProp || defaultName
    
    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)
    const isControlled = value !== undefined
    const currentValue = isControlled ? value : uncontrolledValue
    
    const handleChange = (newValue: string) => {
      if (!isControlled) {
        setUncontrolledValue(newValue)
      }
      onValueChange?.(newValue)
    }

    return (
      <RadioGroupContext.Provider value={{ name, value: currentValue, onChange: handleChange }}>
        <div ref={ref} className={cn("grid gap-2", className)} {...props} role="radiogroup">
          {children}
        </div>
      </RadioGroupContext.Provider>
    )
  }
)
RadioGroup.displayName = "RadioGroup"

export interface RadioGroupItemProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value: string
  label?: string
}

const RadioGroupItem = React.forwardRef<HTMLInputElement, RadioGroupItemProps>(
  ({ className, value, label, id, ...props }, ref) => {
    const { name, value: groupValue, onChange } = React.useContext(RadioGroupContext)
    const itemId = id || React.useId()
    const checked = groupValue === value

    return (
      <div className="flex items-center space-x-2">
        <input
          type="radio"
          id={itemId}
          ref={ref}
          name={name}
          value={value}
          checked={checked}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "aspect-square h-4 w-4 rounded-full border border-slate-300 text-blue-600 ring-offset-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          {...props}
        />
        {label && (
          <label
            htmlFor={itemId}
            className="text-sm font-medium leading-none cursor-pointer"
          >
            {label}
          </label>
        )}
      </div>
    )
  }
)
RadioGroupItem.displayName = "RadioGroupItem"

export { RadioGroup, RadioGroupItem }
