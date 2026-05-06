'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Trash2, X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { CommentSection } from '@/components/comment-section'
import { useAdmin } from '@/lib/admin-context'
import { MAIN_MODAL_SIZE_CLASS } from '@/lib/modal-size'
import type { GalleryPost } from '@/lib/types'
import { cn } from '@/lib/utils'

interface GalleryItemModalProps {
  post: GalleryPost | null
  isOpen: boolean
  onClose: () => void
  onDelete: (id: string) => void
  onCommentAdded: (postId: string, author: string, content: string) => void
}

export function GalleryItemModal({
  post,
  isOpen,
  onClose,
  onDelete,
  onCommentAdded,
}: GalleryItemModalProps) {
  const { isAdmin } = useAdmin()
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  if (!post) return null

  const hasMultipleImages = post.images.length > 1

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % post.images.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + post.images.length) % post.images.length)
  }

  const handleDelete = () => {
    onDelete(post.id)
    setShowDeleteConfirm(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={cn(MAIN_MODAL_SIZE_CLASS, 'max-w-7xl')}>
        <div className="flex flex-col lg:flex-row">
          {/* Image Section */}
          <div className="relative flex-1 bg-black lg:flex-[1_1_auto]">
            <div className="relative h-[58vh] sm:h-[68vh] lg:h-[90vh] xl:h-[92vh]">
              <img
                src={post.images[currentImageIndex] || post.thumbnail}
                alt={post.title}
                className="size-full object-contain"
              />
              
              {/* Navigation Arrows */}
              {hasMultipleImages && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-2 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70"
                  >
                    <ChevronLeft className="size-6" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-2 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70"
                  >
                    <ChevronRight className="size-6" />
                  </button>
                </>
              )}

              {/* Image Indicators */}
              {hasMultipleImages && (
                <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5">
                  {post.images.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={cn(
                        'size-2 rounded-full transition-colors',
                        index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Content Section */}
          <div className="flex w-full flex-col lg:w-72 xl:w-80">
            <DialogHeader className="border-b p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <DialogTitle className="text-lg">{post.title}</DialogTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {new Date(post.createdAt).toLocaleDateString('ko-KR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                {isAdmin && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setShowDeleteConfirm(true)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>
            </DialogHeader>

            <ScrollArea className="flex-1 p-4">
              {/* Description */}
              {post.description && (
                <p className="mb-6 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                  {post.description}
                </p>
              )}

              {/* Comments */}
              <CommentSection
                comments={post.comments}
                onAddComment={(content) => onCommentAdded(post.id, '익명', content)}
              />
            </ScrollArea>
          </div>
        </div>

        {/* Delete Confirmation */}
        {showDeleteConfirm && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="mx-4 rounded-lg bg-background p-6 shadow-lg">
              <h3 className="mb-2 font-semibold">게시물 삭제</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                이 게시물을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
                  취소
                </Button>
                <Button variant="destructive" onClick={handleDelete}>
                  삭제
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
