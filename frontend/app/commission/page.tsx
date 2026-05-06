'use client'

import { useState, useEffect, useRef } from 'react'
import { MessageSquare, Edit2, Save, X, ImagePlus, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useAdmin } from '@/lib/admin-context'
import { createCommissionApplication, getCommissionApplications, getCommissionInfo, updateCommissionInfo } from '@/lib/storage'
import { filesToWebP } from '@/lib/image-utils'
import { toast } from 'sonner'
import type { CommissionApplication, CommissionInfo, CommissionType } from '@/lib/types'

export default function CommissionPage() {
  const { isAdmin } = useAdmin()
  const [info, setInfo] = useState<CommissionInfo | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState('')
  const [editTypes, setEditTypes] = useState(['', '', ''])
  const [editTypeImages, setEditTypeImages] = useState<string[][]>([[], [], []])
  const [editImages, setEditImages] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isApplicationOpen, setIsApplicationOpen] = useState(false)
  const [selectedType, setSelectedType] = useState<CommissionType | null>(null)
  const [applications, setApplications] = useState<CommissionApplication[]>([])
  const [applicantName, setApplicantName] = useState('')
  const [contact, setContact] = useState('')
  const [request, setRequest] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const typeInputRefs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    const data = getCommissionInfo()
    const savedApplications = getCommissionApplications()
    setInfo(data)
    setEditContent(data.content)
    setEditTypes(data.types.map((type) => type.description).concat(['', '', '']).slice(0, 3))
    setEditTypeImages(data.types.map((type) => type.images).concat([[], [], []]).slice(0, 3))
    setEditImages(data.images)
    setApplications(savedApplications)
  }, [])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsLoading(true)
    try {
      const webpImages = await filesToWebP(files, 1200, 0.85)
      setEditImages((prev) => [...prev, ...webpImages])
    } catch (error) {
      console.error('Image upload failed:', error)
    } finally {
      setIsLoading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleTypeImageUpload = async (typeIndex: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsLoading(true)
    try {
      const webpImages = await filesToWebP(files, 1200, 0.85)
      setEditTypeImages((prev) => {
        const next = [...prev]
        next[typeIndex] = [...(next[typeIndex] ?? []), ...webpImages]
        return next
      })
    } catch (error) {
      console.error('Type image upload failed:', error)
    } finally {
      setIsLoading(false)
      if (typeInputRefs.current[typeIndex]) {
        typeInputRefs.current[typeIndex]!.value = ''
      }
    }
  }

  const removeImage = (index: number) => {
    setEditImages((prev) => prev.filter((_, i) => i !== index))
  }

  const removeTypeImage = (typeIndex: number, imageIndex: number) => {
    setEditTypeImages((prev) => {
      const next = [...prev]
      next[typeIndex] = (next[typeIndex] ?? []).filter((_, i) => i !== imageIndex)
      return next
    })
  }

  const openApplicationDialog = (type: CommissionType) => {
    setSelectedType(type)
    setApplicantName('')
    setContact('')
    setRequest('')
    setIsApplicationOpen(true)
  }

  const handleApplicationSubmit = () => {
    if (!selectedType) return

    const trimmedName = applicantName.trim()
    const trimmedContact = contact.trim()
    const trimmedRequest = request.trim()

    if (!trimmedName || !trimmedContact || !trimmedRequest) {
      toast.error('신청자명, 연락처, 요청사항을 모두 입력해 주세요.')
      return
    }

    setIsSubmitting(true)
    try {
      const saved = createCommissionApplication({
        typeName: selectedType.name,
        applicantName: trimmedName,
        contact: trimmedContact,
        request: trimmedRequest,
      })

      setApplications((prev) => [saved, ...prev])
      setIsApplicationOpen(false)
      setSelectedType(null)
      toast.success(`${saved.typeName} 신청이 접수되었습니다.`)
    } catch (error) {
      console.error('Commission application failed:', error)
      toast.error('신청 접수에 실패했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSave = () => {
    const types = ['A타입', 'B타입', 'C타입'].map((name, index) => ({
      name,
      description: editTypes[index]?.trim() ?? '',
      images: editTypeImages[index] ?? [],
    }))

    const updated = updateCommissionInfo({
      content: editContent,
      types,
      images: editImages,
    })
    setInfo(updated)
    setIsEditing(false)
  }

  const handleCancel = () => {
    if (info) {
      setEditContent(info.content)
      setEditTypes(info.types.map((type) => type.description).concat(['', '', '']).slice(0, 3))
      setEditTypeImages(info.types.map((type) => type.images).concat([[], [], []]).slice(0, 3))
      setEditImages(info.images)
    }
    setIsEditing(false)
  }

  if (!info) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
              <MessageSquare className="size-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Commission</h1>
              <p className="text-sm text-muted-foreground">커미션 안내</p>
            </div>
          </div>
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

        {/* Content */}
        <Card className="border-0 shadow-none">
          <CardContent className="p-6">
            {isEditing ? (
              <div className="space-y-6">
                {/* Text Editor */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium">내용</label>
                  <Textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    placeholder="커미션 안내 내용을 입력하세요..."
                    className="min-h-64"
                  />
                </div>

                {/* Type Editor */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium">타입 세부설명</label>
                  <div className="grid gap-4">
                    {['A타입', 'B타입', 'C타입'].map((name, index) => (
                      <div key={name} className="rounded-xl border border-border p-4">
                        <div className="mb-3 text-sm font-semibold text-foreground">{name}</div>
                        <Textarea
                          value={editTypes[index] ?? ''}
                          onChange={(e) => {
                            const next = [...editTypes]
                            next[index] = e.target.value
                            setEditTypes(next)
                          }}
                          placeholder={`${name}의 세부설명을 입력하세요...`}
                          className="min-h-24"
                        />
                        <div className="mt-4">
                          <div className="mb-2 text-sm font-medium text-foreground">{name} 이미지</div>
                          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                            {(editTypeImages[index] ?? []).map((image, imageIndex) => (
                              <div
                                key={`${name}-${imageIndex}`}
                                className="group relative aspect-square overflow-hidden rounded-lg bg-muted"
                              >
                                <img
                                  src={image}
                                  alt={`${name} ${imageIndex + 1}`}
                                  className="size-full object-cover"
                                />
                                <button
                                  onClick={() => removeTypeImage(index, imageIndex)}
                                  className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100"
                                >
                                  <X className="size-4" />
                                </button>
                              </div>
                            ))}
                            <button
                              onClick={() => typeInputRefs.current[index]?.click()}
                              disabled={isLoading}
                              className="flex aspect-square flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed transition-colors hover:border-primary hover:bg-primary/5 disabled:opacity-50"
                            >
                              {isLoading ? (
                                <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                              ) : (
                                <>
                                  <ImagePlus className="size-6 text-muted-foreground" />
                                  <span className="text-xs text-muted-foreground">추가</span>
                                </>
                              )}
                            </button>
                          </div>
                          <input
                            ref={(element) => {
                              typeInputRefs.current[index] = element
                            }}
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={(e) => handleTypeImageUpload(index, e)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Image Upload */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium">이미지</label>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                    {editImages.map((image, index) => (
                      <div
                        key={index}
                        className="group relative aspect-square overflow-hidden rounded-lg bg-muted"
                      >
                        <img
                          src={image}
                          alt={`Commission ${index + 1}`}
                          className="size-full object-cover"
                        />
                        <button
                          onClick={() => removeImage(index)}
                          className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isLoading}
                      className="flex aspect-square flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed transition-colors hover:border-primary hover:bg-primary/5 disabled:opacity-50"
                    >
                      {isLoading ? (
                        <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                      ) : (
                        <>
                          <ImagePlus className="size-6 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">추가</span>
                        </>
                      )}
                    </button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Content Display */}
                <div className="prose prose-sm max-w-none">
                  <p className="whitespace-pre-wrap leading-relaxed text-foreground">
                    {info.content}
                  </p>
                </div>

                {/* Type Display */}
                {info.types.length > 0 && (
                  <div>
                    <h2 className="mb-3 text-sm font-medium text-foreground">타입</h2>
                    <div className="grid gap-3 md:grid-cols-3">
                      {info.types.map((type) => (
                        <div key={type.name} className="rounded-xl border border-border bg-muted/40 p-4">
                          <div className="mb-2 text-sm font-semibold text-foreground">{type.name}</div>
                          <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                            {type.description || '설명이 없습니다.'}
                          </p>
                          {type.images.length > 0 && (
                            <div className="mt-4 grid grid-cols-2 gap-2">
                              {type.images.map((image, imageIndex) => (
                                <div key={`${type.name}-${imageIndex}`} className="overflow-hidden rounded-lg bg-muted">
                                  <img
                                    src={image}
                                    alt={`${type.name} image ${imageIndex + 1}`}
                                    className="w-full object-cover"
                                  />
                                </div>
                              ))}
                            </div>
                          )}
                          <Button
                            type="button"
                            onClick={() => openApplicationDialog(type)}
                            className="mt-4 w-full"
                          >
                            <Send className="mr-2 size-4" />
                            이 타입으로 신청
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Images Display */}
                {info.images.length > 0 && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {info.images.map((image, index) => (
                      <div
                        key={index}
                        className="overflow-hidden rounded-lg bg-muted"
                      >
                        <img
                          src={image}
                          alt={`Commission example ${index + 1}`}
                          className="w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Last Updated */}
                <p className="text-xs text-muted-foreground">
                  마지막 업데이트:{' '}
                  {new Date(info.updatedAt).toLocaleDateString('ko-KR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>

                {isAdmin && applications.length > 0 && (
                  <div className="pt-4">
                    <h2 className="mb-3 text-sm font-medium text-foreground">신청 내역</h2>
                    <div className="space-y-3">
                      {applications.map((application) => (
                        <div key={application.id} className="rounded-xl border border-border bg-muted/40 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="font-semibold text-foreground">{application.typeName}</div>
                            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                              {application.status === 'pending' ? '대기중' : '완료'}
                            </span>
                          </div>
                          <div className="mt-2 text-sm text-muted-foreground">
                            {application.applicantName} · {application.contact}
                          </div>
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                            {application.request}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isApplicationOpen} onOpenChange={setIsApplicationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedType?.name ?? '커미션 신청'}</DialogTitle>
            <DialogDescription>
              선택한 타입으로 커미션 신청 내용을 남겨주세요.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">신청자명</label>
              <Input
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                placeholder="이름을 입력하세요"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">연락처</label>
              <Input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="이메일 또는 연락 가능한 계정을 입력하세요"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">요청사항</label>
              <Textarea
                value={request}
                onChange={(e) => setRequest(e.target.value)}
                placeholder="원하는 내용, 분위기, 용도 등을 적어주세요"
                className="min-h-32"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsApplicationOpen(false)}>
              취소
            </Button>
            <Button onClick={handleApplicationSubmit} disabled={isSubmitting}>
              {isSubmitting ? '신청 중...' : '신청하기'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
