const fs = require('fs').promises;
const path = require('path');
const FormData = require('form-data');
const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';

/**
 * Detect garbage in an image using the garbage_detector.keras model.
 * @param {string} imagePath - Absolute path to the uploaded image file
 * @returns {{ isGarbage: boolean, confidence: number, severity: number, detectedClass: string }}
 */
const detectGarbage = async (imagePath) => {
  try {
    const imageBuffer = await fs.readFile(imagePath);

    const formData = new FormData();
    formData.append('image', imageBuffer, {
      filename: path.basename(imagePath),
      contentType: 'image/jpeg'
    });

    const response = await axios.post(`${ML_SERVICE_URL}/predict`, formData, {
      headers: formData.getHeaders(),
      timeout: 15000
    });

    const { isGarbage, confidence, severity, detectedClass, modelVersion } = response.data;

    return {
      isGarbage,
      confidence,
      severity,
      detectedClass,
      modelVersion,
      processingTime: 'ml-service'
    };

  } catch (error) {
    console.error('ML service error:', error.message);

    // If ML service is down, reject the image rather than silently accept it
    return {
      isGarbage: false,
      confidence: 0,
      severity: 0,
      detectedClass: 'unknown',
      modelVersion: 'unavailable',
      processingTime: '0s',
      warning: 'ML service unavailable — image rejected for safety'
    };
  }
};

module.exports = { detectGarbage };
