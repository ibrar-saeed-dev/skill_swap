import client from './client';

export const getMyMatches = async (userId) => {
  const response = await client.get(`/matches/mine/${userId}`);
  return response.data;
};

export const getMatchMessages = async (matchId, requestingUserId) => {
  const response = await client.get(`/matches/${matchId}/messages?requestingUserId=${requestingUserId}`);
  return response.data;
};

export const sendMatchMessage = async (matchId, senderId, text) => {
  const response = await client.post(`/matches/${matchId}/messages`, { senderId, text });
  return response.data;
};
