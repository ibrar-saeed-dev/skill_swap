const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';
const TEST_USER = 'testMyListingsUser';

async function runTest() {
  console.log('=== TEST: GET /api/listings/mine/:ownerId ===\n');

  try {
    console.log(`STEP 1: Creating 2 listings for ${TEST_USER}`);
    
    const barterRes = await axios.post(`${API_BASE}/listings`, {
      ownerId: TEST_USER,
      type: 'barter',
      title: 'Barter Listing A',
      description: 'Test A',
      skillOffered: { skillName: 'React', yearsOfExperience: 2, proficiencyLevel: 'intermediate' },
      skillWanted: { skillName: 'Node' }
    });
    console.log('  -> Created barter listing:', barterRes.data._id);

    const paidRes = await axios.post(`${API_BASE}/listings`, {
      ownerId: TEST_USER,
      type: 'paid',
      title: 'Paid Listing B',
      description: 'Test B',
      skillOffered: { skillName: 'Design', yearsOfExperience: 3, proficiencyLevel: 'expert' },
      price: 50,
      duration: '1 hr'
    });
    console.log('  -> Created paid listing:', paidRes.data._id);

    console.log(`\nSTEP 2: Closing the barter listing (${barterRes.data._id})`);
    await axios.patch(`${API_BASE}/listings/${barterRes.data._id}/close`, {
      ownerId: TEST_USER
    });
    console.log('  -> Closed successfully.');

    console.log(`\nSTEP 3: Calling GET /api/listings/mine/${TEST_USER}`);
    const mineRes = await axios.get(`${API_BASE}/listings/mine/${TEST_USER}`);
    console.log(`  -> Returned ${mineRes.data.length} listings (expected 2)`);
    const statusList = mineRes.data.map(l => l.status);
    console.log(`  -> Statuses returned:`, statusList);
    
    if (mineRes.data.length === 2 && statusList.includes('open') && statusList.includes('closed')) {
      console.log('  ✅ SUCCESS: Endpoint correctly returns all listings regardless of status.');
    } else {
      console.log('  ❌ FAILED: Did not return exactly 1 open and 1 closed.');
    }

    console.log(`\nSTEP 4: Calling global GET /api/listings (without filter)`);
    const globalRes = await axios.get(`${API_BASE}/listings`);
    const globalIds = globalRes.data.map(l => l._id);
    console.log(`  -> Global feed returned ${globalRes.data.length} open listings.`);
    
    if (globalIds.includes(barterRes.data._id)) {
      console.log('  ❌ FAILED: Closed listing appeared in global feed.');
    } else {
      console.log('  ✅ SUCCESS: Closed listing is correctly hidden from global feed.');
    }

  } catch (err) {
    console.error('\n❌ Test failed with error:', err.response?.data || err.message);
  }
}

runTest();
