const express = require('express');
const router = express.Router();
const Match = require('../models/Match');
const Message = require('../models/Message');
const Listing = require('../models/Listing');
const { checkThreadAccess } = require('../utils/threadAccess');
const { getIo } = require('../socket');

// 6. GET /api/matches/mine/:userId
router.get('/mine/:userId', async (req, res) => {
  try {
    const matches = await Match.find({ participants: req.params.userId })
      .populate({ path: 'listingId', select: 'title type' })
      .lean();
    res.json(matches);
  } catch (err) {
    console.error('Error fetching my matches:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 7. GET /api/matches/:matchId/messages
router.get('/:matchId/messages', async (req, res) => {
  try {
    const { requestingUserId } = req.query;
    if (!requestingUserId) return res.status(400).json({ error: 'requestingUserId query param required' });

    try {
      const hasAccess = await checkThreadAccess('match', req.params.matchId, requestingUserId);
      if (!hasAccess) return res.status(403).json({ error: 'Unauthorized to view this match' });
    } catch (err) {
      return res.status(404).json({ error: err.message });
    }

    const messages = await Message.find({ threadId: req.params.matchId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    console.error('Error fetching match messages:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 8. POST /api/matches/:matchId/messages
router.post('/:matchId/messages', async (req, res) => {
  try {
    const { senderId, text, type, fileUrl, fileType, fileName, fileSize } = req.body;
    
    // Basic validation
    if (!senderId) return res.status(400).json({ error: 'senderId required' });
    if (type === 'file') {
      if (!fileUrl) return res.status(400).json({ error: 'fileUrl required for file messages' });
      if (fileSize > 20 * 1024 * 1024) return res.status(400).json({ error: 'File size exceeds 20MB limit' });
    } else {
      if (!text) return res.status(400).json({ error: 'text required for text messages' });
    }

    try {
      const hasAccess = await checkThreadAccess('match', req.params.matchId, senderId);
      if (!hasAccess) return res.status(403).json({ error: 'Unauthorized to post to this match' });
    } catch (err) {
      return res.status(404).json({ error: err.message });
    }

    const messagePayload = {
      threadType: 'match',
      threadModel: 'Match',
      threadId: req.params.matchId,
      senderId,
      type: type || 'text'
    };

    if (type === 'file') {
      messagePayload.fileUrl = fileUrl;
      messagePayload.fileType = fileType;
      messagePayload.fileName = fileName;
      messagePayload.fileSize = fileSize;
    } else {
      messagePayload.text = text;
    }

    const message = new Message(messagePayload);
    await message.save();

    // Emit via socket.io
    const io = getIo();
    io.to(`match_${req.params.matchId}`).emit('new_message', message);

    res.status(201).json(message);
  } catch (err) {
    console.error('Error posting match message:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
