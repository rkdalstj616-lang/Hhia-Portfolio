'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Settings, LogIn, LogOut } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { useAdmin } from '@/lib/admin-context'
import { getSettings, verifyAdminPassword } from '@/lib/storage'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

function GreenGrapeLogo() {
  return (
    <div className="flex size-10 items-center justify-center rounded-full bg-emerald-50 ring-1 ring-emerald-200">
      <svg
        viewBox="0 0 40 40"
        className="size-7"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M20 5.5C20 8 19 9.5 17 11" stroke="#166534" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="23.5" cy="7.5" rx="3.3" ry="2.1" transform="rotate(-20 23.5 7.5)" fill="#86efac" />
        <circle cx="16" cy="14" r="4.2" fill="#bbf7d0" />
        <circle cx="24" cy="14" r="4.2" fill="#86efac" />
        <circle cx="12" cy="21" r="4.2" fill="#86efac" />
        <circle cx="20" cy="21" r="4.2" fill="#4ade80" />
        <circle cx="28" cy="21" r="4.2" fill="#86efac" />
        <circle cx="16" cy="28" r="4.2" fill="#4ade80" />
        <circle cx="24" cy="28" r="4.2" fill="#22c55e" />
        <circle cx="18.5" cy="20" r="0.7" fill="#14532d" />
        <circle cx="21.8" cy="20" r="0.7" fill="#14532d" />
        <path d="M18.6 22.5c.5.8 2.4.8 2.9 0" stroke="#14532d" strokeWidth="0.9" strokeLinecap="round" />
      </svg>
    </div>
  )
}

function DecoraProfileIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#fce7f3" />
      <circle cx="12" cy="10" r="3" fill="#f9a8d4" />
      <path d="M7.5 17.5c1.2-2 2.8-3 4.5-3s3.3 1 4.5 3" stroke="#be185d" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="6.5" cy="8" r="1" fill="#fda4af" />
      <circle cx="17.5" cy="8" r="1" fill="#fda4af" />
    </svg>
  )
}

function DecoraColoringIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#fef9c3" />
      <circle cx="9" cy="10" r="2.1" fill="#fca5a5" />
      <circle cx="13.8" cy="8.9" r="2" fill="#93c5fd" />
      <circle cx="15.2" cy="13.8" r="2" fill="#86efac" />
      <path d="M8.2 16.3c1.3.9 2.5 1.2 3.8 1.2" stroke="#a16207" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

function DecoraIllustrationIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#ede9fe" />
      <path d="M8 16.5 15.6 8.9c.5-.5 1.3-.5 1.8 0l.7.7c.5.5.5 1.3 0 1.8L10.5 19" fill="#c4b5fd" />
      <path d="M8 16.5 15.6 8.9c.5-.5 1.3-.5 1.8 0l.7.7c.5.5.5 1.3 0 1.8L10.5 19" stroke="#6d28d9" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m7.2 19.8 2.9-.8-2.1-2.1-.8 2.9Z" fill="#f9a8d4" stroke="#6d28d9" strokeWidth="1.1" strokeLinejoin="round" />
      <circle cx="7" cy="8" r="1" fill="#f9a8d4" />
    </svg>
  )
}

function DecoraCommissionIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#cffafe" />
      <rect x="6.8" y="7.8" width="10.4" height="8" rx="2" fill="#a5f3fc" stroke="#0e7490" strokeWidth="1.2" />
      <path d="M9.2 11h5.6M9.2 13.2h3.8" stroke="#0e7490" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M10.5 15.8 9.8 18l2.1-1.3" fill="#67e8f9" stroke="#0e7490" strokeWidth="1.1" strokeLinejoin="round" />
      <circle cx="16.9" cy="8.4" r="1" fill="#fda4af" />
    </svg>
  )
}

const navItems = [
  {
    href: '/profile',
    label: '프로필',
    icon: DecoraProfileIcon,
    decoBackground: 'from-pink-100 via-rose-50 to-yellow-100',
    decoBorder: 'border-pink-300',
    decoIcon: 'bg-pink-200 ring-pink-300',
    decoSticker: 'bg-pink-300',
  },
  {
    href: '/coloring-samples',
    label: '컬러링 샘플',
    icon: DecoraColoringIcon,
    decoBackground: 'from-amber-100 via-yellow-50 to-lime-100',
    decoBorder: 'border-amber-300',
    decoIcon: 'bg-yellow-200 ring-amber-300',
    decoSticker: 'bg-amber-300',
  },
  {
    href: '/illustrations',
    label: '일러스트',
    icon: DecoraIllustrationIcon,
    decoBackground: 'from-violet-100 via-fuchsia-50 to-pink-100',
    decoBorder: 'border-fuchsia-300',
    decoIcon: 'bg-fuchsia-200 ring-fuchsia-300',
    decoSticker: 'bg-fuchsia-300',
  },
  {
    href: '/commission',
    label: '커미션',
    icon: DecoraCommissionIcon,
    decoBackground: 'from-sky-100 via-cyan-50 to-emerald-100',
    decoBorder: 'border-cyan-300',
    decoIcon: 'bg-cyan-200 ring-cyan-300',
    decoSticker: 'bg-cyan-300',
  },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { isAdmin, setIsAdmin } = useAdmin()
  const [showLoginDialog, setShowLoginDialog] = useState(false)
  const [showSettingsDialog, setShowSettingsDialog] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleLogin = () => {
    if (verifyAdminPassword(password)) {
      setIsAdmin(true)
      setShowLoginDialog(false)
      setPassword('')
      setError('')
    } else {
      setError('비밀번호가 틀립니다')
    }
  }

  const handleLogout = () => {
    setIsAdmin(false)
  }

  return (
    <>
      <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-sidebar-border bg-sidebar">
        {/* Logo / Title */}
        <div className="flex h-16 items-center justify-center border-b border-sidebar-border">
          <Link href="/" className="flex items-center gap-2">
            <GreenGrapeLogo />
            <span className="text-lg font-semibold text-sidebar-foreground">Hia</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-3 p-4">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'group relative flex items-center gap-3 overflow-hidden rounded-2xl border-2 px-3 py-2.5 text-sm font-semibold text-foreground transition-all',
                  item.decoBorder,
                  isActive
                    ? 'border-white bg-white shadow-[4px_4px_0_rgba(236,72,153,0.28)]'
                    : cn(
                        `bg-gradient-to-r ${item.decoBackground}`,
                        'hover:-translate-y-0.5 hover:border-white hover:bg-white hover:shadow-[4px_4px_0_rgba(236,72,153,0.22)]'
                      )
                )}
              >
                <span className={cn('relative z-10 flex size-10 items-center justify-center rounded-full ring-2', item.decoIcon)}>
                  <Icon className="size-6" />
                </span>
                <span className="relative z-10">{item.label}</span>
                <span className={cn('pointer-events-none absolute -right-1 -top-1 size-3 rounded-full opacity-80', item.decoSticker)} />
                <span className="pointer-events-none absolute bottom-1 right-3 h-1.5 w-6 rounded-full bg-white/70" />
              </Link>
            )
          })}
        </nav>

        {/* Admin Section */}
        <div className="border-t border-sidebar-border p-4">
          {isAdmin ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-sidebar-primary">
                <div className="size-2 rounded-full bg-primary" />
                관리자 모드
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setShowSettingsDialog(true)}
                >
                  <Settings className="mr-1.5 size-4" />
                  설정
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                >
                  <LogOut className="size-4" />
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start"
              onClick={() => setShowLoginDialog(true)}
            >
              <LogIn className="mr-2 size-4" />
              관리자 로그인
            </Button>
          )}
        </div>
      </aside>

      {/* Login Dialog */}
      <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>관리자 로그인</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Input
              type="password"
              placeholder="비밀번호를 입력하세요"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError('')
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowLoginDialog(false)}>
              취소
            </Button>
            <Button onClick={handleLogin}>로그인</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Settings Dialog */}
      <AdminSettingsDialog 
        open={showSettingsDialog} 
        onOpenChange={setShowSettingsDialog} 
      />
    </>
  )
}

function AdminSettingsDialog({ 
  open, 
  onOpenChange 
}: { 
  open: boolean
  onOpenChange: (open: boolean) => void 
}) {
  const [apiKey, setApiKey] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (open) {
      setApiKey(getSettings().geminiApiKey)
    }
  }, [open])

  const handleSave = async () => {
    const { updateSettings } = await import('@/lib/storage')
    updateSettings({ geminiApiKey: apiKey })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>관리자 설정</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Gemini API Key</label>
            <Input
              type="password"
              placeholder="API 키를 입력하세요"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              AI 챗봇 기능을 사용하려면 Gemini API 키가 필요합니다.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            닫기
          </Button>
          <Button onClick={handleSave}>
            {saved ? '저장됨!' : '저장'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
