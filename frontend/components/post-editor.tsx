'use client'

import { useState, useRef } from 'react'
import { ImagePlus, X, Upload } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { createPost } from '@/lib/storage'
import { filesToWebP, createThumbnail } from '@/lib/image-utils'
import { MAIN_MODAL_SIZE_CLASS } from '@/lib/modal-size'
import type { GalleryPost, Category } from '@/lib/types'

interface PostEditorProps {
  isOpen: boolean
  onClose: () => void
  category: Category
  onSave: (post: GalleryPost) => void
}

export function PostEditor({ isOpen, onClose, category, onSave }: PostEditorProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsLoading(true)
    try {
      const isIllustration = category === 'illustration'
      const maxWidth = isIllustration ? 2048 : 1200
      const quality = isIllustration ? 0.92 : 0.85
      const webpImages = await filesToWebP(files, maxWidth, quality)
      setImages((prev) => [...prev, ...webpImages])
    } catch (error) {
      console.error('Image upload failed:', error)
    } finally {
      setIsLoading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    if (!title.trim() || images.length === 0) return

    setIsLoading(true)
    try {
      const isIllustration = category === 'illustration'
      const thumbnailSize = isIllustration ? 720 : 400
      const thumbnailQuality = isIllustration ? 0.9 : 0.8
      const thumbnail = await createThumbnail(images[0], thumbnailSize, thumbnailQuality)
      const newPost = createPost({
        title: title.trim(),
        description: description.trim(),
        images,
        thumbnail,
        category,
      })
      onSave(newPost)
      resetForm()
    } catch (error) {
      console.error('Failed to create post:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setImages([])
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className={MAIN_MODAL_SIZE_CLASS}>
        <DialogHeader>
          <DialogTitle>새 게시물 작성</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Title */}
          <div>
            <label className="mb-1.5 block text-sm font-medium">제목</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="게시물 제목을 입력하세요"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-sm font-medium">설명</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="게시물 설명을 입력하세요"
              className="min-h-24"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="mb-1.5 block text-sm font-medium">이미지</label>
            <div className="grid grid-cols-3 gap-3">
              {images.map((image, index) => (
                <div
                  key={index}
                  className="group relative aspect-square overflow-hidden rounded-lg bg-muted"
                >
                  <img
                    src={image}
                    alt={`Upload ${index + 1}`}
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
                    <span className="text-xs text-muted-foreground">이미지 추가</span>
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
            <p className="mt-2 text-xs text-muted-foreground">
              이미지는 자동으로 WebP 형식으로 변환됩니다.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            취소
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!title.trim() || images.length === 0 || isLoading}
          >
            {isLoading ? (
              <>
                <div className="mr-2 size-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                저장 중...
              </>
            ) : (
              <>
                <Upload className="mr-2 size-4" />
                게시
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
