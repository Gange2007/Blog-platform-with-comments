export interface User {
  _id: string;
  name: string;
  email: string;
  profileImage?: string;
  bio?: string;
  role: 'user' | 'admin';
  social?: {
    github?: string;
    linkedin?: string;
    website?: string;
  };
  followers: UserRef[];
  following: UserRef[];
  blogCount?: number;
  bookmarkCount?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserRef {
  _id: string;
  name: string;
  profileImage?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  color?: string;
}

export interface Blog {
  _id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  coverImage?: string;
  category: Category;
  tags: string[];
  author: User;
  views: number;
  likes: string[];
  bookmarks: string[];
  isPublished: boolean;
  publishedAt?: string;
  readTime?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  content: string;
  author: UserRef & { bio?: string };
  blog: string;
  parent?: string;
  likes: string[];
  isEdited: boolean;
  replies?: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  recipient: string;
  sender: UserRef;
  type: 'like' | 'comment' | 'reply' | 'follow' | 'blog_published';
  message?: string;
  blog?: { _id: string; title: string; slug: string };
  comment?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Bookmark {
  _id: string;
  user: string;
  blog: Blog;
  createdAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  pagination?: PaginationMeta;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface BlogFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  tag?: string;
  author?: string;
  sort?: 'newest' | 'oldest' | 'most_viewed' | 'most_liked' | 'trending';
}

export interface DashboardStats {
  totalBlogs: number;
  publishedBlogs: number;
  draftBlogs: number;
  totalViews: number;
  totalLikes: number;
  recentBlogs: Partial<Blog>[];
}

export interface AdminStats {
  totalUsers: number;
  totalBlogs: number;
  totalComments: number;
  mostViewedBlogs: Partial<Blog>[];
  mostActiveUsers: {
    _id: string;
    blogCount: number;
    totalViews: number;
    user: { name: string; profileImage?: string; email: string };
  }[];
}
