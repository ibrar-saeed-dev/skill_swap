require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const axios = require('axios');
const mongoose = require('mongoose');
const Match = require('../src/models/Match');

const API_BASE = 'http://localhost:5000/api';

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB for Step 16");
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err.message);
  }

  let listing1Id, listing2Id;
  let userC = 'testUserC_' + Date.now();
  let userD = 'testUserD_' + Date.now();
  let userE = 'testUserE_' + Date.now();
  let userF = 'testUserF_' + Date.now();
  let userA = 'testUserA_' + Date.now();
  let userB = 'testUserB_' + Date.now();

  console.log(`\nSTEP 1: Create a barter listing (owner: ${userA}, wants Figma, offers NodeJS).`);
  try {
    const res = await axios.post(`${API_BASE}/listings`, {
      ownerId: userA,
      type: "barter",
      title: "Need Design, Offer Backend",
      description: "I can build your node API if you design my app.",
      skillOffered: {
        skillName: "NodeJS",
        yearsOfExperience: 5,
        proficiencyLevel: "expert"
      },
      skillWanted: {
        skillName: "Figma"
      }
    });
    listing1Id = res.data._id;
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 2: Create a paid listing (owner: ${userB}, teaches Figma, price 100).`);
  try {
    const res = await axios.post(`${API_BASE}/listings`, {
      ownerId: userB,
      type: "paid",
      title: "Learn Figma Fast",
      description: "I will teach you Figma in 2 weeks for $100.",
      skillOffered: {
        skillName: "Figma",
        yearsOfExperience: 3,
        proficiencyLevel: "advanced"
      },
      price: 100,
      duration: "2 weeks"
    });
    listing2Id = res.data._id;
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  let offer1Id, offer2Id, offer3Id, offer4Id;

  console.log(`\nSTEP 3: Submit a barter offer on the Step 1 listing from ${userC}.`);
  try {
    const res = await axios.post(`${API_BASE}/offers`, {
      listingId: listing1Id,
      fromUserId: userC,
      skillOffered: {
        skillName: "Figma",
        yearsOfExperience: 2,
        proficiencyLevel: "intermediate"
      }
    });
    offer1Id = res.data._id;
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 4: Submit a SECOND barter offer on the Step 1 listing from ${userD}.`);
  try {
    const res = await axios.post(`${API_BASE}/offers`, {
      listingId: listing1Id,
      fromUserId: userD,
      skillOffered: {
        skillName: "UI/UX Design",
        yearsOfExperience: 6,
        proficiencyLevel: "expert"
      }
    });
    offer2Id = res.data._id;
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 5: Submit a DUPLICATE pending offer from ${userC} on the same Step 1 listing.`);
  try {
    const res = await axios.post(`${API_BASE}/offers`, {
      listingId: listing1Id,
      fromUserId: userC,
      skillOffered: {
        skillName: "Photoshop",
        yearsOfExperience: 4,
        proficiencyLevel: "expert"
      }
    });
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 6: Submit an offer from ${userA} (the LISTING OWNER) on their own Step 1 listing.`);
  try {
    const res = await axios.post(`${API_BASE}/offers`, {
      listingId: listing1Id,
      fromUserId: userA,
      skillOffered: {
        skillName: "HTML",
        yearsOfExperience: 1,
        proficiencyLevel: "beginner"
      }
    });
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 7: GET the Step 1 listing's offers list and print it.`);
  try {
    const res = await axios.get(`${API_BASE}/offers/listing/${listing1Id}`);
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 8: Accept ${userC}'s offer on the Step 1 listing, as ${userA}.`);
  try {
    const res = await axios.patch(`${API_BASE}/offers/${offer1Id}/accept`, {
      respondingUserId: userA
    });
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 9: Immediately after Step 8, GET the Step 1 listing by ID and print its status field explicitly.`);
  try {
    const res = await axios.get(`${API_BASE}/listings/${listing1Id}`);
    console.log({ status: res.data.status });
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 10: GET the Step 1 listing's offers list again and print it.`);
  try {
    const res = await axios.get(`${API_BASE}/offers/listing/${listing1Id}`);
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 11: Submit a paid enrollment request on the Step 2 listing from ${userE}.`);
  try {
    const res = await axios.post(`${API_BASE}/offers`, {
      listingId: listing2Id,
      fromUserId: userE,
      message: "I really want to learn Figma!"
    });
    offer3Id = res.data._id;
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 12: Accept ${userE}'s request on the Step 2 listing, as ${userB}.`);
  try {
    const res = await axios.patch(`${API_BASE}/offers/${offer3Id}/accept`, {
      respondingUserId: userB
    });
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 13: Immediately after, GET the Step 2 listing by ID and print its status field explicitly.`);
  try {
    const res = await axios.get(`${API_BASE}/listings/${listing2Id}`);
    console.log({ status: res.data.status });
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 14: Submit a SECOND paid enrollment request on the Step 2 listing from ${userF}.`);
  try {
    const res = await axios.post(`${API_BASE}/offers`, {
      listingId: listing2Id,
      fromUserId: userF,
      message: "Count me in too!"
    });
    offer4Id = res.data._id;
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 15: Accept ${userF}'s request, as ${userB}.`);
  try {
    const res = await axios.patch(`${API_BASE}/offers/${offer4Id}/accept`, {
      respondingUserId: userB
    });
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 16: Final summary listing the IDs of all Match documents created for Listing 2.`);
  try {
    const matches = await Match.find({ listingId: listing2Id });
    console.log(`Found ${matches.length} Matches for Listing 2.`);
    matches.forEach((m, idx) => {
      console.log(`Match ${idx+1}: _id=${m._id}, participants=${m.participants.join(', ')}`);
    });
  } catch (err) {
    console.log(err.message);
  }

  await mongoose.disconnect();
};

run();
