import axios from 'axios';
const BASE = 'http://127.0.0.1:8000/api';
export const getAnalytics = () => axios.get(`${BASE}/analytics`).then(r=>r.data);
export const getAging = () => axios.get(`${BASE}/aging`).then(r=>r.data);
export const getTopPayers = () => axios.get(`${BASE}/top-payers`).then(r=>r.data);
