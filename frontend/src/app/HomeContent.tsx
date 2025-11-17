'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/lib/hooks/useAuth'

export default function HomeContent() {
  const { isAuthenticated, user, logout, fetchUser } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [showEmailConfirmed, setShowEmailConfirmed] = useState(false)

  useEffect(() => {
    // Vérifier si l'utilisateur arrive avec le paramètre email_confirmed
    if (searchParams.get('email_confirmed') === 'true') {
      setShowEmailConfirmed(true)
      // Rafraîchir les données utilisateur pour s'assurer qu'il est connecté
      fetchUser()

      // Masquer le message après 5 secondes
      setTimeout(() => {
        setShowEmailConfirmed(false)
        // Nettoyer l'URL
        router.replace('/', { scroll: false })
      }, 5000)
    }
  }, [searchParams, fetchUser, router])

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  return (
    <main className="relative bg-white">
      {/* Message de confirmation d'email */}
      {showEmailConfirmed && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-md mx-4">
          <Alert className="bg-green-50 border-green-200">
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center">
                <svg className="h-3 w-3 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <AlertDescription className="text-green-800">
                Email confirmé avec succès ! Vous êtes maintenant connecté.
              </AlertDescription>
            </div>
          </Alert>
        </div>
      )}

      {/* Nav */}
      <header className="sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-white/80 bg-white/90 border-b border-gray-200">
        <div className="container mx-auto flex items-center justify-between py-4 px-4 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/Logo AREA.svg" alt="AREA Logo" width={40} height={40} className="h-10 w-10"/>
            <div className="text-2xl font-bold bg-gradient-to-r from-[#573280] to-[#23022E] bg-clip-text text-transparent">
              AREA
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#features" className="text-gray-600 hover:text-[#573280] transition-colors">Features</a>
            <a href="#how" className="text-gray-600 hover:text-[#573280] transition-colors">How it works</a>
            <a href="#pricing" className="text-gray-600 hover:text-[#573280] transition-colors">Pricing</a>
            {isAuthenticated && (
              <>
                <Link href="/areas/workspace" className="text-gray-600 hover:text-[#573280] transition-colors font-semibold">
                  My AREAs
                </Link>
                <Link href="/areas" className="text-gray-600 hover:text-[#573280] transition-colors font-semibold">
                  Create AREAs
                </Link>
              </>
            )}
          </nav>
          <div className="flex items-center gap-3">
            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#573280] to-[#23022E] flex items-center justify-center text-white font-medium">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden md:inline text-gray-700">{user.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator/>
                  {user.role === 'admin' && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin" className="cursor-pointer">
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                          Admin Dashboard
                        </div>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="cursor-pointer">
                      Profile & Keys
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600 cursor-pointer">
                    Disconnect
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="ghost" className="text-gray-700 hover:text-[#573280]">Sign in</Button>
                </Link>
                <Link href="/auth/register">
                  <Button className="bg-[#573280] hover:bg-[#23022E] text-white">Get started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EFF8E2] via-white to-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(87,50,128,0.05),transparent_50%),radial-gradient(circle_at_70%_60%,rgba(173,168,182,0.08),transparent_50%)]"/>
        <div className="container mx-auto px-4 lg:px-8 pt-20 pb-24 relative">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#573280]/10 px-4 py-2 text-sm font-medium text-[#23022E] mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#573280] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#573280]"></span>
              </span>
              Automate everything, without complexity.
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-gray-900 mb-6">
              Automate your
              <span className="block mt-2 bg-gradient-to-r from-[#573280] via-[#23022E] to-[#573280] bg-clip-text text-transparent">
                workflow in minutes
              </span>
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
              Connect your favorite apps and services. Build powerful automations without code. Let AREA handle the repetitive tasks.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
              <Link href={isAuthenticated ? "/areas" : "/auth/register"}>
                <Button size="lg" className="bg-[#573280] hover:bg-[#23022E] text-white h-12 px-8 text-base">
                  {isAuthenticated ? "Create AREA →" : "Start for free →"}
                </Button>
              </Link>
              <a href="#how">
                <Button size="lg" variant="outline" className="h-12 px-8 text-base border-gray-300 hover:border-[#573280] hover:text-[#573280]">
                  See how it works
                </Button>
              </a>
            </div>
          </div>

          {/* Workflow Visual */}
          <div className="max-w-5xl mx-auto mt-16">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-[#573280]/20 via-[#ADA8B6]/20 to-[#573280]/20 blur-3xl"/>
              <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-500"/>
                      <div className="w-3 h-3 rounded-full bg-yellow-500"/>
                      <div className="w-3 h-3 rounded-full bg-green-500"/>
                    </div>
                    <span className="ml-4 text-sm font-medium text-gray-600">Workflow: Email to Discord</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"/>
                    Active
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                  <Card className="border-2 border-[#573280]/20 hover:border-[#573280] transition-all hover:shadow-lg">
                    <CardContent className="p-6 text-center">
                      <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-white text-2xl mb-3">
                        ✉️
                      </div>
                      <p className="text-sm font-semibold text-gray-900">Gmail</p>
                      <p className="text-xs text-gray-500 mt-1">New email</p>
                    </CardContent>
                  </Card>
                  <div className="hidden md:flex justify-center">
                    <svg className="w-8 h-8 text-[#573280]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                    </svg>
                  </div>
                  <Card className="border-2 border-[#573280]/20 hover:border-[#573280] transition-all hover:shadow-lg">
                    <CardContent className="p-6 text-center">
                      <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-br from-[#573280] to-[#23022E] flex items-center justify-center text-white text-2xl mb-3">
                        💬
                      </div>
                      <p className="text-sm font-semibold text-gray-900">Discord</p>
                      <p className="text-xs text-gray-500 mt-1">Send message</p>
                    </CardContent>
                  </Card>
                  <div className="hidden md:flex justify-center">
                    <svg className="w-8 h-8 text-[#573280]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                    </svg>
                  </div>
                  <Card className="border-2 border-[#573280]/20 hover:border-[#573280] transition-all hover:shadow-lg">
                    <CardContent className="p-6 text-center">
                      <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-white text-2xl mb-3">
                        📝
                      </div>
                      <p className="text-sm font-semibold text-gray-900">Task</p>
                      <p className="text-xs text-gray-500 mt-1">Create todo</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-24 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900">How it works</h2>
            <p className="mt-4 text-lg text-gray-600">Build powerful automations in 3 simple steps</p>
          </div>
          <div className="grid gap-8 md:grid-cols-3 max-w-6xl mx-auto">
            {[
              {
                title: 'Choose a trigger',
                desc: 'Select from hundreds of apps and events that start your workflow',
                icon: '🎯',
                color: 'from-[#573280] to-[#23022E]'
              },
              {
                title: 'Add actions',
                desc: 'Build your automation flow with drag-and-drop simplicity',
                icon: '⚡',
                color: 'from-[#ADA8B6] to-[#573280]'
              },
              {
                title: 'Activate & relax',
                desc: 'Let AREA monitor and execute your workflows 24/7',
                icon: '🚀',
                color: 'from-[#23022E] to-[#573280]'
              },
            ].map((step, i) => (
              <div key={i} className="relative group">
                <div className={`absolute inset-0 bg-gradient-to-br ${step.color} opacity-5 group-hover:opacity-10 transition-opacity rounded-2xl`}/>
                <Card className="relative border-2 border-gray-200 hover:border-[#573280] transition-all hover:shadow-xl">
                  <CardHeader className="p-8">
                    <div className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center text-3xl mb-4`}>
                      {step.icon}
                    </div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-sm font-bold text-[#573280]">Step {i + 1}</span>
                    </div>
                    <CardTitle className="text-2xl mb-3">{step.title}</CardTitle>
                    <CardDescription className="text-base">{step.desc}</CardDescription>
                  </CardHeader>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl font-bold text-gray-900">Built for productivity</h2>
            <p className="mt-4 text-lg text-gray-600">Fast, simple, and reliable for your critical workflows</p>
          </div>
          <div className="grid gap-8 md:grid-cols-3 max-w-6xl mx-auto">
            {[
              {
                t: 'Lightning fast',
                d: 'Real-time execution with optimized processing queues. Your automations run instantly.',
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z"/>
                  </svg>
                )
              },
              {
                t: 'Simple & intuitive',
                d: 'Clean interface, ready-to-use templates, and visual editor. No coding required.',
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5"/>
                  </svg>
                )
              },
              {
                t: 'Rock solid',
                d: 'Automatic retries, detailed logs, and instant alerts. Your workflows never miss a beat.',
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                  </svg>
                )
              },
            ].map((f, i) => (
              <Card key={i} className="border-2 border-gray-200 hover:border-[#573280] transition-all hover:shadow-xl group">
                <CardHeader className="p-8">
                  <div className="h-14 w-14 rounded-xl bg-[#573280]/10 group-hover:bg-[#573280] text-[#573280] group-hover:text-white flex items-center justify-center mb-4 transition-all">
                    {f.icon}
                  </div>
                  <CardTitle className="text-2xl mb-3">{f.t}</CardTitle>
                  <CardDescription className="text-base leading-relaxed">{f.d}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-sm font-semibold text-[#573280] uppercase tracking-wide">Integrations</p>
            <h3 className="mt-2 text-2xl font-bold text-gray-900">Connect with your favorite tools</h3>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-6 items-center max-w-4xl mx-auto">
            {['Gmail', 'Slack', 'Notion', 'Spotify', 'GitHub', 'Discord'].map((name, i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow border border-gray-200 flex items-center justify-center">
                <span className="text-sm font-medium text-gray-700">{name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl font-bold text-gray-900">Loved by teams worldwide</h2>
            <p className="mt-4 text-lg text-gray-600">Join thousands of teams saving hours every week with AREA</p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 max-w-5xl mx-auto">
            {[
              {
                quote: "AREA transformed how we handle customer onboarding. What used to take hours now happens automatically.",
                author: "Sarah Chen",
                role: "Head of Operations",
                company: "TechStart",
                avatar: "bg-gradient-to-br from-[#573280] to-[#23022E]"
              },
              {
                quote: "We replaced dozens of fragile scripts with robust AREA workflows. Our team can finally focus on what matters.",
                author: "Marcus Rodriguez",
                role: "Engineering Lead",
                company: "DataFlow",
                avatar: "bg-gradient-to-br from-[#ADA8B6] to-[#573280]"
              }
            ].map((testimonial, i) => (
              <Card key={i} className="border-2 border-gray-200 hover:border-[#573280] transition-all">
                <CardHeader className="p-8">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                      </svg>
                    ))}
                  </div>
                  <CardDescription className="text-base text-gray-700 leading-relaxed mb-6">
                    "{testimonial.quote}"
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-8 pb-8">
                  <div className="flex items-center gap-4">
                    <div className={`h-12 w-12 rounded-full ${testimonial.avatar}`}/>
                    <div>
                      <div className="font-semibold text-gray-900">{testimonial.author}</div>
                      <div className="text-sm text-gray-600">{testimonial.role} @ {testimonial.company}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl font-bold text-gray-900">Simple, transparent pricing</h2>
            <p className="mt-4 text-lg text-gray-600">Start free, scale as you grow. No hidden fees.</p>
          </div>
          <div className="grid gap-8 md:grid-cols-3 max-w-6xl mx-auto">
            {[
              {
                name: 'Starter',
                price: 'Free',
                period: 'forever',
                cta: 'Get started',
                features: ['100 tasks/month', 'Core integrations', 'Basic support', 'Community access']
              },
              {
                name: 'Pro',
                price: '$29',
                period: 'per month',
                cta: 'Start 14-day trial',
                popular: true,
                features: ['10,000 tasks/month', 'All integrations', 'Priority support', 'Advanced features', 'Team collaboration']
              },
              {
                name: 'Enterprise',
                price: 'Custom',
                period: 'contact us',
                cta: 'Contact sales',
                features: ['Unlimited tasks', 'Dedicated support', 'SLA guarantee', 'Custom integrations', 'Advanced security']
              },
            ].map((plan, i) => (
              <div key={i} className="relative">
                {plan.popular && (
                  <div className="absolute -top-4 left-0 right-0 flex justify-center">
                    <span className="bg-gradient-to-r from-[#573280] to-[#23022E] text-white text-xs font-bold px-4 py-1 rounded-full">
                      MOST POPULAR
                    </span>
                  </div>
                )}
                <Card className={`h-full ${plan.popular ? 'border-[#573280] border-2 shadow-xl' : 'border-2 border-gray-200'}`}>
                  <CardHeader className="p-8">
                    <CardTitle className="text-2xl mb-2">{plan.name}</CardTitle>
                    <div className="mb-6">
                      <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                      <span className="text-gray-600 ml-2">/ {plan.period}</span>
                    </div>
                    <Link href={isAuthenticated ? "/areas" : "/auth/register"}>
                      <Button className={`w-full h-12 ${plan.popular ? 'bg-[#573280] hover:bg-[#23022E]' : ''}`} variant={plan.popular ? 'default' : 'outline'}>
                        {isAuthenticated ? "Create AREA" : plan.cta}
                      </Button>
                    </Link>
                  </CardHeader>
                  <CardContent className="px-8 pb-8">
                    <ul className="space-y-3">
                      {plan.features.map((feature, j) => (
                        <li key={j} className="flex items-start gap-3">
                          <svg className="w-5 h-5 text-[#573280] mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                          </svg>
                          <span className="text-gray-700">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-gradient-to-br from-[#573280] to-[#23022E] text-white">
        <div className="container mx-auto px-4 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to automate your workflow?</h2>
          <p className="text-xl text-white/90 max-w-2xl mx-auto mb-10">
            Join thousands of teams using AREA to save time and boost productivity
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href={isAuthenticated ? "/areas" : "/auth/register"}>
              <Button size="lg" className="bg-white text-[#573280] hover:bg-gray-100 h-14 px-10 text-lg">
                {isAuthenticated ? "Create AREA →" : "Start free today →"}
              </Button>
            </Link>
            <a href="#how">
              <Button size="lg" variant="outline" className="h-14 px-10 text-lg border-2 border-white text-white bg-white/10 hover:bg-white/20">
                See how it works
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Image src="/Logo AREA.svg" alt="AREA Logo" width={32} height={32} className="h-8 w-8 brightness-0 invert"/>
                <span className="text-xl font-bold text-white">AREA</span>
              </div>
              <p className="text-sm">Automate your workflow with the modern alternative to Zapier & n8n</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#how" className="hover:text-white transition-colors">How it works</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Integrations</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/legal-notices" className="hover:text-white transition-colors">Legal Notices</Link></li>
                <li><Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms</Link></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
            <p>© {new Date().getFullYear()} AREA. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition-colors">Twitter</a>
              <a href="#" className="hover:text-white transition-colors">GitHub</a>
              <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}
