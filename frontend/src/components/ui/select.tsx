import React from 'react'
import { cn } from '@/lib/utils'

interface SelectProps {
  value?: string
  onValueChange?: (value: string) => void
  children: React.ReactNode
}

interface SelectTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

interface SelectValueProps extends React.HTMLAttributes<HTMLSpanElement> {}

interface SelectContentProps extends React.HTMLAttributes<HTMLDivElement> {}

interface SelectItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
}

const SelectContext = React.createContext<{
  value?: string
  onValueChange?: (value: string) => void
}>({
  value: undefined,
  onValueChange: undefined
})

export const Select: React.FC<SelectProps> = ({ value, onValueChange, children }) => {
  const [isOpen, setIsOpen] = React.useState(false)
  
  return (
    <SelectContext.Provider value={{ value, onValueChange }}>
      <div className="relative">
        <SelectTrigger onClick={() => setIsOpen(!isOpen)}>
          <SelectValue />
        </SelectTrigger>
        {isOpen && (
          <div className="absolute z-50 min-w-[8rem] overflow-hidden rounded-md border bg-white p-1 text-gray-900 shadow-md">
            <SelectContent>
              {children}
            </SelectContent>
          </div>
        )}
      </div>
    </SelectContext.Provider>
  )
}

export const SelectTrigger: React.FC<SelectTriggerProps> = ({ children, ...props }) => {
  return (
    <button
      type="button"
      role="combobox"
      aria-expanded={false}
      aria-haspopup="listbox"
      className="flex h-10 w-full items-center justify-between rounded-md border border-gray-200 bg-white px-3 py-2 text-sm ring-offset-background placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      {...props}
    >
      {children}
    </button>
  )
}

export const SelectValue: React.FC<SelectValueProps> = ({ children, ...props }) => {
  const { value } = React.useContext(SelectContext)
  
  return (
    <span {...props}>
      {value || children}
    </span>
  )
}

export const SelectContent: React.FC<SelectContentProps> = ({ children, ...props }) => {
  return (
    <div className="py-1" role="listbox" {...props}>
      {children}
    </div>
  )
}

export const SelectItem: React.FC<SelectItemProps> = ({ value, children, ...props }) => {
  const { onValueChange } = React.useContext(SelectContext)
  
  return (
    <button
      type="button"
      role="option"
      className="relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-gray-100"
      onClick={() => onValueChange?.(value)}
      {...props}
    >
      {children}
    </button>
  )
}
