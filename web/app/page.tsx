import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function Home() {
  return (
    <main className="relative">
      {/* Nav */}
      <header className="sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-white/60 bg-white/80 border-b">
        <div className="container mx-auto flex items-center justify-between py-4 px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-indigo-600" />
            <span className="font-semibold">AREA</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground">Fonctionnalités</a>
            <a href="#how" className="hover:text-foreground">Comment ça marche</a>
            <a href="#pricing" className="hover:text-foreground">Tarifs</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/auth/login">
              <Button variant="ghost">Se connecter</Button>
            </Link>
            <Link href="/auth/register">
              <Button>Commencer</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-50 via-white to-purple-50" />
        <div className="container mx-auto grid md:grid-cols-2 gap-10 items-center py-20 px-4">
          <div>
            <span className="inline-flex items-center rounded-full border px-3 py-1 text-xs text-muted-foreground">
              Alternative moderne à Zapier et n8n
            </span>
            <h1 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight">
              Automatisez vos services en quelques clics
            </h1>
            <p className="mt-4 text-muted-foreground max-w-xl">
              Connectez vos applications préférées, créez des scénarios puissants et laissez AREA exécuter les tâches répétitives pour vous.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/auth/register">
                <Button size="lg">Créer un compte gratuit</Button>
              </Link>
              <a href="#how">
                <Button size="lg" variant="outline">Voir comment ça marche</Button>
              </a>
            </div>
            <div className="mt-6 flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex -space-x-2">
                <div className="h-8 w-8 rounded-full bg-indigo-200" />
                <div className="h-8 w-8 rounded-full bg-purple-200" />
                <div className="h-8 w-8 rounded-full bg-pink-200" />
              </div>
              <span>Déjà des équipes qui automatisent avec AREA</span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-6 bg-gradient-to-tr from-indigo-200/50 to-purple-200/50 blur-2xl rounded-3xl" />
            <Card className="relative">
              <CardHeader>
                <CardTitle>Workflow visuel</CardTitle>
                <CardDescription>Exemple de scénario: Gmail → Slack → Notion</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 items-center gap-4">
                  <div className="rounded-lg border p-4 text-center">
                    <div className="h-10 w-10 mx-auto rounded-md bg-red-500/80" />
                    <p className="mt-2 text-sm">Gmail: Nouveau email</p>
                  </div>
                  <div className="text-center text-2xl">→</div>
                  <div className="rounded-lg border p-4 text-center">
                    <div className="h-10 w-10 mx-auto rounded-md bg-indigo-500/80" />
                    <p className="mt-2 text-sm">Slack: Envoyer un message</p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 items-center gap-4 opacity-90">
                  <div className="col-span-3 text-center text-muted-foreground text-xs">+ Sauvegarde dans Notion</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="container mx-auto py-16 px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold">Comment ça marche</h2>
          <p className="mt-2 text-muted-foreground">Créez des automatisations en 3 étapes simples.</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { title: 'Choisissez un déclencheur', desc: 'Nouveau mail, nouveau fichier, nouvel événement…' },
            { title: 'Ajoutez des actions', desc: 'Envoyer un message, créer une tâche, déplacer un fichier…' },
            { title: 'Activez et laissez tourner', desc: 'AREA surveille et exécute en continu.' },
          ].map((step, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-10 w-10 rounded-md bg-indigo-600 text-white grid place-items-center font-semibold">{i + 1}</div>
                <CardTitle className="mt-2 text-xl">{step.title}</CardTitle>
                <CardDescription>{step.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold">Pensé pour la productivité</h2>
            <p className="mt-2 text-muted-foreground">Rapide, simple et fiable pour vos flux critiques.</p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { t: 'Rapidité', d: 'Exécutions temps réel et files de traitement optimisées.' },
              { t: 'Simplicité', d: 'Interface claire, modèles prêts à l’emploi et éditeur visuel.' },
              { t: 'Fiabilité', d: 'Reprises automatiques, logs détaillés et alertes.' },
            ].map((f, i) => (
              <Card key={i}>
                <CardHeader>
                  <div className="h-10 w-10 rounded-md bg-indigo-100 text-indigo-700 grid place-items-center font-semibold">{i === 0 ? '⚡' : i === 1 ? '✨' : '✅'}</div>
                  <CardTitle className="mt-2 text-xl">{f.t}</CardTitle>
                  <CardDescription>{f.d}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Logos */}
      <section className="container mx-auto py-10 px-4">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-6 items-center opacity-70">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-10 bg-muted rounded" />
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold">Ils gagnent des heures chaque semaine</h2>
            <p className="mt-2 text-muted-foreground">AREA alimente les automatisations d’équipes ambitieuses.</p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {[1, 2].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <CardTitle className="text-lg">« AREA a simplifié nos opérations »</CardTitle>
                  <CardDescription>Nous avons remplacé des scripts fragiles par des scénarios robustes.</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center gap-3 text-sm text-muted-foreground">
                  <div className="h-10 w-10 rounded-full bg-indigo-200" />
                  <div>
                    <div className="text-foreground">Alex, Ops @ Startup</div>
                    <div>+10h économisées par semaine</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold">Tarifs simples</h2>
            <p className="mt-2 text-muted-foreground">Commencez gratuitement, évoluez selon vos besoins.</p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { name: 'Starter', price: 'Gratuit', cta: 'Créer un compte' },
              { name: 'Pro', price: '29€ / mois', cta: 'Essai 14 jours' },
              { name: 'Business', price: '49€ / mois', cta: 'Nous contacter' },
            ].map((p, i) => (
              <Card key={i} className={i === 1 ? 'border-indigo-300 ring-1 ring-indigo-200' : ''}>
                <CardHeader>
                  <CardTitle className="text-xl flex items-baseline justify-between">
                    <span>{p.name}</span>
                    <span className="text-lg font-normal text-muted-foreground">{p.price}</span>
                  </CardTitle>
                  <CardDescription>Tout le nécessaire pour {p.name.toLowerCase()}.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Scénarios illimités</li>
                    <li>• Connecteurs populaires</li>
                    <li>• Logs & reprises</li>
                  </ul>
                  <div className="mt-6">
                    <Link href={i === 2 ? '/auth/register' : '/auth/register'}>
                      <Button className="w-full">{p.cta}</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="container mx-auto px-4 py-16 text-center">
        <h3 className="text-2xl md:text-3xl font-semibold">Prêt à supercharger vos workflows ?</h3>
        <p className="mt-2 text-muted-foreground">Créez votre premier scénario en moins de 2 minutes.</p>
        <div className="mt-6">
          <Link href="/auth/register">
            <Button size="lg">Commencer gratuitement</Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-indigo-600" />
            <span>AREA © {new Date().getFullYear()}</span>
          </div>
          <div className="flex gap-4">
            <a href="#features">Fonctionnalités</a>
            <a href="#pricing">Tarifs</a>
            <Link href="/auth/login">Se connecter</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
