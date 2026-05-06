'use client'

import type { AppData, GalleryPost, Profile, CommissionInfo, Settings, Comment, Category, CommissionType, CommissionApplication } from './types'

const STORAGE_KEY = 'artist-portfolio-data'

const defaultCommissionTypes: CommissionType[] = [
  { name: 'A타입', description: '기본 일러스트 작업', images: [] },
  { name: 'B타입', description: '캐릭터 중심 작업', images: [] },
  { name: 'C타입', description: '배경 포함 작업', images: [] },
]

const defaultData: AppData = {
  profile: {
    image: '',
    text: '안녕하세요! 그림을 그리는 작가입니다. 다양한 일러스트와 컬러링 작업을 하고 있어요.',
    updatedAt: new Date().toISOString(),
  },
  posts: [],
  commissionInfo: {
    content: '커미션 문의는 DM으로 부탁드려요!',
    types: defaultCommissionTypes,
    images: [],
    updatedAt: new Date().toISOString(),
  },
  commissionApplications: [],
  settings: {
    geminiApiKey: '',
  },
}

function getData(): AppData {
  if (typeof window === 'undefined') return defaultData
  
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData))
    return defaultData
  }
  
  try {
    const parsed = JSON.parse(stored) as Partial<AppData>
    const legacyTypes = (parsed.commissionInfo as Partial<CommissionInfo> | undefined)?.types

    const commissionTypes = Array.isArray(legacyTypes)
      ? legacyTypes.map((type, index) => {
          if (typeof type === 'string') {
            return {
              name: defaultCommissionTypes[index]?.name ?? `${index + 1}타입`,
              description: type,
              images: [],
            }
          }

          return {
            name: type?.name ?? defaultCommissionTypes[index]?.name ?? `${index + 1}타입`,
            description: type?.description ?? '',
            images: type?.images ?? [],
          }
        })
      : defaultCommissionTypes

    return {
      ...defaultData,
      ...parsed,
      profile: {
        ...defaultData.profile,
        ...parsed.profile,
      },
      posts: parsed.posts ?? defaultData.posts,
      commissionInfo: {
        ...defaultData.commissionInfo,
        ...parsed.commissionInfo,
        types: commissionTypes,
      },
      commissionApplications: parsed.commissionApplications ?? defaultData.commissionApplications,
      settings: {
        ...defaultData.settings,
        ...parsed.settings,
      },
    }
  } catch {
    return defaultData
  }
}

function saveData(data: AppData): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

// Profile operations
export function getProfile(): Profile {
  return getData().profile
}

export function updateProfile(profile: Partial<Profile>): Profile {
  const data = getData()
  data.profile = {
    ...data.profile,
    ...profile,
    updatedAt: new Date().toISOString(),
  }
  saveData(data)
  return data.profile
}

// Posts operations
export function getPosts(category?: Category): GalleryPost[] {
  const data = getData()
  if (category) {
    return data.posts.filter(p => p.category === category)
  }
  return data.posts
}

export function getPost(id: string): GalleryPost | undefined {
  return getData().posts.find(p => p.id === id)
}

export function createPost(post: Omit<GalleryPost, 'id' | 'createdAt' | 'comments'>): GalleryPost {
  const data = getData()
  const newPost: GalleryPost = {
    ...post,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    comments: [],
  }
  data.posts.unshift(newPost)
  saveData(data)
  return newPost
}

export function updatePost(id: string, updates: Partial<GalleryPost>): GalleryPost | undefined {
  const data = getData()
  const index = data.posts.findIndex(p => p.id === id)
  if (index === -1) return undefined
  
  data.posts[index] = { ...data.posts[index], ...updates }
  saveData(data)
  return data.posts[index]
}

export function deletePost(id: string): boolean {
  const data = getData()
  const index = data.posts.findIndex(p => p.id === id)
  if (index === -1) return false
  
  data.posts.splice(index, 1)
  saveData(data)
  return true
}

// Comments operations
export function addComment(postId: string, author: string, content: string): Comment | undefined {
  const data = getData()
  const post = data.posts.find(p => p.id === postId)
  if (!post) return undefined
  
  const comment: Comment = {
    id: crypto.randomUUID(),
    author,
    content,
    createdAt: new Date().toISOString(),
  }
  post.comments.push(comment)
  saveData(data)
  return comment
}

export function deleteComment(postId: string, commentId: string): boolean {
  const data = getData()
  const post = data.posts.find(p => p.id === postId)
  if (!post) return false
  
  const index = post.comments.findIndex(c => c.id === commentId)
  if (index === -1) return false
  
  post.comments.splice(index, 1)
  saveData(data)
  return true
}

// Commission info operations
export function getCommissionInfo(): CommissionInfo {
  return getData().commissionInfo
}

export function updateCommissionInfo(info: Partial<CommissionInfo>): CommissionInfo {
  const data = getData()
  data.commissionInfo = {
    ...data.commissionInfo,
    ...info,
    updatedAt: new Date().toISOString(),
  }
  saveData(data)
  return data.commissionInfo
}

// Commission application operations
export function getCommissionApplications(): CommissionApplication[] {
  return getData().commissionApplications
}

export function createCommissionApplication(application: Omit<CommissionApplication, 'id' | 'createdAt' | 'status'>): CommissionApplication {
  const data = getData()
  const newApplication: CommissionApplication = {
    ...application,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    status: 'pending',
  }

  data.commissionApplications.unshift(newApplication)
  saveData(data)
  return newApplication
}

// Settings operations
export function getSettings(): Settings {
  return getData().settings
}

export function updateSettings(settings: Partial<Settings>): Settings {
  const data = getData()
  data.settings = { ...data.settings, ...settings }
  saveData(data)
  return data.settings
}

// Admin authentication
const ADMIN_PASSWORD = '0616'

export function verifyAdminPassword(password: string): boolean {
  return password === ADMIN_PASSWORD
}
