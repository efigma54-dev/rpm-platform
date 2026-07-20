import { useState, useRef } from 'react'
import { UploadCloud, FileText, CheckCircle2, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FileUploadZoneProps {
  onUpload: (file: File) => void
  isUploading: boolean
}

export function FileUploadZone({ onUpload, isUploading }: FileUploadZoneProps) {
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleFile = (file: File) => {
    // Only accept PDF/Images for now
    if (file.type.match(/image.*/) || file.type === 'application/pdf') {
      setSelectedFile(file)
    } else {
      alert("Please upload a PDF, PNG, or JPG file.")
    }
  }

  const handleConfirm = () => {
    if (selectedFile) {
      onUpload(selectedFile)
      setSelectedFile(null)
    }
  }

  return (
    <div className="w-full">
      {!selectedFile ? (
        <div 
          className={cn(
            "w-full h-64 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center p-6 transition-all",
            dragActive ? "border-brand bg-brand/5" : "border-bg-border bg-bg-card hover:bg-bg-elevated hover:border-brand/40"
          )}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input 
            ref={inputRef}
            type="file" 
            className="hidden" 
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={handleChange}
          />
          <div className="w-16 h-16 bg-brand/10 rounded-full flex items-center justify-center mb-4">
            <UploadCloud className="w-8 h-8 text-brand" />
          </div>
          <p className="text-base font-bold text-text-primary mb-1">Drag and drop your report here</p>
          <p className="text-sm text-text-muted mb-4">Supported formats: PDF, PNG, JPG</p>
          <button className="btn btn-outline btn-sm pointer-events-none">Browse Files</button>
        </div>
      ) : (
        <div className="p-6 rounded-3xl bg-bg-card border border-bg-border shadow-sm flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mb-4 text-success">
            <FileText className="w-8 h-8" />
          </div>
          <p className="text-base font-bold text-text-primary mb-1 truncate max-w-[200px] sm:max-w-xs">{selectedFile.name}</p>
          <p className="text-xs text-text-muted mb-6">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
          
          <div className="flex items-center gap-3 w-full">
            <button 
              onClick={() => setSelectedFile(null)}
              disabled={isUploading}
              className="flex-1 btn btn-outline border-danger/30 text-danger hover:bg-danger/10 disabled:opacity-50"
            >
              Cancel
            </button>
            <button 
              onClick={handleConfirm}
              disabled={isUploading}
              className="flex-1 btn btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} /> Analyze Report
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
