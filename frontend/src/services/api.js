import axios from 'axios';

const API_BASE_URL = '/api';

export const api = {
  // Health check
  getHealth: async () => {
    const res = await axios.get(`${API_BASE_URL}/health`);
    return res.data;
  },

  // Satellite feed status
  getSatelliteStatus: async () => {
    const res = await axios.get(`${API_BASE_URL}/satellite/status`);
    return res.data;
  },

  // Query detections
  getDetections: async (params = {}) => {
    const res = await axios.get(`${API_BASE_URL}/detections`, { params });
    return res.data;
  },

  // Real location-dependent bbox analysis endpoint
  analyzeArea: async (bbox, classes = ["building", "road", "infrastructure", "construction"]) => {
    const res = await axios.post(`${API_BASE_URL}/analyze-area`, { bbox, classes });
    return res.data;
  },

  // Legacy analysis endpoint
  runAnalysis: async (payload = {}) => {
    const res = await axios.post(`${API_BASE_URL}/analyze`, payload);
    return res.data;
  },

  // GeoTIFF image upload
  uploadSatelliteImage: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axios.post(`${API_BASE_URL}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  // Monitored AOIs
  getAOIs: async () => {
    const res = await axios.get(`${API_BASE_URL}/aoi`);
    return res.data;
  },

  createAOI: async (aoiData) => {
    const res = await axios.post(`${API_BASE_URL}/aoi`, aoiData);
    return res.data;
  },

  deleteAOI: async (id) => {
    const res = await axios.delete(`${API_BASE_URL}/aoi/${id}`);
    return res.data;
  }
};
