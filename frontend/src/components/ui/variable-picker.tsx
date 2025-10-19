'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Plus } from 'lucide-react'
import { Button } from './button'

interface VariablePickerProps {
  availableVariables: Array<{
    source: string // nom de l'action source
    variables: Array<{
      name: string
      type: string
      description?: string
    }>
  }>
  onVariableSelect: (variable: string) => void
  disabled?: boolean
}

export default function VariablePicker({
  availableVariables,
  onVariableSelect,
  disabled = false
}: VariablePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  if (availableVariables.length === 0) {
    return null
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className="h-8 px-2 text-xs bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300"
      >
        <Plus className="h-3 w-3 mr-1" />
        Variables
        <ChevronDown className={`h-3 w-3 ml-1 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </Button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
          <div className="p-2">
            <div className="text-xs font-medium text-gray-700 mb-2 px-2">
              Available Variables
            </div>
            <div className="space-y-1">
              {availableVariables.map((source, sourceIndex) => (
                <div key={sourceIndex} className="border-b border-gray-100 pb-2 last:border-b-0">
                  <div className="text-xs font-medium text-gray-600 px-2 py-1 bg-gray-50 rounded">
                    From: {source.source}
                  </div>
                  <div className="space-y-1 mt-1">
                    {source.variables.map((variable, varIndex) => (
                      <button
                        key={varIndex}
                        onClick={() => {
                          onVariableSelect(`{${variable.name}}`)
                          setIsOpen(false)
                        }}
                        className="w-full text-left px-2 py-1.5 text-xs hover:bg-blue-50 hover:text-blue-700 rounded transition-colors group"
                        title={variable.description || `${variable.type} - Click to insert`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-blue-600 group-hover:text-blue-700">
                            {`{${variable.name}}`}
                          </span>
                          <span className="text-gray-400 text-xs">
                            {variable.type}
                          </span>
                        </div>
                        {variable.description && (
                          <div className="text-gray-500 text-xs mt-0.5 truncate">
                            {variable.description}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 pt-2 border-t border-gray-200">
              <div className="text-xs text-gray-500 px-2">
                💡 Click on a variable to insert it into your field
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
