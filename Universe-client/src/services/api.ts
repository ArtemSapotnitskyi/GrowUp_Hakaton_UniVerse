
import axios from "axios";
import { getAccessToken } from "./token.service";

export const api = axios.create({
  baseURL:
    process.env.EXPO_PUBLIC_API_URL ??
    "http://10.205.181.139:5032/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
