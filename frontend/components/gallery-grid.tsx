'use client'

import { useState } from 'react'
import { Plus, Image as ImageIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { GalleryItemModal } from '@/components/gallery-item-modal'
import { PostEditor } from '@/components/post-editor'
import { useAdmin } from '@/lib/admin-context'
import type { GalleryPost, Category } from '@/lib/types'

interface GalleryGridProps {
  posts: GalleryPost[]
  category: Category
  onPostCreated: (post: GalleryPost) => void
  onPostDeleted: (id: string) => void
  onCommentAdded: (postId: string, author: string, content: string) => void
}

export function GalleryGrid({
  posts,
  category,
  onPostCreated,
  onPostDeleted,
  onCommentAdded,
}: GalleryGridProps) {
  const { isAdmin } = useAdmin()
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null)
  const [showEditor, setShowEditor] = useState(false)
  const selectedPost = posts.find((post) => post.id === selectedPostId) ?? null

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {/* Add New Post Button (Admin Only) */}
        {isAdmin && (
          <Card
            className="group cursor-pointer border-dashed transition-all hover:border-primary hover:bg-primary/5"
            onClick={() => setShowEditor(true)}
          >
            <CardContent className="flex aspect-square flex-col items-center justify-center gap-2 p-6">
              <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary/20">
                <Plus className="size-6 text-primary" />
              </div>
              <span className="text-sm font-medium text-muted-foreground">
                새 게시물 추가
              </span>
            </CardContent>
          </Card>
        )}

        {/* Gallery Items */}
        {posts.map((post) => (
          <Card
            key={post.id}
            className="group cursor-pointer overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1"
            onClick={() => setSelectedPostId(post.id)}
          >
            <CardContent className="p-0">
              <div className="relative aspect-square overflow-hidden bg-muted">
                {post.thumbnail ? (
                  <img
                    src={post.thumbnail}
                    alt={post.title}
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center">
                    <ImageIcon className="size-12 text-muted-foreground/30" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="line-clamp-1 font-medium">{post.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {post.description}
                </p>
                <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{new Date(post.createdAt).toLocaleDateString('ko-KR')}</span>
                  {post.comments.length > 0 && (
                    <>
                      <span>•</span>
                      <span>댓글 {post.comments.length}</span>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Empty State */}
        {posts.length === 0 && !isAdmin && (
          <div className="col-span-full py-20 text-center">
            <ImageIcon className="mx-auto size-12 text-muted-foreground/30" />
            <p className="mt-4 text-muted-foreground">아직 게시물이 없습니다.</p>
          </div>
        )}
      </div>

      {/* Gallery Item Modal */}
      <GalleryItemModal
        post={selectedPost}
        isOpen={!!selectedPost}
        onClose={() => setSelectedPostId(null)}
        onDelete={(id) => {
          onPostDeleted(id)
          setSelectedPostId(null)
        }}
        onCommentAdded={onCommentAdded}
      />

      {/* Post Editor Modal */}
      <PostEditor
        isOpen={showEditor}
        onClose={() => setShowEditor(false)}
        category={category}
        onSave={(post) => {
          onPostCreated(post)
          setShowEditor(false)
        }}
      />
    </>
  )
}
