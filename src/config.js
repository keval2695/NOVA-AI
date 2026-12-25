const rawApiUrl = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).trim();

const API_BASE_URL = (
  /^https?:\/\//i.test(rawApiUrl) ? rawApiUrl : `https://${rawApiUrl}`
).replace(/\/+$/, "");

export default API_BASE_URL;
