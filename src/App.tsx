import { Toaster } from 'react-hot-toast'
import { AppRouter } from './presentation/routes/AppRouter'

function App() {
  return (
    <>
      <AppRouter />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a1a1d',
            color: '#f5f5f6',
            border: '1px solid #2a2a2e',
          },
        }}
      />
    </>
  )
}

export default App
