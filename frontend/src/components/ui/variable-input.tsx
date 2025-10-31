'use client'

import { useState, useRef } from 'react'
import { Plus } from 'lucide-react'

interface VariableInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  availableVariables: Array<{
    source: string
    variables: Array<{
      name: string
      type: string
      description?: string
    }>
  }>
  onVariableSelect: (variable: string) => void
}

export default function VariableInput({
  value,
  onChange,
  placeholder,
  className = '',
  availableVariables,
  onVariableSelect
}: VariableInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleVariableClick = (variable: string) => {
    const input = inputRef.current
    if (input) {
      const start = input.selectionStart || 0
      const end = input.selectionEnd || 0
      const newValue = value.substring(0, start) + variable + value.substring(end)
      onChange(newValue)

      // Restaurer le focus et la position du curseur
      setTimeout(() => {
        input.focus()
        const newPosition = start + variable.length
        input.setSelectionRange(newPosition, newPosition)
      }, 0)
    }
    onVariableSelect(variable)
  }

  // Détecter si le champ contient des variables
  const hasVariables = /\{[^}]+\}/.test(value)

  return (
    <div className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#573280] focus:border-[#573280] ${className}`}
        />
        {hasVariables && (
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
            <div className="w-2 h-2 bg-blue-500 rounded-full" title="Contains variables" />
          </div>
        )}
      </div>

      {availableVariables.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1">
          {availableVariables.map((source, sourceIndex) =>
            source.variables.map((variable, varIndex) => (
              <button
                key={`${sourceIndex}-${varIndex}`}
                onClick={() => handleVariableClick(`{${variable.name}}`)}
                className="inline-flex items-center px-2 py-1 text-xs bg-blue-50 text-blue-700 border border-blue-200 rounded hover:bg-blue-100 hover:border-blue-300 transition-colors"
                title={`Insert {${variable.name}} from ${source.source}`}
              >
                <Plus className="h-3 w-3 mr-1" />
                {`{${variable.name}}`}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
