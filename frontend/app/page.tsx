'use client'

import { User, Palette, PenTool, MessageSquare, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const categories = [
  {
    href: '/profile',
    title: '프로필',
    description: '작가 소개 및 챗봇 문의',
    icon: User,
    gradient: 'from-primary/20 to-accent/20',
  },
  {
    href: '/coloring-samples',
    title: '컬러링 샘플',
    description: '컬러링 작업 샘플',
    icon: Palette,
    gradient: 'from-accent/20 to-secondary/40',
  },
  {
    href: '/illustrations',
    title: '일러스트',
    description: '일러스트레이션 작품',
    icon: PenTool,
    gradient: 'from-secondary/40 to-primary/20',
  },
  {
    href: '/commission',
    title: '커미션',
    description: '커미션 안내',
    icon: MessageSquare,
    gradient: 'from-primary/30 to-accent/30',
  },
]

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Hero Section */}
      <section className="relative flex flex-1 flex-col items-center justify-center px-6 py-20">
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <div className="mb-8 inline-flex items-center justify-center rounded-full bg-primary/10 px-4 py-2">
            <span className="text-sm font-medium text-primary">어서오세요 청포도농장입니다.</span>
          </div>
          
          <h1 className="mb-6 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Hia
            <span className="block text-primary">Artist Portfolio</span>
          </h1>
          
          <p className="mx-auto mb-12 max-w-xl text-pretty text-lg text-muted-foreground">
            contact: pdhia0616@gmail.com
          </p>

          {/* Category Cards */}
          <div className="grid gap-4 sm:grid-cols-2">
            {categories.map((category) => {
              const Icon = category.icon
              return (
                <Link key={category.href} to={category.href}>
                  <Card className="group relative overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1">
                    <div className={`absolute inset-0 bg-gradient-to-br ${category.gradient} opacity-50`} />
                    <CardHeader className="relative pb-2">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                          <Icon className="size-5 text-primary" />
                        </div>
                        <CardTitle className="text-lg">{category.title}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="relative flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">{category.description}</p>
                      <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-white px-6 py-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Hia. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
