const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const appleSignin = require('apple-signin-auth');
const { sendVerificationEmail } = require('../utils/emailService');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const verificationExpires = new Date(Date.now() + 10 * 60 * 1000);

    // Create user (map frontend 'name' to backend 'fullName')
    const user = await User.create({
      fullName: name,
      email,
      passwordHash,
      isVerified: false,
      verificationCode,
      verificationExpires
    });

    if (user) {
      await sendVerificationEmail(user.email, verificationCode);
      res.status(201).json({
        _id: user.id,
        name: user.fullName,
        email: user.email,
        message: 'Registration successful. Please check your email for the verification code.'
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email });

    // Compare plain password with hashed password
    if (user && (await bcrypt.compare(password, user.passwordHash))) {
      
      // CHECK IF VERIFIED
      if (!user.isVerified) {
        return res.status(403).json({ message: 'Please verify your email before logging in.' });
      }

      // Create JWT token
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
      });

      res.json({
        token,
        user: {
          _id: user.id,
          name: user.fullName,
          email: user.email,
        }
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

// @desc    Authenticate with Google
// @route   POST /api/auth/google
// @access  Public
const googleLogin = async (req, res) => {
  try {
    const { tokenId, accessToken } = req.body;
    let email, name, googleId;

    if (tokenId) {
      const ticket = await googleClient.verifyIdToken({
        idToken: tokenId,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      email = payload.email;
      name = payload.name;
      googleId = payload.sub;
    } else if (accessToken) {
      const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!response.ok) throw new Error('Invalid access token');
      const payload = await response.json();
      email = payload.email;
      name = payload.name;
      googleId = payload.sub;
    } else {
      return res.status(400).json({ message: "No token provided" });
    }

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        fullName: name,
        email,
        authProvider: 'google',
        googleId,
        isVerified: true
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      token,
      user: { _id: user._id, name: user.fullName, email: user.email }
    });
  } catch (error) {
    console.error("Google Login Error:", error);
    res.status(500).json({ message: "Google authentication failed", error: error.message });
  }
};

// @desc    Authenticate with Apple
// @route   POST /api/auth/apple
// @access  Public
const appleLogin = async (req, res) => {
  try {
    const { identityToken, user: appleUser } = req.body;

    const appleIdTokenClaims = await appleSignin.verifyIdToken(identityToken, {
      audience: process.env.APPLE_CLIENT_ID,
      ignoreExpiration: true,
    });

    const email = appleIdTokenClaims.email;
    const appleId = appleIdTokenClaims.sub;
    
    let name = "Apple User";
    if (appleUser && appleUser.name) {
      name = `${appleUser.name.firstName} ${appleUser.name.lastName}`;
    }

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        fullName: name,
        email,
        authProvider: 'apple',
        appleId,
        isVerified: true
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      token,
      user: { _id: user._id, name: user.fullName, email: user.email }
    });
  } catch (error) {
    console.error("Apple Login Error:", error);
    res.status(500).json({ message: "Apple authentication failed", error: error.message });
  }
};

// @desc    Verify Email
// @route   POST /api/auth/verify
// @access  Public
const verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });
    if (user.isVerified) return res.status(400).json({ message: "Email is already verified" });
    
    if (user.verificationCode !== code) {
      return res.status(400).json({ message: "Invalid verification code" });
    }
    
    if (user.verificationExpires < new Date()) {
      return res.status(400).json({ message: "Verification code has expired. Please request a new one." });
    }

    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationExpires = undefined;
    await user.save();

    // Automatically log them in by generating a token
    const token = generateToken(user._id);

    res.status(200).json({ 
      message: "Email verified successfully!",
      token,
      user: {
        _id: user.id,
        name: user.fullName,
        email: user.email,
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Resend Verification Code
// @route   POST /api/auth/resend-code
// @access  Public
const resendVerificationCode = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) return res.status(400).json({ message: "User not found" });
    if (user.isVerified) return res.status(400).json({ message: "Email already verified" });

    const newCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.verificationCode = newCode;
    user.verificationExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendVerificationEmail(user.email, newCode);
    res.status(200).json({ message: "A new verification code has been sent to your email." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  googleLogin,
  appleLogin,
  verifyEmail,
  resendVerificationCode
};

