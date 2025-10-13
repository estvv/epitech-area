'use client'

import { useEffect, useState } from 'react'
import { Node } from 'reactflow'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ConfigModalProps {
  node: Node
  onClose: () => void
  onUpdate: (id: string, newPayload: Record<string, any>) => void
}

export default function ConfigModal({ node, onClose, onUpdate }: ConfigModalProps) {
  const schema = node.data?.payload_schema?.properties ?? {}
  const required = node.data?.payload_schema?.required ?? []
  const [values, setValues] = useState<Record<string, any>>(node.data?.payload || {})
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setValues(node.data?.payload || {})
  }, [node])

  const handleChange = (key: string, value: any) => {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  const handleSave = () => {
    for (const field of required) {
      if (values[field] === undefined || values[field] === '') {
        alert(`Field "${field}" is required.`)
        return
      }
    }

    onUpdate(node.id, values)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-500 hover:text-gray-700">
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Configure {node.data?.name}
        </h2>

        {Object.keys(schema).length === 0 ? (
          <p className="text-gray-500 text-sm">No configuration required.</p>
        ) : (
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {Object.entries(schema).map(([key, prop]: any) => (
              <div key={key} className="space-y-1">
                <label className="block text-xs font-medium text-gray-600">
                  {key} {required.includes(key) && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="text"
                  placeholder={prop.example || ''}
                  value={values[key] || ''}
                  onChange={(e) => handleChange(key, e.target.value)}
                  className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                />
              </div>
            ))}
          </div>
        )}

        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

        <div className="flex justify-end mt-5 gap-3">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>Save</Button>
        </div>
      </div>
    </div>
  )
}
