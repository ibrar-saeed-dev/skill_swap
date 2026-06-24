const express = require('express');
const router = express.Router();
const Listing = require('../models/Listing');

// 1. POST /api/listings
router.post('/', async (req, res) => {
  try {
    const listing = new Listing(req.body);
    await listing.validate();
    await listing.save();
    res.status(201).json(listing);
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    console.error('Error creating listing:', err);
    res.status(500).json({ error: 'Internal Server Error', details: err.message, stack: err.stack });
  }
});

// 2. GET /api/listings
router.get('/', async (req, res) => {
  try {
    const { type, skillName, page = 1, limit = 20 } = req.query;
    
    const query = { status: 'open' };
    
    if (type) {
      query.type = type;
    }
    
    if (skillName) {
      query['skillOffered.skillName'] = { $regex: skillName, $options: 'i' };
    }
    
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;
    
    const listings = await Listing.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);
      
    res.json(listings);
  } catch (err) {
    console.error('Error fetching listings:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 3. GET /api/listings/mine/:ownerId
router.get('/mine/:ownerId', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;
    
    // Ignore status, filter only by ownerId
    const listings = await Listing.find({ ownerId: req.params.ownerId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);
      
    res.json(listings);
  } catch (err) {
    console.error('Error fetching my listings:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 4. GET /api/listings/:id
router.get('/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    res.json(listing);
  } catch (err) {
    console.error('Error fetching single listing:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 4. GET /api/listings/:id/suggested-matches
router.get('/:id/suggested-matches', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    
    if (listing.type !== 'barter') {
      return res.status(400).json({ error: 'suggested matches only apply to barter listings' });
    }
    
    const myOfferedSkill = listing.skillOffered.skillName;
    const myWantedSkill = listing.skillWanted.skillName;
    
    const matches = await Listing.find({
      _id: { $ne: listing._id },
      status: 'open',
      type: 'barter',
      'skillOffered.skillName': { $regex: new RegExp(myWantedSkill, 'i') },
      'skillWanted.skillName': { $regex: new RegExp(myOfferedSkill, 'i') }
    }).limit(10);
    
    res.json(matches);
  } catch (err) {
    console.error('Error finding suggested matches:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 5. PATCH /api/listings/:id/close
router.patch('/:id/close', async (req, res) => {
  try {
    const { ownerId } = req.body;
    if (!ownerId) {
      return res.status(400).json({ error: 'ownerId is required in the body' });
    }
    
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    
    if (listing.ownerId !== ownerId) {
      return res.status(403).json({ error: 'Unauthorized: You are not the owner of this listing' });
    }
    
    listing.status = 'closed';
    await listing.save();
    
    res.json(listing);
  } catch (err) {
    console.error('Error closing listing:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
