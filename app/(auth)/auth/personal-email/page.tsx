"use client"
import { useState } from "react"
import { Mail, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

// Shown by the (app) layout to any signed-in user who has no personal email on
// file (accounts created before it became mandatory).
export default function PersonalEmailPage() {
  const [value, setValue]     = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState("")

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/user/personal-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ personalEmail: value.trim().toLowerCase() }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) { setError(data.error ?? "Something went wrong. Please try again."); return }
      // Full reload so the (app) layout re-reads the saved value.
      window.location.href = "/dashboard"
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 bg-primary-50 dark:bg-primary-900/20 rounded-xl flex items-center justify-center">
          <Mail className="h-5 w-5 text-primary-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold">Add your personal email</h1>
          <p className="text-sm text-muted-foreground">Required to keep your account recoverable</p>
        </div>
      </div>

      <p className="text-sm text-muted-foreground mb-6">
        If you forget your password, we send the reset code to your personal email — not your work address,
        which you may lose access to if you change jobs. Your corporate email is only used for verification.
      </p>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl px-4 py-3 mb-5 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={save} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="personal-email">Personal email</Label>
          <Input id="personal-email" type="email" autoComplete="email" placeholder="you@gmail.com"
            value={value} onChange={(e) => setValue(e.target.value)} required autoFocus />
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={loading || !value.includes("@")}>
          {loading ? "Saving…" : "Save and continue"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </Button>
      </form>
    </div>
  )
}
