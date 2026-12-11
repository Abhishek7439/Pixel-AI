import { validationResult } from 'express-validator';
import cloudinary from '../config/cloudinary.js';
import Image from '../models/Image.js';
import { reserveCredits, refundCredits, logUsage } from '../middleware/credits.js';
import {
  buildResizeUrl,
  buildCompressUrl,
  buildFilterUrl,
  buildConvertUrl,
  verifyTransformedUrl,
} from '../services/cloudinaryTransforms.js';
import { removeBackgroundWithCloudinary } from '../services/backgroundRemoval.js';

function uploadBufferToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

export async function uploadImage(req, res, next) {
  try {
    const folder = `pixelai/${req.user._id}/originals`;
    const result = await uploadBufferToCloudinary(req.file.buffer, folder);

    const image = await Image.create({
      user: req.user._id,
      originalUrl: result.secure_url,
      originalPublicId: result.public_id,
      originalSize: req.file.size,
    });

    res.status(201).json({
      success: true,
      data: { image },
      message: 'Image uploaded successfully',
    });
  } catch (err) {
    next(err);
  }
}

export async function listImages(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = { user: req.user._id };
    if (req.query.tool && req.query.tool !== 'all') {
      filter.tool = req.query.tool;
    }

    const [images, total] = await Promise.all([
      Image.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Image.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        images,
        total,
        page,
        limit,
        hasMore: skip + images.length < total,
      },
      message: 'Images fetched successfully',
    });
  } catch (err) {
    next(err);
  }
}

export async function getImageById(req, res, next) {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) {
      return res.status(404).json({ success: false, data: null, message: 'Image not found' });
    }
    if (image.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, data: null, message: 'Forbidden' });
    }
    res.status(200).json({ success: true, data: { image }, message: 'Image fetched' });
  } catch (err) {
    next(err);
  }
}

async function processCloudinaryTool(req, res, next, { tool, cost = 1, buildUrl, params }) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      data: { errors: errors.array() },
      message: errors.array()[0].msg,
    });
  }

  let reserved = false;
  try {
    const sourceImage = await Image.findById(req.body.imageId);
    if (!sourceImage) {
      return res.status(404).json({ success: false, data: null, message: 'Image not found' });
    }
    if (sourceImage.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, data: null, message: 'Forbidden' });
    }

    const updatedUser = await reserveCredits(req.user._id, cost);
    reserved = true;

    const processedUrl = buildUrl(sourceImage.originalPublicId, params);
    const { processedSize } = await verifyTransformedUrl(processedUrl);

    const newImage = await Image.create({
      user: req.user._id,
      originalUrl: sourceImage.originalUrl,
      originalPublicId: sourceImage.originalPublicId,
      processedUrl,
      processedPublicId: sourceImage.originalPublicId,
      tool,
      params,
      originalSize: sourceImage.originalSize,
      processedSize,
    });

    await logUsage(req.user._id, cost, tool);

    res.status(200).json({
      success: true,
      data: { image: newImage, credits: updatedUser.credits },
      message: `${tool} applied successfully`,
    });
  } catch (err) {
    if (reserved) {
      await refundCredits(req.user._id, cost, `${tool} failed: ${err.message}`);
    }
    next(err);
  }
}

export function resizeImage(req, res, next) {
  const { width, height, crop = 'fit', lockRatio = true } = req.body;
  return processCloudinaryTool(req, res, next, {
    tool: 'resize',
    cost: 1,
    buildUrl: buildResizeUrl,
    params: { width, height, crop, lockRatio },
  });
}

export function compressImage(req, res, next) {
  const { quality = 70, autoFormat = false } = req.body;
  return processCloudinaryTool(req, res, next, {
    tool: 'compress',
    cost: 1,
    buildUrl: buildCompressUrl,
    params: { quality, autoFormat },
  });
}

export function filterImage(req, res, next) {
  const { filter, intensity = 50 } = req.body;
  return processCloudinaryTool(req, res, next, {
    tool: 'filter',
    cost: 1,
    buildUrl: buildFilterUrl,
    params: { filter, intensity },
  });
}

export function convertImage(req, res, next) {
  const { format } = req.body;
  return processCloudinaryTool(req, res, next, {
    tool: 'convert',
    cost: 1,
    buildUrl: buildConvertUrl,
    params: { format },
  });
}

export async function removeBgImage(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      data: { errors: errors.array() },
      message: errors.array()[0].msg,
    });
  }

  const cost = 2;
  let reserved = false;

  try {
    const sourceImage = await Image.findById(req.body.imageId);
    if (!sourceImage) {
      return res.status(404).json({ success: false, data: null, message: 'Image not found' });
    }
    if (sourceImage.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, data: null, message: 'Forbidden' });
    }

    const updatedUser = await reserveCredits(req.user._id, cost);
    reserved = true;

    const pngBuffer = await removeBackgroundWithCloudinary(sourceImage.originalPublicId);
    const folder = `pixelai/${req.user._id}/processed`;
    const uploaded = await uploadBufferToCloudinary(pngBuffer, folder);

    const newImage = await Image.create({
      user: req.user._id,
      originalUrl: sourceImage.originalUrl,
      originalPublicId: sourceImage.originalPublicId,
      processedUrl: uploaded.secure_url,
      processedPublicId: uploaded.public_id,
      tool: 'bg-remove',
      params: {},
      originalSize: sourceImage.originalSize,
      processedSize: pngBuffer.length,
    });

    await logUsage(req.user._id, cost, 'bg-remove');

    res.status(200).json({
      success: true,
      data: { image: newImage, credits: updatedUser.credits },
      message: 'Background removed successfully',
    });
  } catch (err) {
    if (reserved) {
      await refundCredits(req.user._id, cost, `bg-remove failed: ${err.message}`);
    }
    next(err);
  }
}

export async function deleteImage(req, res, next) {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) {
      return res.status(404).json({ success: false, data: null, message: 'Image not found' });
    }
    if (image.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, data: null, message: 'Forbidden' });
    }

    // Delete processed file if it has its own publicId
    if (image.processedPublicId && image.processedPublicId !== image.originalPublicId) {
      await cloudinary.uploader.destroy(image.processedPublicId);
    }

    // Delete original only if no other Image of this user references it
    const otherRefs = await Image.countDocuments({
      user: req.user._id,
      _id: { $ne: image._id },
      originalPublicId: image.originalPublicId,
    });

    if (otherRefs === 0 && image.originalPublicId) {
      await cloudinary.uploader.destroy(image.originalPublicId);
    }

    await image.deleteOne();

    res.status(200).json({
      success: true,
      data: null,
      message: 'Image deleted successfully',
    });
  } catch (err) {
    next(err);
  }
}
