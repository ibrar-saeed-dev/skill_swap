import axios from 'axios';

// TODO: replace with your computer's local network IP from `hostname -I`, found by running this command in a terminal on the laptop running the backend — must match every time the IP changes
export const API_BASE_URL = "http://192.168.18.125:5000/api";

const client = axios.create({
  baseURL: API_BASE_URL,
});

export default client;
