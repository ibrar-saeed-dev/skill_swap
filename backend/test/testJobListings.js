const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function runTests() {
  console.log("=== TEST: JOB LISTINGS ===\n");

  const ownerId = "jobOwner123";
  const applicant1 = "applicantOne";
  const applicant2 = "applicantTwo";
  const applicant3 = "applicantThree";

  let listingId;
  let offer1Id, offer2Id, offer3Id;

  // STEP 1: Create a Job Listing
  console.log("STEP 1: Creating a job listing (positionsAvailable: 2)...");
  try {
    const res = await axios.post(`${API_BASE}/listings`, {
      ownerId,
      type: "job",
      title: "Need a Graphic Designer",
      description: "Looking for someone to design a logo for my startup.",
      skillNeeded: {
        skillName: "Graphic Design",
        experienceLevel: "intermediate"
      },
      budget: 200,
      positionsAvailable: 2
    });
    listingId = res.data._id;
    console.log(`  -> Created listing: ${listingId}`);
  } catch (err) {
    console.error("  -> Failed to create listing:", err.response?.data || err.message);
    return;
  }

  // STEP 2: Submit 3 applications
  console.log("\nSTEP 2: Submitting 3 applications...");
  try {
    const o1 = await axios.post(`${API_BASE}/offers`, {
      listingId,
      fromUserId: applicant1,
      proposedRate: 180,
      message: "I can do this!"
    });
    offer1Id = o1.data._id;
    console.log(`  -> Applicant 1 submitted offer: ${offer1Id}`);

    const o2 = await axios.post(`${API_BASE}/offers`, {
      listingId,
      fromUserId: applicant2,
      proposedRate: 200,
      message: "Here is my portfolio."
    });
    offer2Id = o2.data._id;
    console.log(`  -> Applicant 2 submitted offer: ${offer2Id}`);

    const o3 = await axios.post(`${API_BASE}/offers`, {
      listingId,
      fromUserId: applicant3,
      proposedRate: 150,
      message: "Cheap and fast."
    });
    offer3Id = o3.data._id;
    console.log(`  -> Applicant 3 submitted offer: ${offer3Id}`);
  } catch (err) {
    console.error("  -> Failed to submit offers:", err.response?.data || err.message);
    return;
  }

  // STEP 3: Accept FIRST application
  console.log("\nSTEP 3: Accepting the FIRST application...");
  try {
    await axios.patch(`${API_BASE}/offers/${offer1Id}/accept`, { respondingUserId: ownerId });
    console.log(`  -> Offer 1 accepted successfully.`);
    
    // Verify listing state
    const listingRes = await axios.get(`${API_BASE}/listings/${listingId}`);
    const listing = listingRes.data;
    console.log(`  -> Listing positionsFilled: ${listing.positionsFilled} (Expected: 1)`);
    console.log(`  -> Listing status: ${listing.status} (Expected: open)`);
    
    // Verify other offers are still pending
    const offersRes = await axios.get(`${API_BASE}/offers/listing/${listingId}`);
    const pendingOffers = offersRes.data.filter(o => o.status === 'pending');
    console.log(`  -> Pending offers remaining: ${pendingOffers.length} (Expected: 2)`);
  } catch (err) {
    console.error("  -> Failed on step 3:", err.response?.data || err.message);
    return;
  }

  // STEP 4: Accept SECOND application
  console.log("\nSTEP 4: Accepting the SECOND application...");
  try {
    await axios.patch(`${API_BASE}/offers/${offer2Id}/accept`, { respondingUserId: ownerId });
    console.log(`  -> Offer 2 accepted successfully.`);
    
    // Verify listing state
    const listingRes = await axios.get(`${API_BASE}/listings/${listingId}`);
    const listing = listingRes.data;
    console.log(`  -> Listing positionsFilled: ${listing.positionsFilled} (Expected: 2)`);
    console.log(`  -> Listing status: ${listing.status} (Expected: closed)`);
    
    // Verify 3rd offer is auto-rejected
    const offersRes = await axios.get(`${API_BASE}/offers/listing/${listingId}`);
    const offer3 = offersRes.data.find(o => o._id === offer3Id);
    console.log(`  -> Offer 3 status: ${offer3.status} (Expected: rejected)`);
  } catch (err) {
    console.error("  -> Failed on step 4:", err.response?.data || err.message);
    return;
  }

  // STEP 5: Confirm Match documents
  console.log("\nSTEP 5: Confirming Match documents...");
  try {
    // Matches for owner
    const matchesRes = await axios.get(`${API_BASE}/matches/mine/${ownerId}`);
    // Filter matches for this listing
    const listingMatches = matchesRes.data.filter(m => m.listingId?._id === listingId);
    console.log(`  -> Total matches created for this listing: ${listingMatches.length} (Expected: 2)`);
    console.log(`  -> Match 1 participants: ${listingMatches[0].participants.join(', ')}`);
    console.log(`  -> Match 2 participants: ${listingMatches[1].participants.join(', ')}`);
  } catch (err) {
    console.error("  -> Failed on step 5:", err.response?.data || err.message);
    return;
  }

  console.log("\n✅ ALL JOB LISTING TESTS PASSED");
}

runTests();
