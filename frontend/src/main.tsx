import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import { ToastProvider } from './components/Toast'
import { AccessibilityProvider } from './components/AccessibilityProvider'
// import { initializePerformanceMonitoring } from './utils/performance'
// import { initializeProductionMonitoring } from './utils/monitoring'
// import './sentry'
import './styles/globals.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,       // 1 min
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

// Initialize monitoring
// initializePerformanceMonitoring()
// initializeProductionMonitoring()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <QueryClientProvider client={queryClient}>
          <AccessibilityProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </AccessibilityProvider>
        </QueryClientProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
)
