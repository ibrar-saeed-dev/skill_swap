import client from './client';

export const getMyMatches = async (userId) => {
  const response = await client.get(`/matches/mine/${userId}`);
  return response.data;
};

export const getMatchMessages = async (matchId, requestingUserId) => {
  const response = await client.get(`/matches/${matchId}/messages?requestingUserId=${requestingUserId}`);
  return response.data;
};

export const sendMatchMessage = async (matchId, senderId, text, fileData = null) => {
  const payload = { senderId, text };
  if (fileData) {
    Object.assign(payload, fileData);
    payload.type = 'file';
  }
  const response = await client.post(`/matches/${matchId}/messages`, payload);
  return response.data;
};
