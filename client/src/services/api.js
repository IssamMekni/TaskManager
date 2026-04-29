import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api', // Depending on standard Docker flow or local dev
  withCredentials: true, // Crucial for sending/receiving cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
