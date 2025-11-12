import { Stepper, Step, StepLabel, StepContent, useStepper } from '@/components/ui/stepper'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Page, PageHeader, PageContent } from '@/components/ui'

const demoHorizontalSteps = [
  { label: 'Account', description: 'Create your account' },
  { label: 'Profile', description: 'Complete your profile' },
  { label: 'Preferences', description: 'Set your preferences' },
  { label: 'Review', description: 'Review and confirm' },
]

const demoVerticalSteps = [
  { label: 'Personal Info', description: 'Enter your personal details' },
  { label: 'Contact', description: 'Provide contact information' },
  { label: 'Security', description: 'Set up security options' },
]

function DemoStepperControls() {
  const { activeStep, totalSteps, next, previous, reset } = useStepper()
  
  return (
    <div className="flex justify-between mt-6">
      <Button
        variant="outline"
        onClick={previous}
        disabled={activeStep === 0}
      >
        Previous
      </Button>
      <div className="flex gap-2">
        <Button variant="outline" onClick={reset}>
          Reset
        </Button>
        {activeStep === totalSteps - 1 ? (
          <Button onClick={reset}>Finish</Button>
        ) : (
          <Button onClick={next}>Next</Button>
        )}
      </div>
    </div>
  )
}

function DemoHorizontalStepper() {
  return (
    <Stepper variant="horizontal" linear={false}>
      {demoHorizontalSteps.map((step) => (
        <Step key={step.label}>
          <StepLabel optional={step.description}>
            {step.label}
          </StepLabel>
          <StepContent>
            <div className="w-full max-w-md mx-auto space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor={`horizontal-${step.label}`}>
                  {step.label} Information
                </Label>
                <Input
                  id={`horizontal-${step.label}`}
                  placeholder={`Enter ${step.label.toLowerCase()} details...`}
                />
              </div>
            </div>
          </StepContent>
        </Step>
      ))}
      <DemoStepperControls />
    </Stepper>
  )
}

function DemoVerticalStepper() {
  return (
    <Stepper variant="vertical">
      {demoVerticalSteps.map((step) => (
        <Step key={step.label}>
          <StepLabel optional={step.description}>
            {step.label}
          </StepLabel>
          <StepContent>
            <div className="w-full max-w-md space-y-4">
              <div className="space-y-2">
                <Label htmlFor={`vertical-${step.label}`}>
                  {step.label}
                </Label>
                <Input
                  id={`vertical-${step.label}`}
                  placeholder={`Enter ${step.label.toLowerCase()}...`}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`vertical-${step.label}-2`}>
                  Additional Information
                </Label>
                <Input
                  id={`vertical-${step.label}-2`}
                  placeholder="Additional details..."
                />
              </div>
            </div>
          </StepContent>
        </Step>
      ))}
      <DemoStepperControls />
    </Stepper>
  )
}

function DemoWizardPage() {

  return (
    <Page>
      <PageHeader 
        title="Wizard Demo"
        description="Demonstrating horizontal and vertical stepper components"
      />

      <PageContent>
        {/* Horizontal Stepper Demo */}
        <Card>
        <CardHeader>
          <CardTitle>Horizontal Stepper</CardTitle>
          <CardDescription>
            A horizontal stepper for multi-step forms and processes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <DemoHorizontalStepper />
        </CardContent>
      </Card>

      {/* Vertical Stepper Demo */}
      <Card>
        <CardHeader>
          <CardTitle>Vertical Stepper</CardTitle>
          <CardDescription>
            A vertical stepper for multi-step forms and processes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <DemoVerticalStepper />
        </CardContent>
      </Card>
      </PageContent>
    </Page>
  )
}

export default DemoWizardPage
