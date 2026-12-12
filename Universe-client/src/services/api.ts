
import axios from "axios";
import { getAccessToken } from "./token.service";

export const api = axios.create({
  baseURL: "http://192.168.137.1:5032/api",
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
