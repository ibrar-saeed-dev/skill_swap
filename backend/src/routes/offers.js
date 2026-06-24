const express = require('express');
const router = express.Router();
const Offer = require('../models/Offer');
const Listing = require('../models/Listing');
const Match = require('../models/Match');

// 1. POST /api/offers
router.post('/', async (req, res) => {
  try {
    const { listingId, fromUserId, skillOffered, message, proposedRate } = req.body;
    
    if (!listingId || !fromUserId) {
      return res.status(400).json({ error: 'listingId and fromUserId are required' });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listing.status !== 'open') {
      return res.status(400).json({ error: 'Cannot offer on a closed or matched listing' });
    }

    if (fromUserId === listing.ownerId) {
      return res.status(400).json({ error: 'You cannot offer on your own listing' });
    }

    const existingPending = await Offer.findOne({ listingId, fromUserId, status: 'pending' });
    if (existingPending) {
      return res.status(400).json({ error: 'You already have a pending offer on this listing' });
    }

    const offer = new Offer({
      listingId,
      fromUserId,
      listingType: listing.type,
      skillOffered,
      message,
      proposedRate
    });

    await offer.save();
    res.status(201).json(offer);
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    console.error('Error creating offer:', err);
    res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
});

// 2. GET /api/offers/listing/:listingId
router.get('/listing/:listingId', async (req, res) => {
  try {
    const offers = await Offer.find({ listingId: req.params.listingId }).sort({ createdAt: -1 });
    res.json(offers);
  } catch (err) {
    console.error('Error fetching offers for listing:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 3. GET /api/offers/user/:userId
router.get('/user/:userId', async (req, res) => {
  try {
    const offers = await Offer.find({ fromUserId: req.params.userId })
      .sort({ createdAt: -1 })
      .populate({ path: 'listingId', select: 'title type status' });
    res.json(offers);
  } catch (err) {
    console.error('Error fetching user offers:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 4. PATCH /api/offers/:id/accept
router.patch('/:id/accept', async (req, res) => {
  try {
    const { respondingUserId } = req.body;
    if (!respondingUserId) {
      return res.status(400).json({ error: 'respondingUserId is required' });
    }

    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    const listing = await Listing.findById(offer.listingId);
    if (!listing) {
      return res.status(404).json({ error: 'Related listing not found' });
    }

    if (respondingUserId !== listing.ownerId) {
      return res.status(403).json({ error: 'Unauthorized: You are not the owner of this listing' });
    }

    if (offer.status !== 'pending') {
      return res.status(400).json({ error: 'Offer is not pending' });
    }

    if (listing.status !== 'open') {
      return res.status(400).json({ error: 'Listing is no longer open' });
    }

    // a. Set offer status
    offer.status = 'accepted';
    await offer.save();

    // b. Create Match
    const match = new Match({
      listingId: listing._id,
      listingType: listing.type,
      offerId: offer._id,
      participants: [listing.ownerId, offer.fromUserId]
    });
    await match.save();

    // c & d. Handle listing status & other offers
    if (listing.type === 'barter') {
      await Offer.updateMany(
        { listingId: listing._id, _id: { $ne: offer._id }, status: 'pending' },
        { $set: { status: 'rejected' } }
      );
      listing.status = 'closed';
      await listing.save();
    } else if (listing.type === 'paid') {
      // leave open
    } else if (listing.type === 'job') {
      listing.positionsFilled = (listing.positionsFilled || 0) + 1;
      if (listing.positionsFilled >= listing.positionsAvailable) {
        listing.status = 'closed';
        await Offer.updateMany(
          { listingId: listing._id, _id: { $ne: offer._id }, status: 'pending' },
          { $set: { status: 'rejected' } }
        );
      }
      await listing.save();
    }

    res.json({ match, offer });
  } catch (err) {
    console.error('Error accepting offer:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 5. PATCH /api/offers/:id/reject
router.patch('/:id/reject', async (req, res) => {
  try {
    const { respondingUserId } = req.body;
    if (!respondingUserId) {
      return res.status(400).json({ error: 'respondingUserId is required' });
    }

    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    const listing = await Listing.findById(offer.listingId);
    if (!listing) {
      return res.status(404).json({ error: 'Related listing not found' });
    }

    if (respondingUserId !== listing.ownerId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (offer.status !== 'pending') {
      return res.status(400).json({ error: 'Offer is not pending' });
    }

    offer.status = 'rejected';
    await offer.save();

    res.json(offer);
  } catch (err) {
    console.error('Error rejecting offer:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
