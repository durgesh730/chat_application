const axios = require('axios');
const asyncHandler = require('../middleware/asyncHandler');
const { MessageServices } = require('../service');
const { uploadImage } = require('../helpers/cloudinaryUploader');
const ErrorResponse = require('../utils/ErrorResponse');

// In-memory cache for mssgs-stickers responses (5 min TTL)
const stickerCache = new Map();
const STICKER_CACHE_TTL_MS = 5 * 60 * 1000;

/**
 * Get all messages between logged-in user and specified receiver.
 */
const allMessage = asyncHandler(async (req, res) => {
  const userId = req.user_detail._id;
  const receiverId = req.query.receiverId;
  const { limit, before } = req.query;

  if (!receiverId) {
    throw new ErrorResponse('Receiver ID is required in query params', 400);
  }

  const messages = await MessageServices.getMessages(userId, receiverId, { limit, before });
  return res.status(200).json({ success: true, count: messages.length, data: messages });
});

/**
 * Send a message via REST.
 */
const sendMessage = asyncHandler(async (req, res) => {
  const senderId = req.user_detail._id;
  const { receiverId, message, messageType, fileUrl, fileName, replyTo } = req.body;

  const newMessage = await MessageServices.sendMessage({
    senderId,
    receiverId,
    message,
    messageType,
    fileUrl,
    fileName,
    replyTo,
  });

  return res.status(201).json({ success: true, data: newMessage });
});

/**
 * Upload an image/file to Cloudinary.
 */
const uploadMedia = asyncHandler(async (req, res) => {
  const { fileData } = req.body;

  if (!fileData) {
    throw new ErrorResponse('fileData (base64 string or url) is required', 400);
  }

  const result = await uploadImage(fileData, {
    folder: 'chat_attachments',
  });

  return res.status(200).json({
    success: true,
    data: {
      url: result.secure_url,
      publicId: result.public_id,
      format: result.format,
      bytes: result.bytes,
    },
  });
});

/**
 * Clear chat history between current user and receiver.
 */
const clearChat = asyncHandler(async (req, res) => {
  const userId = req.user_detail._id;
  const { receiverId } = req.body;

  if (!receiverId) {
    throw new ErrorResponse('Receiver ID is required', 400);
  }

  const result = await MessageServices.clearChat(userId, receiverId);
  return res.status(200).json(result);
});

/**
 * Delete a message (for everyone or for me).
 */
const deleteMessage = asyncHandler(async (req, res) => {
  const userId = req.user_detail._id;
  const { id } = req.params;
  const { deleteForEveryone } = req.body;

  const result = await MessageServices.deleteMessage(id, userId, deleteForEveryone);
  return res.status(200).json(result);
});

/**
 * React to a message.
 */
const reactMessage = asyncHandler(async (req, res) => {
  const userId = req.user_detail._id;
  const { id } = req.params;
  const { emoji } = req.body;

  if (!emoji) {
    throw new ErrorResponse('Emoji is required', 400);
  }

  const updatedMessage = await MessageServices.reactMessage(id, userId, emoji);
  return res.status(200).json({ success: true, data: updatedMessage });
});

/**
 * Get recent conversations summary for the current user.
 */
const getConversations = asyncHandler(async (req, res) => {
  const userId = req.user_detail._id;
  const conversations = await MessageServices.getRecentConversations(userId);
  return res.status(200).json({ success: true, data: conversations });
});

/**
 * Search/fetch animated stickers from mssgs-stickers.com API.
 */
const getStickers = asyncHandler(async (req, res) => {
  const apiKey = process.env.MSSGS_STICKERS_API_KEY;
  if (!apiKey) {
    throw new ErrorResponse('Stickers API key is not configured on the server', 503);
  }

  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const limit = Math.min(40, Math.max(1, parseInt(req.query.limit, 10) || 24));
  const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);

  const cacheKey = `${q.toLowerCase()}|${limit}|${offset}`;
  const cached = stickerCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < STICKER_CACHE_TTL_MS) {
    return res.status(200).json(cached.payload);
  }

  const params = { limit, offset };
  if (q) params.q = q;

  try {
    const response = await axios.get('https://mssgs-stickers.com/api/v1/stickers', {
      params,
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      timeout: 10000,
    });

    const rawStickers = Array.isArray(response.data?.stickers) ? response.data.stickers : [];
    const stickers = rawStickers.map((item) => ({
      id: item.id,
      name: item.name,
      pack: item.pack,
      tags: item.tags || [],
      animated: Boolean(item.animated),
      animationUrl: item.animation?.url || item.poster?.url || item.thumbnail?.url || null,
      posterUrl: item.poster?.url || item.thumbnail?.url || null,
      thumbnailUrl: item.thumbnail?.url || item.poster?.url || item.animation?.url || null,
    }));

    const payload = {
      success: true,
      total: response.data?.total ?? stickers.length,
      limit: response.data?.limit ?? limit,
      offset: response.data?.offset ?? offset,
      hasMore: Boolean(response.data?.next),
      credit: response.data?.credit || 'Stickers by mssgs-stickers.com',
      data: stickers,
    };

    if (stickerCache.size > 150) {
      stickerCache.clear();
    }
    stickerCache.set(cacheKey, { ts: Date.now(), payload });

    return res.status(200).json(payload);
  } catch (err) {
    console.error('[Stickers API Error]:', err.response?.data || err.message);
    throw new ErrorResponse(
      err.response?.data?.message || 'Failed to fetch stickers from provider',
      err.response?.status || 502
    );
  }
});

module.exports = {
  allMessage,
  sendMessage,
  uploadMedia,
  clearChat,
  deleteMessage,
  reactMessage,
  getConversations,
  getStickers,
};
