import React, { ReactNode, useState, createContext, useContext, isValidElement, cloneElement } from "react"

interface DialogProps {
  children: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

interface DialogTriggerProps {
  asChild?: boolean
  children: ReactNode
}

interface DialogContentProps {
  className?: string
  children: ReactNode
}

interface DialogHeaderProps {
  children: ReactNode
}

interface DialogTitleProps {
  children: ReactNode
}

interface DialogDescriptionProps {
  children: ReactNode
}

// Context for managing dialog state
const DialogContext = createContext<{
  open: boolean
  setOpen: (open: boolean) => void
}>({
  open: false,
  setOpen: () => {},
})

export function Dialog({ children, open: controlledOpen, onOpenChange }: DialogProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen
  const setOpen = (newOpen: boolean) => {
    if (onOpenChange) {
      onOpenChange(newOpen)
    } else {
      setInternalOpen(newOpen)
    }
  }
  
  return (
    <DialogContext.Provider value={{ open, setOpen }}>
      {children}
    </DialogContext.Provider>
  )
}

export function DialogTrigger({ asChild, children }: DialogTriggerProps) {
  const { setOpen } = useContext(DialogContext)
  
  const handleClick = () => setOpen(true)
  
  if (asChild) {
    return (
      <div onClick={handleClick}>
        {children}
      </div>
    )
  }
  
  return (
    <button onClick={handleClick}>
      {children}
    </button>
  )
}

export function DialogContent({ className = "", children }: DialogContentProps) {
  const { open, setOpen } = React.useContext(DialogContext)
  
  if (!open) return null
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className={`bg-white rounded-lg p-6 max-w-md w-full mx-4 ${className}`}>
        <div className="relative">
          <button
            className="absolute top-0 right-0 p-1 hover:bg-gray-100 rounded"
            onClick={() => setOpen(false)}
          >
            ✕
          </button>
          {children}
        </div>
      </div>
    </div>
  )
}

export function DialogHeader({ children }: DialogHeaderProps) {
  return (
    <div className="mb-4">
      {children}
    </div>
  )
}

export function DialogTitle({ children }: DialogTitleProps) {
  return (
    <h2 className="text-lg font-semibold mb-2">
      {children}
    </h2>
  )
}

export function DialogDescription({ children }: DialogDescriptionProps) {
  return (
    <p className="text-sm text-gray-600 mb-4">
      {children}
    </p>
  )
} 