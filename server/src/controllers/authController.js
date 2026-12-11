import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Image from '../models/Image.js';
import Transaction from '../models/Transaction.js';
import cloudinary from '../config/cloudinary.js';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  // Same-origin via Vercel /api rewrite allows sameSite: 'lax' with secure: true in production
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

export async function googleAuth(req, res, next) {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ success: false, data: null, message: 'Google credential is required' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture: avatar } = payload;

    let user = await User.findOne({ googleId });
    if (!user) {
      user = await User.create({
        googleId,
        email,
        name: name || email.split('@')[0],
        avatar: avatar || '',
        credits: 10,
      });

      await Transaction.create({
        user: user._id,
        type: 'bonus',
        credits: 10,
        plan: 'Free Signup',
        amount: 0,
        status: 'paid',
      });
    }

    const token = signToken(user._id);
    res.cookie('token', token, getCookieOptions());

    res.status(200).json({
      success: true,
      data: { user, token },
      message: 'Signed in successfully',
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  res.status(200).json({
    success: true,
    data: { user: req.user },
    message: 'Current user fetched',
  });
}

export async function logout(req, res) {
  res.clearCookie('token', getCookieOptions());
  res.status(200).json({
    success: true,
    data: null,
    message: 'Logged out successfully',
  });
}

export async function getStats(req, res, next) {
  try {
    const userId = req.user._id;
    const [imagesEdited, usageAgg] = await Promise.all([
      Image.countDocuments({ user: userId }),
      Transaction.aggregate([
        { $match: { user: userId, type: 'usage' } },
        { $group: { _id: null, total: { $sum: { $abs: '$credits' } } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        imagesEdited,
        creditsUsed: usageAgg[0]?.total || 0,
        memberSince: req.user.createdAt,
      },
      message: 'Stats fetched',
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteMe(req, res, next) {
  try {
    const userId = req.user._id;
    const prefix = `pixelai/${userId}/`;

    // 1. Clean up Cloudinary assets first; abort if cleanup fails
    await cloudinary.api.delete_resources_by_prefix(prefix);
    try {
      await cloudinary.api.delete_folder(`pixelai/${userId}`);
    } catch {
      // Folder may not exist if user never uploaded
    }

    // 2. Delete DB records
    await Promise.all([
      Image.deleteMany({ user: userId }),
      Transaction.deleteMany({ user: userId }),
      User.findByIdAndDelete(userId),
    ]);

    res.clearCookie('token', getCookieOptions());
    res.status(200).json({
      success: true,
      data: null,
      message: 'Account deleted permanently',
    });
  } catch (err) {
    next(err);
  }
}
