const InquiryThread = require('../models/InquiryThread');
const Match = require('../models/Match');

const checkThreadAccess = async (threadType, threadId, userId) => {
  if (threadType === 'inquiry') {
    const thread = await InquiryThread.findById(threadId);
    if (!thread) {
      throw new Error('Inquiry thread not found');
    }
    if (userId !== thread.askerId && userId !== thread.listingOwnerId) {
      return false;
    }
    return true;
  } else if (threadType === 'match') {
    const match = await Match.findById(threadId);
    if (!match) {
      throw new Error('Match not found');
    }
    if (!match.participants.includes(userId)) {
      return false;
    }
    return true;
  } else {
    throw new Error('Invalid threadType');
  }
};

module.exports = {
  checkThreadAccess
};
