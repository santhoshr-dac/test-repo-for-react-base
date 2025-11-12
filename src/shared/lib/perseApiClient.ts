import axios from 'axios'

// Create axios instance for Perse/GIS API
const perseApiClient = axios.create({
  baseURL: import.meta.env.VITE_PERSE_API_BASE_URL || 'https://api.dev.lab.thelabrador.co.uk',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add Perse API key
perseApiClient.interceptors.request.use(
  (config) => {
    const apiKey = import.meta.env.VITE_PERSE_API_KEY
    if (apiKey) {
      config.headers['e_api_key'] = apiKey
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for error handling
perseApiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Perse API Error:', error)
    if (error.response?.status === 401) {
      console.error('Unauthorized: Invalid or missing API key')
    }
    return Promise.reject(error)
  }
)

export default perseApiClient
