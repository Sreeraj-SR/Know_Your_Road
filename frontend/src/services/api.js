import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const checkHealth = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/health/`);
        return response.data;
    } catch (error) {
        return { status: 'error', ollama: 'disconnected' };
    }
};

export const analyzeRoadImage = async (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);

    try {
        const response = await axios.post(`${API_BASE_URL}/analyze-road/`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || { error: 'Failed to connect to the server' };
    }
};
