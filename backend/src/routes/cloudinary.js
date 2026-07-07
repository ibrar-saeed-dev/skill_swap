const express = require('express');
const router = express.Router();
const crypto = require('crypto');

// GET /api/cloudinary/signature
router.get('/signature', (req, res) => {
  try {
    // TODO: Add JWT authentication before production — currently anyone can 
    // request a signature and upload files to our Cloudinary account.

    const timestamp = Math.round((new Date).getTime() / 1000);
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

    if (!apiSecret || !apiKey || !cloudName) {
      return res.status(500).json({ error: 'Cloudinary credentials missing in .env' });
    }

    // Cloudinary signature requires alphabetically sorted parameters (excluding api_key, resource_type, file, cloud_name, api_secret)
    // We only need timestamp for a basic authenticated upload
    const signatureString = `timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash('sha1').update(signatureString).digest('hex');

    res.json({
      timestamp,
      signature,
      apiKey,
      cloudName
    });
  } catch (err) {
    console.error('Error generating Cloudinary signature:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
