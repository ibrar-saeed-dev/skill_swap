import client from './client';

export const createOffer = async (payload) => {
  // Let errors propagate to the UI
  const response = await client.post('/offers', payload);
  return response.data;
};

export const getOffersForListing = async (listingId) => {
  const response = await client.get(`/offers/listing/${listingId}`);
  return response.data;
};

export const acceptOffer = async (offerId, respondingUserId) => {
  const response = await client.patch(`/offers/${offerId}/accept`, { respondingUserId });
  return response.data;
};

export const rejectOffer = async (offerId, respondingUserId) => {
  const response = await client.patch(`/offers/${offerId}/reject`, { respondingUserId });
  return response.data;
};

export const getMyOffers = async (userId) => {
  const response = await client.get(`/offers/user/${userId}`);
  return response.data;
};
