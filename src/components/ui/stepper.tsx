import * as React from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StepperProps {
  activeStep?: number
  onStepChange?: (step: number) => void
  variant?: 'horizontal' | 'vertical'
  linear?: boolean
  className?: string
  children: React.ReactNode
}

interface StepProps {
  completed?: boolean
  children?: React.ReactNode
}

interface StepLabelProps {
  optional?: React.ReactNode
  children: React.ReactNode
}

interface StepContentProps {
  children: React.ReactNode
}

interface StepperContextValue {
  activeStep: number
  setActiveStep: (step: number) => void
  totalSteps: number
  variant: 'horizontal' | 'vertical'
  linear: boolean
  completedSteps: Set<number>
  next: () => void
  previous: () => void
  reset: () => void
  goToStep: (step: number) => void
  completeStep: (step: number) => void
  uncompleteStep: (step: number) => void
  isStepCompleted: (step: number) => boolean
}

interface StepContextValue {
  index: number
  isCompleted: boolean
  isCurrent: boolean
  status: 'completed' | 'current' | 'upcoming'
}

const StepperContext = React.createContext<StepperContextValue | undefined>(undefined)
const StepContext = React.createContext<StepContextValue | undefined>(undefined)

export function useStepper() {
  const context = React.useContext(StepperContext)
  if (!context) {
    throw new Error('useStepper must be used within a Stepper')
  }
  return context
}

function useStep() {
  const context = React.useContext(StepContext)
  if (!context) {
    throw new Error('useStep must be used within a Step')
  }
  return context
}

export function Stepper({
  activeStep: controlledActiveStep,
  onStepChange,
  variant = 'horizontal',
  linear = true,
  className,
  children,
}: StepperProps) {
  const allChildren = React.Children.toArray(children)
  // Filter out only Step components for step indicators
  const steps = allChildren.filter(
    (child) => React.isValidElement(child) && child.type === Step
  )
  const nonStepChildren = allChildren.filter(
    (child) => !React.isValidElement(child) || child.type !== Step
  )
  const totalSteps = steps.length
  
  const [internalActiveStep, setInternalActiveStep] = React.useState(0)
  const [completedSteps, setCompletedSteps] = React.useState<Set<number>>(new Set())
  
  const isControlled = controlledActiveStep !== undefined
  const activeStep = isControlled ? controlledActiveStep : internalActiveStep
  
  const setActiveStep = React.useCallback((step: number) => {
    if (step >= 0 && step < totalSteps) {
      if (isControlled) {
        onStepChange?.(step)
      } else {
        setInternalActiveStep(step)
      }
    }
  }, [isControlled, onStepChange, totalSteps])
  
  const completeStep = React.useCallback((step: number) => {
    setCompletedSteps(prev => new Set(prev).add(step))
  }, [])
  
  const uncompleteStep = React.useCallback((step: number) => {
    setCompletedSteps(prev => {
      const newSet = new Set(prev)
      newSet.delete(step)
      return newSet
    })
  }, [])
  
  const isStepCompleted = React.useCallback((step: number) => {
    return completedSteps.has(step)
  }, [completedSteps])
  
  const next = React.useCallback(() => {
    // Mark current step as completed when moving to next
    completeStep(activeStep)
    setActiveStep(activeStep + 1)
  }, [activeStep, setActiveStep, completeStep])
  
  const previous = React.useCallback(() => {
    setActiveStep(activeStep - 1)
  }, [activeStep, setActiveStep])
  
  const reset = React.useCallback(() => {
    setActiveStep(0)
    setCompletedSteps(new Set())
  }, [setActiveStep])
  
  const goToStep = React.useCallback((step: number) => {
    setActiveStep(step)
  }, [setActiveStep])

  return (
    <StepperContext.Provider value={{ 
      activeStep, 
      setActiveStep,
      totalSteps,
      variant,
      linear,
      completedSteps,
      next,
      previous,
      reset,
      goToStep,
      completeStep,
      uncompleteStep,
      isStepCompleted
    }}>
      <div className={cn('w-full', className)}>
        <div className={cn(
          variant === 'horizontal' ? 'flex flex-col' : 'grid md:grid-cols-[300px_1fr] gap-6'
        )}>
          {/* Step indicators */}
          <div
            className={cn(
              'flex',
              variant === 'horizontal' ? 'flex-row items-center' : 'flex-col'
            )}
          >
            {steps.map((step, index) => (
              <React.Fragment key={index}>
                {React.cloneElement(step as React.ReactElement, { index, renderContent: false })}
                {index < totalSteps - 1 && <StepConnector />}
              </React.Fragment>
            ))}
          </div>
          
          {/* Step content area */}
          <div className={cn(variant === 'horizontal' && 'mt-6')}>
            {steps.map((step, index) => (
              <React.Fragment key={`content-${index}`}>
                {React.cloneElement(step as React.ReactElement, { index, renderContent: true })}
              </React.Fragment>
            ))}
          </div>
        </div>
        {/* Render non-step children (like controls) */}
        {nonStepChildren}
      </div>
    </StepperContext.Provider>
  )
}

export function Step({ 
  completed, 
  children, 
  index,
  renderContent = true 
}: StepProps & { index?: number; renderContent?: boolean }) {
  const { activeStep, variant, linear, goToStep, isStepCompleted } = useStepper()
  const stepIndex = index ?? 0
  const isCompleted = completed !== undefined ? completed : isStepCompleted(stepIndex)
  const isCurrent = stepIndex === activeStep
  const status = isCompleted ? 'completed' : isCurrent ? 'current' : 'upcoming'

  const stepLabel = React.Children.toArray(children).find(
    (child) => React.isValidElement(child) && child.type === StepLabel
  )
  
  const stepContent = React.Children.toArray(children).find(
    (child) => React.isValidElement(child) && child.type === StepContent
  )

  const canClick = !linear
  
  const handleStepClick = () => {
    if (canClick) {
      goToStep(stepIndex)
    }
  }

  return (
    <StepContext.Provider value={{ index: stepIndex, isCompleted, isCurrent, status }}>
      {!renderContent ? (
        // Render step indicator only
        <div
          className={cn(
            'flex items-start gap-3',
            variant === 'vertical' && 'w-full'
          )}
        >
          <div className="flex flex-col items-center">
            <div
              onClick={handleStepClick}
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors',
                canClick && 'cursor-pointer hover:opacity-80',
                status === 'completed' &&
                  '!border-primary bg-primary text-primary-foreground',
                status === 'current' &&
                  '!border-primary bg-background text-primary font-semibold ring-1 ring-primary',
                status === 'upcoming' &&
                  'border-muted-foreground/30 bg-background text-muted-foreground'
              )}
            >
              {isCompleted ? (
                <Check className="h-5 w-5" />
              ) : (
                <span className="text-sm font-semibold">{stepIndex + 1}</span>
              )}
            </div>
          </div>
          <div
            onClick={handleStepClick}
            className={cn(
              'flex flex-col',
              variant === 'horizontal' ? 'items-center text-center' : 'flex-1 pb-8',
              canClick && 'cursor-pointer'
            )}
          >
            {stepLabel}
          </div>
        </div>
      ) : (
        // Render content only
        isCurrent ? (
          <>{stepContent}</>
        ) : null
      )}
    </StepContext.Provider>
  )
}

export function StepLabel({ optional, children }: StepLabelProps) {
  const { status } = useStep()
  const { variant } = useStepper()

  return (
    <div className="flex flex-col gap-1">
      <div
        className={cn(
          'text-sm font-medium transition-colors',
          status === 'completed' && 'text-primary',
          status === 'current' && 'text-foreground',
          status === 'upcoming' && 'text-muted-foreground'
        )}
      >
        {children}
      </div>
      {optional && (
        <div
          className={cn(
            'text-xs text-muted-foreground',
            variant === 'horizontal' && 'hidden sm:block'
          )}
        >
          {optional}
        </div>
      )}
    </div>
  )
}

export function StepContent({ children }: StepContentProps) {
  const { isCurrent } = useStep()
  
  if (!isCurrent) return null
  
  return (
    <div className="min-h-[200px] flex items-center justify-center border rounded-lg bg-muted/50 p-8">
      {children}
    </div>
  )
}

function StepConnector() {
  const { variant } = useStepper()

  return (
    <div
      className={cn(
        'bg-muted-foreground/30',
        variant === 'horizontal'
          ? 'mx-2 h-[2px] flex-1'
          : 'ml-5 w-[2px] flex-1 -mt-6 mb-2'
      )}
    />
  )
}
