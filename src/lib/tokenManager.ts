import axios from 'axios';

/**
 * Token Manager Service
 * Handles OAuth token generation for ConsentSDK integration
 */
export class TokenManagerService {
  private readonly tokenUrl = 'https://api.opendata.energy/oauth/token';
  private readonly clientId = 'e728a4e6-c0fa-066d-596e-d6e8ee2c0066';
  private readonly clientSecret = 'xsjQVsw1mXAK7pH6U0opGx11ILXCuHl4WeHSd7lURDOa';

  /**
   * Gets a new client token for ConsentSDK
   * Makes an API call to the OpenData Energy OAuth endpoint
   * @returns Promise<string> The client token
   */
  async getNewToken(): Promise<string> {
    try {
      const response = await axios.post<{ access_token: string; token_type: string; expires_in: number }>(
        this.tokenUrl,
        new URLSearchParams({
          'grant_type': 'client_credentials',
          'client_id': this.clientId,
          'client_secret': this.clientSecret
        }).toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      return response.data.access_token;
    } catch (error) {
      console.error('Error getting token:', error);
      throw new Error('Failed to get access token from OAuth endpoint');
    }
  }
}

// Export a singleton instance for easy use
export const tokenManager = new TokenManagerService();
