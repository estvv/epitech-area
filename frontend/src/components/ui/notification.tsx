"use client"

import { useState, useEffect } from "react"

export function Notification({ message, type }: { message: string; type?: "success" | "error" }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 3000)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <div
      className={`fixed top-4 right-4 px-4 py-2 rounded shadow-md text-white ${
        type === "error" ? "bg-red-600" : "bg-green-600"
      }`}
    >
      {message}
    </div>
  )
}
