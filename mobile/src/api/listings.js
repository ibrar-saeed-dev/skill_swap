import client from './client';

export const getListings = async ({ type, page, limit }) => {
  try {
    const params = {};
    if (type && type !== 'All') params.type = type.toLowerCase();
    if (page) params.page = page;
    if (limit) params.limit = limit;

    const response = await client.get('/listings', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getListingById = async (id) => {
  try {
    const response = await client.get(`/listings/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createListing = async (payload) => {
  const response = await client.post('/listings', payload);
  return response.data;
};

export const getMyListings = async (ownerId) => {
  const response = await client.get(`/listings/mine/${ownerId}`);
  return response.data;
};

export const closeListing = async (listingId, ownerId) => {
  const response = await client.patch(`/listings/${listingId}/close`, { ownerId });
  return response.data;
};
