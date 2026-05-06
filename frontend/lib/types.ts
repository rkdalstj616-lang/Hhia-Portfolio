export interface Profile {
  image: string
  text: string
  updatedAt: string
}

export interface Comment {
  id: string
  author: string
  content: string
  createdAt: string
}

export interface GalleryPost {
  id: string
  title: string
  description: string
  images: string[]
  thumbnail: string
  category: 'coloring' | 'illustration' | 'commission'
  createdAt: string
  comments: Comment[]
}

export interface CommissionType {
  name: string
  description: string
  images: string[]
}

export interface CommissionApplication {
  id: string
  typeName: string
  applicantName: string
  contact: string
  request: string
  createdAt: string
  status: 'pending' | 'completed'
}

export interface CommissionInfo {
  content: string
  types: CommissionType[]
  images: string[]
  updatedAt: string
}

export interface Settings {
  geminiApiKey: string
}

export interface AppData {
  profile: Profile
  posts: GalleryPost[]
  commissionInfo: CommissionInfo
  commissionApplications: CommissionApplication[]
  settings: Settings
}

export type Category = 'coloring' | 'illustration' | 'commission'
