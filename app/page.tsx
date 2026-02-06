'use client'

import { useState } from 'react'
import { callAIAgent, type NormalizedAgentResponse } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Loader2, Copy, RefreshCw, Check, Sparkles } from 'lucide-react'

// TypeScript interfaces based on actual agent response structure
interface GreetingResult {
  greeting: string
  style_used: string
  user_name: string
}

interface GreetingResponse extends NormalizedAgentResponse {
  result: GreetingResult
}

const AGENT_ID = '6985de8406a4464374867891'

const GREETING_STYLES = [
  { id: 'Casual', label: 'Casual', color: 'bg-coral-100 hover:bg-coral-200 text-coral-800' },
  { id: 'Formal', label: 'Formal', color: 'bg-peach-100 hover:bg-peach-200 text-peach-800' },
  { id: 'Funny', label: 'Funny', color: 'bg-amber-100 hover:bg-amber-200 text-amber-800' },
  { id: 'Inspirational', label: 'Inspirational', color: 'bg-rose-100 hover:bg-rose-200 text-rose-800' },
]

export default function Home() {
  const [formData, setFormData] = useState({ name: '', style: 'Casual' })
  const [loading, setLoading] = useState(false)
  const [greetingData, setGreetingData] = useState<GreetingResult | null>(null)
  const [copied, setCopied] = useState(false)
  const [showGreeting, setShowGreeting] = useState(false)

  const handleGenerateGreeting = async () => {
    if (!formData.name.trim()) {
      return
    }

    setLoading(true)
    setShowGreeting(false)
    setGreetingData(null)

    const message = `Generate a ${formData.style} greeting for ${formData.name}`
    const result = await callAIAgent(message, AGENT_ID)

    setLoading(false)

    if (result.success && result.response.status === 'success') {
      const greetingResponse = result.response as GreetingResponse
      setGreetingData(greetingResponse.result)
      setTimeout(() => setShowGreeting(true), 100)
    }
  }

  const handleCopy = async () => {
    if (greetingData?.greeting) {
      const success = await copyToClipboard(greetingData.greeting)
      if (success) {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    }
  }

  const handleRegenerate = () => {
    handleGenerateGreeting()
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !loading && formData.name.trim()) {
      handleGenerateGreeting()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-rose-50 to-amber-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-8">
        {/* Header Section */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="w-8 h-8 text-orange-500" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 bg-clip-text text-transparent">
              Greeting Hub
            </h1>
          </div>
          <p className="text-lg text-gray-600 font-medium">
            Brighten your day with a personalized greeting
          </p>
        </div>

        {/* Main Input Card */}
        <Card className="border-2 border-orange-100 shadow-xl bg-white/80 backdrop-blur">
          <CardHeader className="pb-4">
            <CardTitle className="text-2xl text-gray-800">Create Your Greeting</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Name Input Field */}
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-semibold text-gray-700 block">
                Your Name
              </label>
              <Input
                id="name"
                type="text"
                placeholder="Enter your name..."
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                onKeyPress={handleKeyPress}
                className="h-12 text-base border-2 border-gray-200 focus:border-orange-400 focus:ring-orange-400 transition-all duration-200"
                disabled={loading}
              />
            </div>

            {/* Style Selector */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-gray-700 block">
                Greeting Style
              </label>
              <div className="flex flex-wrap gap-2">
                {GREETING_STYLES.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setFormData(prev => ({ ...prev, style: style.id }))}
                    disabled={loading}
                    className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-200 transform hover:scale-105 ${
                      formData.style === style.id
                        ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerateGreeting}
              disabled={loading || !formData.name.trim()}
              className="w-full h-12 text-base font-semibold bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:from-orange-600 hover:via-rose-600 hover:to-amber-600 text-white shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Generate Greeting
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Greeting Output Card */}
        {greetingData && (
          <Card
            className={`border-2 border-orange-200 shadow-2xl bg-gradient-to-br from-white to-orange-50/30 backdrop-blur transform transition-all duration-500 ${
              showGreeting ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl text-gray-800">Your Personalized Greeting</CardTitle>
                {/* Style Indicator Badge */}
                <Badge className="bg-gradient-to-r from-orange-500 to-rose-500 text-white px-3 py-1 text-sm">
                  {greetingData.style_used}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Greeting Display */}
              <div className="bg-white/60 rounded-2xl p-6 shadow-inner border border-orange-100">
                <p className="text-2xl font-serif text-gray-800 leading-relaxed text-center">
                  {greetingData.greeting}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  onClick={handleCopy}
                  variant="outline"
                  className="flex-1 h-11 border-2 border-gray-300 hover:border-orange-400 hover:bg-orange-50 transition-all duration-200"
                >
                  {copied ? (
                    <>
                      <Check className="mr-2 h-4 w-4 text-green-600" />
                      <span className="text-green-600 font-medium">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="mr-2 h-4 w-4" />
                      Copy Greeting
                    </>
                  )}
                </Button>
                <Button
                  onClick={handleRegenerate}
                  variant="outline"
                  disabled={loading}
                  className="flex-1 h-11 border-2 border-gray-300 hover:border-orange-400 hover:bg-orange-50 transition-all duration-200 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Regenerate
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
