import React, { useState } from 'react';
import { RequestConsent, ConsentResult, EnergyRatingChart } from '@/components/perselib';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectPositioner,
} from '@/components/ui/select';
import { Page, PageHeader, PageContent } from '@/components/ui';

const PerselibShowcasePage: React.FC = () => {
  const [email, setEmail] = useState('santhosh.r@digitalapi.ai');
  const [mpxn, setMpxn] = useState('1200052437015');
  const [fuelType, setFuelType] = useState<'Elec' | 'Gas'>('Elec');

  const handleConsentResult = (result: ConsentResult) => {
    console.log('Consent Result:', result);
    alert(`Consent Result: ${result.consent} - ${result.value}`);
  };

  const customerDetails = {
    email: email,
    firstName: 'Santhosh',
    lastName: 'R',
    signUpType: 'individual' as const,
  };

  const meterDetails = {
    meters: [
      {
        mpxn: mpxn,
        fuelType: fuelType,
      },
    ],
  };

  return (
    <Page>
      <PageHeader
        title="Perselib Components"
        description="Showcase of components from the Perse library."
      />

      <PageContent className="space-y-8">

      <div className="p-6 border rounded-lg shadow-sm bg-card">
        <h2 className="text-xl font-semibold mb-4">Consent Wallet SDK</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Enter details below and click the button to trigger the consent request flow.
        </p>

        <div className="grid gap-4 max-w-md mb-6">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="mpxn">MPXN</Label>
            <Input
              id="mpxn"
              value={mpxn}
              onChange={(e) => setMpxn(e.target.value)}
              placeholder="Enter MPAN or MPRN"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="fuelType">Fuel Type</Label>
            <Select value={fuelType} onValueChange={(value) => setFuelType(value as 'Elec' | 'Gas')}>
              <SelectTrigger id="fuelType">
                <SelectValue placeholder="Select fuel type" />
              </SelectTrigger>
              <SelectPositioner>
                <SelectContent>
                  <SelectItem value="Elec">Electricity</SelectItem>
                  <SelectItem value="Gas">Gas</SelectItem>
                </SelectContent>
              </SelectPositioner>
            </Select>
          </div>
        </div>

        <div className="mb-6 p-4 bg-muted/50 rounded-md text-sm space-y-1">
          <p><span className="font-medium">Email:</span> {customerDetails.email}</p>
          <p><span className="font-medium">MPXN:</span> {meterDetails.meters[0].mpxn}</p>
          <p><span className="font-medium">Fuel Type:</span> {meterDetails.meters[0].fuelType}</p>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-center gap-4 p-8 bg-muted/20 rounded-md border border-dashed">
          <RequestConsent
            customerDetails={customerDetails}
            meterDetails={meterDetails}
            onConsentResult={handleConsentResult}
            isRequestor={false}
            buttonText="Provide Consent"
            className="w-full sm:w-auto"
          />
          <RequestConsent
            customerDetails={customerDetails}
            meterDetails={meterDetails}
            onConsentResult={handleConsentResult}
            isRequestor={true}
            buttonText="Request consent via email"
            className="w-full sm:w-auto bg-secondary text-secondary-foreground hover:bg-secondary/80"
          />
        </div>
      </div>

      <div className="p-6 border rounded-lg shadow-sm bg-card">
        <h2 className="text-xl font-semibold mb-4">Energy Rating Chart</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Visualisation of energy efficiency ratings for both Domestic and Non-Domestic properties.
        </p>

        <div className="flex flex-col gap-12 items-center">
          <div className="space-y-2 w-full max-w-3xl">
            <h3 className="text-sm font-medium">Domestic Property</h3>
            <div className="p-4 bg-white rounded-md border">
              <EnergyRatingChart 
                current={45} 
                potential={78} 
                type="domestic" 
              />
            </div>
            <div className="text-xs text-muted-foreground text-center">
              Current Rating: 45 | Potential Rating: 78
            </div>
          </div>

          <div className="space-y-2 w-full max-w-3xl">
            <h3 className="text-sm font-medium">Non-Domestic Property</h3>
            <div className="p-4 bg-white rounded-md border">
              <EnergyRatingChart 
                current={85} 
                potential={30} 
                type="non-domestic" 
              />
            </div>
            <div className="text-xs text-muted-foreground text-center">
              Current Rating: 85 | Potential Rating: 30
            </div>
          </div>
        </div>
      </div>
      </PageContent>
    </Page>
  );
};

export default PerselibShowcasePage;
