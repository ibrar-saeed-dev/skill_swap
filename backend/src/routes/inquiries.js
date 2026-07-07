const express = require('express');
const router = express.Router();
const InquiryThread = require('../models/InquiryThread');
const Listing = require('../models/Listing');
const Message = require('../models/Message');
const { checkThreadAccess } = require('../utils/threadAccess');
const { getIo } = require('../socket');

// 1. POST /api/inquiries
router.post('/', async (req, res) => {
  try {
    const { listingId, askerId, initialMessage } = req.body;
    if (!listingId || !askerId || !initialMessage) {
      return res.status(400).json({ error: 'listingId, askerId, and initialMessage are required' });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ error: 'Listing not found' });

    if (askerId === listing.ownerId) {
      return res.status(400).json({ error: 'Cannot inquire on your own listing' });
    }

    let thread = await InquiryThread.findOne({ listingId, askerId });
    if (!thread) {
      thread = new InquiryThread({
        listingId,
        listingOwnerId: listing.ownerId,
        askerId
      });
      await thread.save();
    }

    const message = new Message({
      threadType: 'inquiry',
      threadModel: 'InquiryThread',
      threadId: thread._id,
      senderId: askerId,
      text: initialMessage
    });
    await message.save();

    res.status(201).json({ thread, message });
  } catch (err) {
    console.error('Error creating inquiry:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 2. GET /api/inquiries/listing/:listingId/owner/:ownerId
router.get('/listing/:listingId/owner/:ownerId', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.listingId);
    if (!listing) return res.status(404).json({ error: 'Listing not found' });

    if (listing.ownerId !== req.params.ownerId) {
      return res.status(403).json({ error: 'Unauthorized: You are not the owner of this listing' });
    }

    const threads = await InquiryThread.find({ listingId: req.params.listingId }).lean();
    
    // Attach most recent message
    for (let thread of threads) {
      const lastMessage = await Message.findOne({ threadId: thread._id }).sort({ createdAt: -1 });
      thread.lastMessage = lastMessage;
    }

    res.json(threads);
  } catch (err) {
    console.error('Error fetching inquiries for listing:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 2b. GET /api/inquiries/listing/:listingId/asker/:askerId
router.get('/listing/:listingId/asker/:askerId', async (req, res) => {
  try {
    const thread = await InquiryThread.findOne({ 
      listingId: req.params.listingId, 
      askerId: req.params.askerId 
    }).lean();
    
    if (!thread) {
      return res.status(404).json({ error: 'Inquiry not found' });
    }
    res.json(thread);
  } catch (err) {
    console.error('Error fetching specific inquiry:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 3. GET /api/inquiries/mine/:userId
router.get('/mine/:userId', async (req, res) => {
  try {
    const threads = await InquiryThread.find({ askerId: req.params.userId }).lean();
    for (let thread of threads) {
      const lastMessage = await Message.findOne({ threadId: thread._id }).sort({ createdAt: -1 });
      thread.lastMessage = lastMessage;
    }
    res.json(threads);
  } catch (err) {
    console.error('Error fetching my inquiries:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 4. GET /api/inquiries/:threadId/messages
router.get('/:threadId/messages', async (req, res) => {
  try {
    const { requestingUserId } = req.query;
    if (!requestingUserId) return res.status(400).json({ error: 'requestingUserId query param required' });

    try {
      const hasAccess = await checkThreadAccess('inquiry', req.params.threadId, requestingUserId);
      if (!hasAccess) return res.status(403).json({ error: 'Unauthorized to view this thread' });
    } catch (err) {
      return res.status(404).json({ error: err.message });
    }

    const messages = await Message.find({ threadId: req.params.threadId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    console.error('Error fetching inquiry messages:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 5. POST /api/inquiries/:threadId/messages
router.post('/:threadId/messages', async (req, res) => {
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
      const hasAccess = await checkThreadAccess('inquiry', req.params.threadId, senderId);
      if (!hasAccess) return res.status(403).json({ error: 'Unauthorized to post to this thread' });
    } catch (err) {
      return res.status(404).json({ error: err.message });
    }

    const messagePayload = {
      threadType: 'inquiry',
      threadModel: 'InquiryThread',
      threadId: req.params.threadId,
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
    io.to(`inquiry_${req.params.threadId}`).emit('new_message', message);

    res.status(201).json(message);
  } catch (err) {
    console.error('Error posting inquiry message:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
