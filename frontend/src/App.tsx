
import { useEffect, useState } from 'react'
import { Rocket, CheckCircle, Server } from 'lucide-react'

function App() {
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    fetch('http://localhost:8000/api/health')
      .then((response) => {
        if (!response.ok) throw new Error('API error')
        return response.json()
      })
      .then((data) => {
        setConnected(data.status === 'healthy')
      })
      .catch(() => setConnected(false))
  }, [])

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
      <div className="max-w-lg space-y-6 p-8 text-center">

        <Rocket className="mx-auto h-14 w-14 text-indigo-400" />

        <h1 className="text-4xl font-bold">
          Founder Outreach
        </h1>

        <p className="text-slate-400">
          Discover startups. Connect with founders.
          Build your next opportunity.
        </p>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex items-center justify-between">
            <span>Frontend</span>
            <CheckCircle className="text-green-400" />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span>Backend API</span>

            {connected ? (
              <CheckCircle className="text-green-400" />
            ) : (
              <Server className="text-red-400" />
            )}
          </div>

          <p className="mt-4 text-sm text-slate-400">
            {connected
              ? 'All systems operational'
              : 'Waiting for backend connection'}
          </p>
        </div>

      </div>
    </main>
  )
}

export default App
