import apiClient from './api';

const siteSettingsService = {
    getAll: async () => {
        const response = await apiClient.get('/settings');
        return response.data;
    },

    getById: async (id) => {
        const response = await apiClient.get(`/settings/${id}`);
        return response.data;
    },

    create: async (data) => {
        const response = await apiClient.post('/settings', data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await apiClient.put(`/settings/${id}`, data);
        return response.data;
    },

    delete: async (id) => {
        const response = await apiClient.delete(`/settings/${id}`);
        return response.data;
    },
};

export default siteSettingsService;
