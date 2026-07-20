import { TestTubes } from 'lucide-react'

export default function PatientLabReportsPage() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
      <div className="w-16 h-16 rounded-full bg-brand/10 flex items-center justify-center mb-4">
        <TestTubes className="w-8 h-8 text-brand" />
      </div>
      <h1 className="text-xl font-bold text-text-primary">Lab Reports</h1>
      <p className="text-sm text-text-muted mt-2 max-w-md">
        This page is under construction. Soon you will be able to view and download all your laboratory test results here.
      </p>
    </div>
  )
}
