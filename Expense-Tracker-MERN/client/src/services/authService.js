import API from './api';

// Register User
const register = async (userData) => {
    const response = await API.post('/auth/register', userData);
    return response.data;
};

// Login User
const login = async (userData) => {
    const response = await API.post('/auth/login', userData);
    // If backend returns a token, save it to localStorage
    if (response.data.token) {
        localStorage.setItem('token', response.data.token);
    }
    return response.data;
};

// Google Login
const googleLogin = async (tokenData) => {
    const response = await API.post('/auth/google', tokenData);
    if (response.data.token) {
        localStorage.setItem('token', response.data.token);
    }
    return response.data;
};

// Apple Login
const appleLogin = async (identityToken, user) => {
    const response = await API.post('/auth/apple', { identityToken, user });
    if (response.data.token) {
        localStorage.setItem('token', response.data.token);
    }
    return response.data;
};

// Logout User
const logout = () => {
    localStorage.removeItem('token');
};

// Verify Email
const verifyEmail = async (data) => {
    const response = await API.post('/auth/verify', data);
    if (response.data.token) {
        localStorage.setItem('token', response.data.token);
    }
    return response.data;
};

// Resend Verification Code
const resendVerificationCode = async (data) => {
    const response = await API.post('/auth/resend-code', data);
    return response.data;
};

const authService = {
    register,
    login,
    googleLogin,
    appleLogin,
    logout,
    verifyEmail,
    resendVerificationCode
};

export default authService;
