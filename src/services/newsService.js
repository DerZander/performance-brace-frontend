import apiClient from './api';

const newsService = {
    getAllNews: async (params) => {
        const response = await apiClient.get('/news', {params});
        return response.data;
    },

    getNewsById: async (id) => {
        const response = await apiClient.get(`/news/${id}`);
        return response.data;
    },

    createNews: async (newsData) => {
        const response = await apiClient.post('/news', newsData);
        return response.data;
    },

    updateNews: async (id, newsData) => {
        const response = await apiClient.put(`/news/${id}`, newsData);
        return response.data;
    },

    deleteNews: async (id) => {
        const response = await apiClient.delete(`/news/${id}`);
        return response.data;
    },
};

export default newsService;
