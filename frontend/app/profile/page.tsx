'use client'

import { useState, useEffect, useRef } from 'react'
import { Camera, Edit2, Save, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Chatbot } from '@/components/chatbot'
import { useAdmin } from '@/lib/admin-context'
import { getProfile, updateProfile } from '@/lib/storage'
import type { Profile } from '@/lib/types'
import { fileToWebP } from '@/lib/image-utils'

export default function ProfilePage() {
  const { isAdmin } = useAdmin()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState('')
  const [editImage, setEditImage] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const data = getProfile()
    setProfile(data)
    setEditText(data.text)
    setEditImage(data.image)
  }, [])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const webpDataUrl = await fileToWebP(file, 800, 0.9)
      setEditImage(webpDataUrl)
    } catch (error) {
      console.error('Image upload failed:', error)
    }
  }

  const handleSave = () => {
    const updated = updateProfile({ text: editText, image: editImage })
    setProfile(updated)
    setIsEditing(false)
  }

  const handleCancel = () => {
    if (profile) {
      setEditText(profile.text)
      setEditImage(profile.image)
    }
    setIsEditing(false)
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-foreground">Profile</h1>
          {isAdmin && !isEditing && (
            <Button onClick={() => setIsEditing(true)} variant="outline">
              <Edit2 className="mr-2 size-4" />
              편집
            </Button>
          )}
          {isAdmin && isEditing && (
            <div className="flex gap-2">
              <Button onClick={handleCancel} variant="outline">
                <X className="mr-2 size-4" />
                취소
              </Button>
              <Button onClick={handleSave}>
                <Save className="mr-2 size-4" />
                저장
              </Button>
            </div>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Profile Card */}
          <Card className="overflow-hidden">
            <CardContent className="p-6">
              {/* Profile Image */}
              <div className="relative mb-6">
                <div className="relative mx-auto aspect-square w-48 overflow-hidden rounded-full bg-muted">
                  {(isEditing ? editImage : profile.image) ? (
                    <img
                      src={isEditing ? editImage : profile.image}
                      alt="Profile"
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-6xl font-bold text-muted-foreground/30">
                      H
                    </div>
                  )}
                  {isEditing && (
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition-opacity hover:opacity-100"
                    >
                      <Camera className="size-8" />
                    </button>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </div>

              {/* Profile Text */}
              <div className="text-center">
                <h2 className="mb-4 text-xl font-semibold">Hia</h2>
                {isEditing ? (
                  <Textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="min-h-32 text-center"
                    placeholder="자기소개를 입력하세요..."
                  />
                ) : (
                  <p className="whitespace-pre-wrap text-muted-foreground leading-relaxed">
                    {profile.text}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Chatbot */}
          <Chatbot profileText={profile.text} />
        </div>
      </div>
    </div>
  )
}
