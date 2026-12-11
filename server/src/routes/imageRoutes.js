import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { body } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { handleUpload } from '../middleware/upload.js';
import {
  uploadImage,
  listImages,
  getImageById,
  resizeImage,
  compressImage,
  filterImage,
  convertImage,
  removeBgImage,
  deleteImage,
} from '../controllers/imageController.js';

const router = Router();

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyGenerator: (req) => req.user?._id?.toString() || req.ip,
  message: { success: false, data: null, message: 'Upload rate limit exceeded. Please try again later.' },
});

const removeBgLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyGenerator: (req) => req.user?._id?.toString() || req.ip,
  message: { success: false, data: null, message: 'AI background removal rate limit exceeded. Please try again later.' },
});

router.post('/upload', protect, uploadLimiter, handleUpload, uploadImage);
router.get('/', protect, listImages);
router.get('/:id', protect, getImageById);
router.delete('/:id', protect, deleteImage);

router.post(
  '/resize',
  protect,
  [
    body('imageId').isMongoId().withMessage('Valid imageId is required'),
    body('width').optional().isInt({ min: 1, max: 8000 }).withMessage('Width must be between 1 and 8000'),
    body('height').optional().isInt({ min: 1, max: 8000 }).withMessage('Height must be between 1 and 8000'),
    body('crop').optional().isIn(['fit', 'fill', 'scale']).withMessage('Crop must be fit, fill, or scale'),
  ],
  resizeImage
);

router.post(
  '/compress',
  protect,
  [
    body('imageId').isMongoId().withMessage('Valid imageId is required'),
    body('quality').isInt({ min: 10, max: 100 }).withMessage('Quality must be between 10 and 100'),
    body('autoFormat').optional().isBoolean().withMessage('autoFormat must be boolean'),
  ],
  compressImage
);

router.post(
  '/filter',
  protect,
  [
    body('imageId').isMongoId().withMessage('Valid imageId is required'),
    body('filter')
      .isIn(['grayscale', 'sepia', 'blur', 'sharpen', 'brightness', 'contrast', 'saturation', 'vignette'])
      .withMessage('Invalid filter'),
    body('intensity').optional().isInt({ min: -100, max: 2000 }).withMessage('Intensity must be between -100 and 2000'),
  ],
  filterImage
);

router.post(
  '/convert',
  protect,
  [
    body('imageId').isMongoId().withMessage('Valid imageId is required'),
    body('format').isIn(['jpg', 'png', 'webp', 'avif', 'gif']).withMessage('Invalid target format'),
  ],
  convertImage
);

router.post(
  '/remove-bg',
  protect,
  removeBgLimiter,
  [body('imageId').isMongoId().withMessage('Valid imageId is required')],
  removeBgImage
);

export default router;
