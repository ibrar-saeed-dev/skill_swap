import client from './client';

export const getMyInquiries = async (userId) => {
  const response = await client.get(`/inquiries/mine/${userId}`);
  return response.data;
};

export const getInquiryForListing = async (listingId, askerId) => {
  try {
    const response = await client.get(`/inquiries/listing/${listingId}/asker/${askerId}`);
    return response.data;
  } catch (err) {
    if (err.response && err.response.status === 404) return null;
    throw err;
  }
};

export const getInquiryMessages = async (threadId, requestingUserId) => {
  const response = await client.get(`/inquiries/${threadId}/messages?requestingUserId=${requestingUserId}`);
  return response.data;
};

export const sendInquiryMessage = async (threadId, senderId, text, fileData = null) => {
  const payload = { senderId, text };
  if (fileData) {
    Object.assign(payload, fileData);
    payload.type = 'file';
  }
  const response = await client.post(`/inquiries/${threadId}/messages`, payload);
  return response.data;
};

export const startInquiry = async (listingId, askerId, initialMessage) => {
  const response = await client.post('/inquiries', { listingId, askerId, initialMessage });
  return response.data;
};
