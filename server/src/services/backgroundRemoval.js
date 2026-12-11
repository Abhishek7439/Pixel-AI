import axios from 'axios';
import cloudinary from '../config/cloudinary.js';

const TIMEOUT_MS = 30000;

export async function removeBackgroundWithCloudinary(publicId) {
  const transformedUrl = cloudinary.url(publicId, {
    secure: true,
    effect: 'background_removal',
    format: 'png',
  });

  try {
    const response = await axios.get(transformedUrl, {
      responseType: 'arraybuffer',
      timeout: TIMEOUT_MS,
    });
    return Buffer.from(response.data);
  } catch (err) {
    if (err.code === 'ECONNABORTED') {
      const timeoutErr = new Error('Background removal timed out after 30 seconds.');
      timeoutErr.statusCode = 504;
      throw timeoutErr;
    }
    const status = err.response?.status;
    const apiErr = new Error(
      status === 420 || status === 429
        ? 'Background removal quota exceeded. Please try again later.'
        : 'Background removal failed. Please try again.'
    );
    apiErr.statusCode = status >= 500 ? 502 : 400;
    throw apiErr;
  }
}
