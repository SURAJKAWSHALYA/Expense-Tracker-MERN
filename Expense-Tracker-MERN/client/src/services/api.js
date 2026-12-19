import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});
// Request Interceptor: Attach JWT token
API.interceptors.request.use((req) => {
    const token = localStorage.getItem('token');
    if (token) {
        req.headers.Authorization = `Bearer ${token}`;
    }
    return req;
}, (error) => {
    return Promise.reject(error);
});

// Response Interceptor: Handle 401 Unauthorized
API.interceptors.response.use((response) => {
    return response;
}, (error) => {
    if (error.response && error.response.status === 401) {
        const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password', '/verify'];
        const isAuthRoute = authRoutes.includes(window.location.pathname);
        const hadToken = Boolean(localStorage.getItem('token'));
        if (hadToken) {
            localStorage.removeItem('token');
        }
        if (hadToken && !isAuthRoute) {
            window.location.href = '/login?expired=1';
        }
    }
    return Promise.reject(error);
});

export default API;
