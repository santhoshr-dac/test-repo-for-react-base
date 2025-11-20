import { useEffect, useRef, useState } from 'react';
import { tokenManager } from '@/lib/tokenManager';
import { Button } from '@/components/ui/button';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare const ConsentSDK: any;


// Interface definitions based on the requestConsent method parameters

/**
 * Company details when signUpType is "company"
 */
export interface CompanyDetails {
  companyNumber?: string;
  companyName?: string;
}

/**
 * Customer details for the consent request
 */
export interface CustomerDetails {
  email: string;
  firstName?: string;
  lastName?: string;
  signUpType?: 'individual' | 'company';
  companyDetails?: CompanyDetails;
  phoneNumber?: string;
  role?: string;
}

/**
 * Individual meter object
 */
export interface Meter {
  mpxn: string; // MPAN for electricity or MPRN for gas
  fuelType: 'Elec' | 'Gas';
  address?: string; // Required only for customers with multiple meters at different locations
}

/**
 * Meter details for the consent request
 */
export interface MeterDetails {
  meters: Meter[];
}

/**
 * Consent details for the request
 */
export interface ConsentDetails {
  scope?: 'ANNUAL' | 'MONTHLY' | 'HH'; // Annual, Monthly, or Half-hourly consumption data
  relationshipType?: 'occupier' | 'landlord' | 'occupier_and_landlord';
  expiryDate?: string; // Format: DD-MM-YYYY, must be future date within 3 years
}

/**
 * Consent result type
 */
export interface ConsentResult {
  consent: 'SUCCESS' | 'ERROR';
  value: string; // Reference ID on success, error code on error
}

/**
 * Props for the RequestConsent component
 */
export interface RequestConsentProps {
  customerDetails: CustomerDetails;
  meterDetails: MeterDetails;
  consentDetails?: ConsentDetails;
  isRequestor?: boolean; // True for TPI scenario (email), false for self consent (popup)
  token?: string; // For now, optional until we implement token service
  onConsentResult?: (result: ConsentResult) => void;
  autoTrigger?: boolean; // If true, automatically trigger consent request on mount
  showButton?: boolean; // If false, hide the button (useful with autoTrigger)
  buttonText?: string; // Custom text for the button
  className?: string; // Custom class for the button
}

/**
 * Component for handling consent requests
 */
const RequestConsent: React.FC<RequestConsentProps> = ({
  customerDetails,
  meterDetails,
  consentDetails = { scope: 'HH' },
  isRequestor = false,
  token,
  onConsentResult,
  autoTrigger = false,
  showButton = true,
  buttonText = 'Request consent',
  className,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const hasAutoTriggeredRef = useRef(false);
  const [isSdkLoaded, setIsSdkLoaded] = useState(true);

  useEffect(() => {
    try {
      if (typeof ConsentSDK === 'undefined') {
        setIsSdkLoaded(false);
      }
    } catch (error) {
      setIsSdkLoaded(false);
    }
  }, []);

  /**
   * Handles the consent action button click
   * Initiates consent request using ConsentSDK
   */
  const onConsentAction = async (): Promise<void> => {
    console.log('Consent action triggered - Initiating Perse ConsentWallet integration');

    setIsLoading(true);
    try {
      await requestConsentWithRetry();
    } catch (error: unknown) {
      console.error('Consent request failed after retry:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-trigger consent request on mount if autoTrigger is true
  useEffect(() => {
    if (autoTrigger && !hasAutoTriggeredRef.current) {
      hasAutoTriggeredRef.current = true;
      console.log('Auto-triggering consent request...');
      onConsentAction();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoTrigger]);

  /**
   * Requests consent with automatic token refresh on UNAUTHORIZED error
   */
  const requestConsentWithRetry = async (): Promise<void> => {
    // Get token from token manager service or use provided token
    let currentToken: string;
    
    try {
      currentToken = token || await tokenManager.getNewToken();
      console.log('Token obtained successfully');
    } catch (error) {
      console.error('Failed to obtain token:', error);
      throw new Error('Failed to obtain authentication token');
    }

    try {
      await performConsentRequest(currentToken);
    } catch (error: unknown) {
      const err = error as { code?: string };
      if (err.code === 'UNAUTHORIZED') {
        console.log('Token unauthorised, getting new token and retrying...');
        // Get a new token from token service and retry
        try {
          const newToken = await tokenManager.getNewToken();
          console.log('New token obtained, retrying consent request...');
          await performConsentRequest(newToken);
        } catch (retryError) {
          console.error('Retry with new token failed:', retryError);
          throw retryError;
        }
      } else {
        throw error; // Re-throw non-unauthorized errors
      }
    }
  };

  /**
   * Performs the actual consent request using ConsentSDK
   */
  const performConsentRequest = async (currentToken: string): Promise<void> => {
    if (typeof ConsentSDK === 'undefined') {
      throw new Error('ConsentSDK is not defined');
    }
    const consentSDK = new ConsentSDK(currentToken);

    try {
      let referenceId: string;

      if (isRequestor) {
        // For TPI scenario - request consent via email
        referenceId = await consentSDK.requestConsentViaEmail(
          customerDetails,
          meterDetails,
          consentDetails
        );
        console.log('Consent request sent via email! Request ID:', referenceId);
      } else {
        // For self consent scenario - open consent popup
        referenceId = await consentSDK.requestConsent(
          customerDetails,
          meterDetails,
          consentDetails
        );
        console.log('Consent approved! Reference ID:', referenceId);
      }

      // Emit success result
      if (onConsentResult) {
        onConsentResult({
          consent: 'SUCCESS',
          value: referenceId,
        });
      }
    } catch (error: unknown) {
      const err = error as { code?: string; message?: string };
      console.error('Consent request failed:', error);

      let errorCode = 'UNKNOWN_ERROR';

      // Handle different error types
      switch (err.code) {
        case 'REQUEST_CANCELLED':
          console.log('Customer cancelled the consent request');
          errorCode = 'REQUEST_CANCELLED';
          break;
        case 'INVALID_CUSTOMER_DETAILS':
          console.log('Customer details are invalid:', err.message);
          errorCode = 'INVALID_CUSTOMER_DETAILS';
          break;
        case 'INVALID_METER_DETAILS':
          console.log('Meter details are invalid:', err.message);
          errorCode = 'INVALID_METER_DETAILS';
          break;
        case 'UNAUTHORIZED':
          console.log('Token is unauthorised:', err.message);
          errorCode = 'UNAUTHORIZED';
          throw error; // Re-throw to trigger retry logic
        default:
          console.log('An unexpected error occurred:', err.message);
          errorCode = err.code || 'UNKNOWN_ERROR';
      }

      // Emit error result (except for UNAUTHORIZED which will be retried)
      if (err.code !== 'UNAUTHORIZED' && onConsentResult) {
        onConsentResult({
          consent: 'ERROR',
          value: errorCode,
        });
      }

      throw error; // Re-throw all errors to be handled by retry logic
    }
  };

  if (!isSdkLoaded) {
    return (
      <div className="p-4 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-sm">
        <p className="font-semibold mb-1">Consent SDK not loaded</p>
        <p>
          Please uncomment the Consent SDK script tag in{' '}
          <code className="bg-amber-100 px-1 py-0.5 rounded">index.html</code> to use this
          feature.
        </p>
      </div>
    );
  }

  // Don't render anything if showButton is false
  if (!showButton) {
    return null;
  }

  return (
    <Button
      type="button"
      onClick={onConsentAction}
      disabled={isLoading}
      className={className}
    >
      {isLoading ? 'Processing...' : buttonText}
    </Button>
  );
};

export default RequestConsent;
