'use client'

import { memo } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Settings, X } from 'lucide-react'

const ReactionNode = ({ data, id }: NodeProps) => {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    purple: 'bg-purple-500',
    indigo: 'bg-indigo-500',
    pink: 'bg-pink-500',
    orange: 'bg-orange-500',
  }

  const bgColorClasses = {
    blue: 'bg-blue-50 border-blue-200',
    green: 'bg-green-50 border-green-200',
    red: 'bg-red-50 border-red-200',
    yellow: 'bg-yellow-50 border-yellow-200',
    purple: 'bg-purple-50 border-purple-200',
    indigo: 'bg-indigo-50 border-indigo-200',
    pink: 'bg-pink-50 border-pink-200',
    orange: 'bg-orange-50 border-orange-200',
  }


  const color = data.color || 'purple'

  return (
    <div className={`px-4 py-3 shadow-lg rounded-lg border-2 ${bgColorClasses[color as keyof typeof bgColorClasses]} min-w-[200px]`}>
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 !bg-[#573280]"
      />

      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-lg ${colorClasses[color as keyof typeof colorClasses]} flex items-center justify-center text-white text-xl flex-shrink-0`}>
          {data.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="text-sm font-semibold text-gray-900 truncate">{data.service}</h3>
            <button className="text-gray-400 hover:text-gray-600 transition-colors">
              <Settings className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-gray-600 truncate">{data.reaction}</p>
          <div className="mt-2 flex items-center gap-1">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
              Reaction
            </span>
          </div>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 !bg-[#573280]"
      />
    </div>
  )
}

export default memo(ReactionNode)




