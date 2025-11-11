import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { placeholderImages } from "@/lib/placeholder-images.json"

export default function Home() {
  const heroImage = placeholderImages.find(p => p.id === "hero-greenhouse")
  
  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-14 flex items-center">
        <Link href="#" className="flex items-center justify-center font-bold" prefetch={false}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6 text-primary"
          >
            <path d="M12 22c-2 0-2-2-2-2v-3c0-1.1-.9-2-2-2H4.3c-1.2 0-2.2-1.3-1.8-2.5C3 13.1 3.2 12 4 12h8c2.2 0 4-1.8 4-4V4.5c0-1.4 1.1-2.5 2.5-2.5s2.5 1.1 2.5 2.5V8c0 5.5-4.5 10-10 10h-2z" />
          </svg>
          <span className="ml-2">GreenAI Climate</span>
        </Link>
      </header>
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 relative">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover object-center -z-10 opacity-20"
              priority
              data-ai-hint={heroImage.imageHint}
            />
          )}
          <div className="container px-4 md:px-6 text-center">
            <div className="space-y-4">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none font-headline">
                GreenAI Climate
              </h1>
              <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                Smart Monitoring. Smarter Growth.
              </p>
              <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg">
                An AI-powered system to monitor and predict greenhouse climate conditions for optimal plant health.
              </p>
            </div>
            <div className="mt-6">
              <Link href="/dashboard">
                <Button size="lg">
                  Get Started
                  <ArrowRight className="ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">
          Developed as a Minor Project on AI-Based Greenhouse Climate Control.
        </p>
      </footer>
    </div>
  )
}
