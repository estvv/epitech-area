'use client'

import { useEffect, useState } from 'react'
import { Node } from 'reactflow'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import VariablePicker from '@/components/ui/variable-picker'
import VariableInput from '@/components/ui/variable-input'

interface ConfigModalProps {
  node: Node
  onClose: () => void
  onUpdate: (id: string, newPayload: Record<string, any>) => void
  availableVariables?: Array<{
    source: string
    variables: Array<{
      name: string
      type: string
      description?: string
    }>
  }>
}

export default function ConfigModal({ node, onClose, onUpdate, availableVariables = [] }: ConfigModalProps) {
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

  const handleVariableSelect = (key: string, variable: string) => {
    const currentValue = values[key] || ''
    const newValue = currentValue + variable
    setValues((prev) => ({ ...prev, [key]: newValue }))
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

        {availableVariables.length > 0 && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-xs font-medium text-blue-800 mb-1">💡 Variables Available</div>
            <div className="text-xs text-blue-700">
              You can use variables from connected actions. Click the Variables button or use the quick buttons below each field to insert them.
            </div>
          </div>
        )}

        {Object.keys(schema).length === 0 ? (
          <p className="text-gray-500 text-sm">No configuration required.</p>
        ) : (
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {Object.entries(schema).map(([key, prop]: any) => (
              <div key={key} className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-gray-600">
                    {key} {required.includes(key) && <span className="text-red-500">*</span>}
                  </label>
                  {availableVariables.length > 0 && (
                    <VariablePicker
                      availableVariables={availableVariables}
                      onVariableSelect={(variable) => handleVariableSelect(key, variable)}
                    />
                  )}
                </div>
                <VariableInput
                  value={values[key] || ''}
                  onChange={(value) => handleChange(key, value)}
                  placeholder={prop.example || ''}
                  availableVariables={availableVariables}
                  onVariableSelect={(variable) => handleVariableSelect(key, variable)}
                />
                {prop.example && (
                  <div className="text-xs text-gray-500">
                    Example: {prop.example}
                  </div>
                )}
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
