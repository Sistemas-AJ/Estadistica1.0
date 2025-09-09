const { contextBridge } = require('electron');
const axios = require('axios');

contextBridge.exposeInMainWorld('api', {
  uploadFile: async (formData) => {
    const res = await axios.post('http://127.0.0.1:5000/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },
  analyze: async (params) => {
    const res = await axios.post('http://127.0.0.1:5000/analyze', params);
    return res.data;
  }
});
