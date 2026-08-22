import api from './axios';
import {
  ApiResponse,
  Blog,
  BlogFilters,
  Category,
  Comment,
  Notification,
  Bookmark,
  User,
  DashboardStats,
  AdminStats,
} from '@/types';

// Auth
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post<ApiResponse<{ user: User; accessToken: string }>>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<ApiResponse<{ user: User; accessToken: string }>>('/auth/login', data),

  logout: () => api.post<ApiResponse>('/auth/logout'),

  getMe: () => api.get<ApiResponse<User>>('/auth/me'),

  refresh: () => api.post<ApiResponse<{ accessToken: string }>>('/auth/refresh'),
};

// Blogs
export const blogApi = {
  getBlogs: (filters?: BlogFilters) =>
    api.get<ApiResponse<Blog[]>>('/blogs', { params: filters }),

  getBlogBySlug: (slug: string) =>
    api.get<ApiResponse<Blog>>(`/blogs/${slug}`),

  createBlog: (data: FormData) =>
    api.post<ApiResponse<Blog>>('/blogs', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  updateBlog: (id: string, data: FormData) =>
    api.put<ApiResponse<Blog>>(`/blogs/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  deleteBlog: (id: string) => api.delete<ApiResponse>(`/blogs/${id}`),

  getUserBlogs: (userId: string, params?: { page?: number; limit?: number; status?: string }) =>
    api.get<ApiResponse<Blog[]>>(`/blogs/user/${userId}`, { params }),

  getDashboardStats: () => api.get<ApiResponse<DashboardStats>>('/blogs/dashboard/stats'),

  getAdminStats: () => api.get<ApiResponse<AdminStats>>('/blogs/admin/stats'),

  getAdminBlogs: (params?: { page?: number; limit?: number }) =>
    api.get<ApiResponse<Blog[]>>('/blogs/admin/all', { params }),
};

// Comments
export const commentApi = {
  getComments: (blogId: string, params?: { page?: number; limit?: number }) =>
    api.get<ApiResponse<Comment[]>>(`/comments/${blogId}`, { params }),

  createComment: (data: { content: string; blogId: string; parentId?: string }) =>
    api.post<ApiResponse<Comment>>('/comments', data),

  updateComment: (id: string, content: string) =>
    api.put<ApiResponse<Comment>>(`/comments/${id}`, { content }),

  deleteComment: (id: string) => api.delete<ApiResponse>(`/comments/${id}`),

  toggleLike: (id: string) => api.post<ApiResponse>(`/comments/${id}/like`),
};

// Categories
export const categoryApi = {
  getCategories: () => api.get<ApiResponse<Category[]>>('/categories'),

  getCategoryBySlug: (slug: string) => api.get<ApiResponse<Category>>(`/categories/${slug}`),

  createCategory: (data: { name: string; description?: string; color?: string }) =>
    api.post<ApiResponse<Category>>('/categories', data),

  updateCategory: (id: string, data: Partial<Category>) =>
    api.put<ApiResponse<Category>>(`/categories/${id}`, data),

  deleteCategory: (id: string) => api.delete<ApiResponse>(`/categories/${id}`),
};

// Bookmarks
export const bookmarkApi = {
  getBookmarks: (params?: { page?: number; limit?: number }) =>
    api.get<ApiResponse<Bookmark[]>>('/bookmarks', { params }),

  toggleBookmark: (blogId: string) =>
    api.post<ApiResponse>('/bookmarks', { blogId }),

  removeBookmark: (id: string) => api.delete<ApiResponse>(`/bookmarks/${id}`),
};

// Likes
export const likeApi = {
  toggleBlogLike: (blogId: string) =>
    api.post<ApiResponse>('/likes/blog', { blogId }),

  toggleCommentLike: (commentId: string) =>
    api.post<ApiResponse>('/likes/comment', { commentId }),
};

// Users
export const userApi = {
  getUsers: (params?: { page?: number; search?: string }) =>
    api.get<ApiResponse<User[]>>('/users', { params }),

  getUserById: (id: string) => api.get<ApiResponse<User>>(`/users/${id}`),

  updateUser: (id: string, data: FormData) =>
    api.put<ApiResponse<User>>(`/users/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  deleteUser: (id: string) => api.delete<ApiResponse>(`/users/${id}`),

  followUser: (id: string) => api.post<ApiResponse>(`/users/${id}/follow`),

  getUserStats: (id: string) => api.get<ApiResponse>(`/users/${id}/stats`),
};

// Notifications
export const notificationApi = {
  getNotifications: (params?: { page?: number; limit?: number }) =>
    api.get<ApiResponse<{ notifications: Notification[]; unreadCount: number }>>('/notifications', { params }),

  markAsRead: (id: string) => api.patch<ApiResponse>(`/notifications/${id}/read`),

  markAllRead: () => api.patch<ApiResponse>('/notifications/read-all'),

  deleteNotification: (id: string) => api.delete<ApiResponse>(`/notifications/${id}`),
};

// Upload
export const uploadApi = {
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post<ApiResponse<{ url: string; publicId: string }>>('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteImage: (publicId: string) => api.delete<ApiResponse>('/upload', { data: { publicId } }),
};
