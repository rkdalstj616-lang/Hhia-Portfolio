'use client'

import { useState } from 'react'
import { MessageCircle, Send, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import type { Comment } from '@/lib/types'

interface CommentSectionProps {
  comments: Comment[]
  onAddComment: (content: string) => void
}

export function CommentSection({ comments, onAddComment }: CommentSectionProps) {
  const [content, setContent] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return

    onAddComment(content.trim())
    setContent('')
    setIsExpanded(false)
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <MessageCircle className="size-4 text-muted-foreground" />
        <h4 className="font-medium">댓글 {comments.length > 0 && `(${comments.length})`}</h4>
      </div>

      {/* Comment Form */}
      <form onSubmit={handleSubmit} className="mb-6 space-y-3">
        {isExpanded ? (
          <>
            <Textarea
              placeholder="댓글을 입력하세요..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-20"
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsExpanded(false)
                  setContent('')
                }}
              >
                취소
              </Button>
              <Button type="submit" size="sm" disabled={!content.trim()}>
                <Send className="mr-1.5 size-3.5" />
                등록
              </Button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            className="w-full rounded-lg border border-dashed p-3 text-sm text-muted-foreground transition-colors hover:border-primary hover:bg-primary/5"
          >
            댓글을 남겨보세요...
          </button>
        )}
      </form>

      {/* Comment List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            아직 댓글이 없습니다. 첫 번째 댓글을 남겨보세요!
          </p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="rounded-lg bg-muted/50 p-3">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex size-6 items-center justify-center rounded-full bg-primary/10">
                  <User className="size-3 text-primary" />
                </div>
                <span className="text-sm font-medium">{comment.author}</span>
                <span className="text-xs text-muted-foreground">
                  {new Date(comment.createdAt).toLocaleDateString('ko-KR')}
                </span>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{comment.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
