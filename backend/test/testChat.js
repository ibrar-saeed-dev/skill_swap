require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

const run = async () => {
  let chatOwnerA = 'chatOwnerA_' + Date.now();
  let chatAskerB = 'chatAskerB_' + Date.now();
  let chatAskerC = 'chatAskerC_' + Date.now();
  let randomUser = 'randomUser_' + Date.now();
  
  let listing1Id;
  let thread1Id, thread2Id;

  console.log(`\nSTEP 1: Create a fresh barter listing (owner: ${chatOwnerA}).`);
  try {
    const res = await axios.post(`${API_BASE}/listings`, {
      ownerId: chatOwnerA,
      type: "barter",
      title: "Need Logo",
      description: "Will build API for logo",
      skillOffered: { skillName: "Backend", yearsOfExperience: 5, proficiencyLevel: "expert" },
      skillWanted: { skillName: "Design" }
    });
    listing1Id = res.data._id;
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 2: Have ${chatAskerB} start an inquiry on that listing with an initial message.`);
  try {
    const res = await axios.post(`${API_BASE}/inquiries`, {
      listingId: listing1Id,
      askerId: chatAskerB,
      initialMessage: "Hey, do you need a modern logo?"
    });
    thread1Id = res.data.thread._id;
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 3: Have ${chatAskerC} start a SEPARATE inquiry on the SAME listing.`);
  try {
    const res = await axios.post(`${API_BASE}/inquiries`, {
      listingId: listing1Id,
      askerId: chatAskerC,
      initialMessage: "I can make a quick sketch for you."
    });
    thread2Id = res.data.thread._id;
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 4: Have ${chatAskerB} send a second message in their thread.`);
  try {
    const res = await axios.post(`${API_BASE}/inquiries/${thread1Id}/messages`, {
      senderId: chatAskerB,
      text: "I also do vector graphics."
    });
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 5: Fetch the thread's messages as ${chatOwnerA} (should succeed).`);
  try {
    const res = await axios.get(`${API_BASE}/inquiries/${thread1Id}/messages?requestingUserId=${chatOwnerA}`);
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 6: Try fetching ${chatAskerB}'s thread messages AS ${chatAskerC} (should be REJECTED).`);
  try {
    const res = await axios.get(`${API_BASE}/inquiries/${thread1Id}/messages?requestingUserId=${chatAskerC}`);
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 7: Fetch ${chatOwnerA}'s full inquiry list for the listing.`);
  try {
    const res = await axios.get(`${API_BASE}/inquiries/listing/${listing1Id}/owner/${chatOwnerA}`);
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  let listing2Id, offerId, matchId;
  let matchOwner = 'matchOwner_' + Date.now();
  let matchAsker = 'matchAsker_' + Date.now();

  console.log(`\nSTEP 8: Create a Match (listing -> offer -> accept).`);
  try {
    const lRes = await axios.post(`${API_BASE}/listings`, {
      ownerId: matchOwner,
      type: "barter",
      title: "Match test",
      description: "Match test",
      skillOffered: { skillName: "Backend", yearsOfExperience: 5, proficiencyLevel: "expert" },
      skillWanted: { skillName: "Design" }
    });
    listing2Id = lRes.data._id;
    
    const oRes = await axios.post(`${API_BASE}/offers`, {
      listingId: listing2Id,
      fromUserId: matchAsker,
      skillOffered: { skillName: "Design", yearsOfExperience: 2, proficiencyLevel: "intermediate" }
    });
    offerId = oRes.data._id;

    const mRes = await axios.patch(`${API_BASE}/offers/${offerId}/accept`, {
      respondingUserId: matchOwner
    });
    matchId = mRes.data.match._id;
    console.log("Match created:", matchId);
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 9: Send a message in that match's thread from ${matchOwner}.`);
  try {
    const res = await axios.post(`${API_BASE}/matches/${matchId}/messages`, {
      senderId: matchOwner,
      text: "Hello, match!"
    });
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 10: Fetch that match's messages as ${matchAsker} (should succeed).`);
  try {
    const res = await axios.get(`${API_BASE}/matches/${matchId}/messages?requestingUserId=${matchAsker}`);
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }

  console.log(`\nSTEP 11: Try fetching that match's messages as unrelated user (should be REJECTED).`);
  try {
    const res = await axios.get(`${API_BASE}/matches/${matchId}/messages?requestingUserId=${randomUser}`);
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log(err.response ? err.response.data : err.message);
  }
};

run();
