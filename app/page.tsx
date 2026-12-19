import WorkloadForm from '@/components/WorkloadForm'

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 text-white">
            ModelSwitch
          </h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto">
            Find out exactly how much you&apos;re overpaying for LLM APIs — and which models to switch to.
          </p>
          <p className="text-sm text-zinc-500 mt-2">Free. Instant. No login required.</p>
        </div>
        <WorkloadForm />
      </div>
    </main>
  )
}
