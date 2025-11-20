import React, { useState } from 'react';
import RequestConsent, { ConsentResult } from '../ConsentWalletSDK';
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

const PerselibPage: React.FC = () => {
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
    <div className="container mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Perselib Components</h1>
        <p className="text-muted-foreground mt-2">
          Showcase of components from the Perse library.
        </p>
      </div>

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
    </div>
  );
};

export default PerselibPage;
