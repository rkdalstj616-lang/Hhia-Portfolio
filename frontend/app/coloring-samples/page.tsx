'use client'

import { useState, useEffect } from 'react'
import { Palette } from 'lucide-react'
import { GalleryGrid } from '@/components/gallery-grid'
import { getPosts, deletePost, addComment } from '@/lib/storage'
import type { GalleryPost } from '@/lib/types'

export default function ColoringSamplesPage() {
  const [posts, setPosts] = useState<GalleryPost[]>([])

  useEffect(() => {
    setPosts(getPosts('coloring'))
  }, [])

  const handlePostCreated = (post: GalleryPost) => {
    setPosts((prev) => [post, ...prev])
  }

  const handlePostDeleted = (id: string) => {
    deletePost(id)
    setPosts((prev) => prev.filter((p) => p.id !== id))
  }

  const handleCommentAdded = (postId: string, author: string, content: string) => {
    const comment = addComment(postId, author, content)
    if (comment) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, comments: [...p.comments, comment] } : p
        )
      )
    }
  }

  return (
    <div className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
              <Palette className="size-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Coloring Samples</h1>
              <p className="text-sm text-muted-foreground">컬러링 작업 샘플</p>
            </div>
          </div>
        </div>

        {/* Gallery Grid */}
        <GalleryGrid
          posts={posts}
          category="coloring"
          onPostCreated={handlePostCreated}
          onPostDeleted={handlePostDeleted}
          onCommentAdded={handleCommentAdded}
        />
      </div>
    </div>
  )
}
