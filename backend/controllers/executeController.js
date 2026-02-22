/**
 * Execute controller - run HTTP request (curl-style) via backend and optionally save history.
 */
const axios = require('axios');
const RequestHistory = require('../models/RequestHistory');

const MAX_BODY_LENGTH = 500 * 1024; // 500KB response cap for preview
const ALLOWED_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

/**
 * POST /api/execute
 * Body: { url, method, headers?, body?, saveHistory?: boolean }
 * Executes request with axios, returns response + status + time; optionally saves to history.
 */
exports.execute = async (req, res, next) => {
  try {
    const { url, method, headers = {}, body, saveHistory = true } = req.body;

    if (!url || typeof url !== 'string') {
      return res.status(400).json({ message: 'URL is required' });
    }
    const normalizedMethod = (method || 'GET').toUpperCase();
    if (!ALLOWED_METHODS.includes(normalizedMethod)) {
      return res.status(400).json({ message: 'Invalid method' });
    }

    // Normalize headers to plain object (prevent injection via prototype)
    const safeHeaders = {};
    if (headers && typeof headers === 'object' && !Array.isArray(headers)) {
      for (const [k, v] of Object.entries(headers)) {
        if (typeof k === 'string' && (v === null || v === undefined || typeof v === 'string' || typeof v === 'number')) {
          safeHeaders[k] = String(v);
        }
      }
    }

    const start = Date.now();
    let statusCode, responseData, responsePreview;

    try {
      const axiosConfig = {
        method: normalizedMethod,
        url: url.trim(),
        headers: safeHeaders,
        maxContentLength: MAX_BODY_LENGTH,
        maxBodyLength: MAX_BODY_LENGTH,
        timeout: 30000,
        validateStatus: () => true, // we always want response
      };
      if (body !== undefined && body !== null && ['POST', 'PUT', 'PATCH'].includes(normalizedMethod)) {
        axiosConfig.data = typeof body === 'string' ? (body.trim().startsWith('{') ? JSON.parse(body) : body) : body;
      }
      const response = await axios(axiosConfig);
      statusCode = response.status;
      const contentType = (response.headers['content-type'] || '').toLowerCase();
      if (typeof response.data === 'object') {
        responseData = response.data;
        responsePreview = JSON.stringify(response.data).slice(0, 2000);
      } else {
        responseData = response.data;
        responsePreview = String(response.data).slice(0, 2000);
      }
    } catch (axiosErr) {
      statusCode = axiosErr.response?.status || 0;
      responseData = { error: axiosErr.message, code: axiosErr.code };
      responsePreview = axiosErr.message;
    }

    const responseTimeMs = Date.now() - start;

    if (saveHistory && req.user) {
      await RequestHistory.create({
        user: req.user._id,
        url: url.trim(),
        method: normalizedMethod,
        headers: safeHeaders,
        body: body ?? null,
        statusCode,
        responseTimeMs,
        responsePreview: responsePreview ? responsePreview.slice(0, 1000) : undefined,
      });
    }

    res.json({
      statusCode,
      responseTimeMs,
      data: responseData,
      preview: responsePreview,
    });
  } catch (err) {
    next(err);
  }
};
