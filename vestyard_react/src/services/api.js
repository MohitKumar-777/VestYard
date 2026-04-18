// src/services/api.js
import axios from 'axios';

// Base API configuration
const API_BASE_URL = 'http://localhost:3001';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important for cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token if available
api.interceptors.request.use(
  (config) => {
    // Add any auth headers here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      console.error('Unauthorized access - redirecting to login');
      // You can dispatch a logout action here if using Redux
      // or trigger a logout in your auth context
    }
    return Promise.reject(error);
  }
);

// Auth API endpoints
export const authAPI = {
  // Login
  login: async (email, password) => {
    const response = await api.post('/login', { email, password });
    return response.data;
  },

  // Signup
  signup: async (userData) => {
    const response = await api.post('/signup', userData);
    return response.data;
  },

  // Send OTP
  sendOTP: async (email, context) => {
    const response = await api.post('/send-otp', { email, context });
    return response.data;
  },

  // Verify OTP
  verifyOTP: async (email, otp, signupToken) => {
    const response = await api.post('/verify-otp', { email, otp, signupToken });
    return response.data;
  },

  // Forgot password
  forgotPassword: async (email) => {
    const response = await api.post('/forgot-password', { email });
    return response.data;
  },

  // Reset password
  resetPassword: async (email, newPassword) => {
    const response = await api.post('/reset-password', { email, newPassword });
    return response.data;
  },

  // Logout
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  // Refresh token
  refreshToken: async () => {
    const response = await api.post('/auth/refresh');
    return response.data;
  },

  // Check auth status
  checkAuth: async () => {
    const response = await api.get('/profile/me');
    return response.data;
  },

  // Google OAuth
  googleAuth: () => {
    window.location.href = `${API_BASE_URL}/auth/google`;
  }
};

// Profile API endpoints
export const profileAPI = {
  // Get current user profile
  getProfile: async () => {
    const response = await api.get('/profile/me');
    return response.data;
  },

  // Update name
  updateName: async (name) => {
    const response = await api.patch('/profile/name', { name });
    return response.data;
  },

  // Update username
  updateUsername: async (username) => {
    const response = await api.patch('/profile/username', { username });
    return response.data;
  },

  // Update phone
  updatePhone: async (phone) => {
    const response = await api.patch('/profile/phone', { phone });
    return response.data;
  },

  // Update profile picture
  updateProfilePicture: async (file) => {
    const formData = new FormData();
    formData.append('profile_picture', file);

    const response = await api.patch('/profile/picture', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete profile picture
  deleteProfilePicture: async () => {
    const response = await api.delete('/profile/picture');
    return response.data;
  },

  // Get all users (for chat)
  getUsers: async () => {
    const response = await api.get('/profile/users');
    return response.data;
  }
};

// Address API endpoints
export const addressAPI = {
  // Get user addresses
  getAddresses: async () => {
    const response = await api.get('/profile/address');
    return response.data;
  },

  // Create or update address
  saveAddress: async (addressData) => {
    const response = await api.post('/profile/address', addressData);
    return response.data;
  }
};

// Feed API endpoints
export const feedAPI = {
  // Get all posts
  getPosts: async () => {
    const response = await api.get('/feed');
    return response.data;
  },

  // Create new post
  createPost: async (postData) => {
    const formData = new FormData();
    formData.append('content', postData.content || '');
    formData.append('tag', postData.tag);

    if (postData.attachments && postData.attachments.length > 0) {
      postData.attachments.forEach((file, index) => {
        formData.append('attachments', file);
      });
    }

    const response = await api.post('/feed', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete post
  deletePost: async (postId) => {
    const response = await api.delete(`/feed/${postId}`);
    return response.data;
  },

  // Like/unlike post
  toggleLike: async (postId, type) => {
    const response = await api.post(`/feed/${postId}/like`, { type });
    return response.data;
  },

  // Get like counts
  getLikeCounts: async (postId) => {
    const response = await api.get(`/feed/${postId}/like`);
    return response.data;
  },

  // Add comment
  addComment: async (postId, content) => {
    const response = await api.post(`/feed/${postId}/comment`, { content });
    return response.data;
  },

  // Get comments
  getComments: async (postId) => {
    const response = await api.get(`/feed/${postId}/comments`);
    return response.data;
  }
};

// Chat API endpoints
export const chatAPI = {
  // Get messages for a room
  getMessages: async (room) => {
    const response = await api.get(`/chat/${room}/messages`);
    return response.data;
  },

  // Send message
  sendMessage: async (room, content, file = null) => {
    const formData = new FormData();
    formData.append('content', content || '');

    if (file) {
      formData.append('file', file);
    }

    const response = await api.post(`/chat/${room}/send`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Update message receipt
  updateReceipt: async (messageId, status) => {
    const response = await api.post('/chat/receipt', { messageId, status });
    return response.data;
  }
};

// AI Consultation API endpoints
export const aiAPI = {
  // Send query to AI
  sendQuery: async (query) => {
    const response = await api.post('/gemini/chat', { query });
    return response.data;
  }
};

export default api;
