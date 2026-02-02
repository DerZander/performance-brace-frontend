import apiClient from './api';

class PreRegisterService {
    async getAll() {
        try {
            const response = await apiClient.get('/preregisters');
            return response.data;
        } catch (error) {
            throw error.response?.data?.message || 'Fehler beim Laden der Voranmeldungen';
        }
    }

    async getById(id) {
        try {
            const response = await apiClient.get(`/preregisters/${id}`);
            return response.data;
        } catch (error) {
            throw error.response?.data?.message || 'Fehler beim Laden der Voranmeldung';
        }
    }

    async getMy() {
        try {
            const response = await apiClient.get('/preregisters/my');
            return response.data;
        } catch (error) {
            throw error.response?.data?.message || 'Fehler beim Laden der eigenen Voranmeldungen';
        }
    }

    async create(preRegisterData) {
        try {
            const response = await apiClient.post('/groups/prerequest', preRegisterData);
            return response.data;
        } catch (error) {
            throw error.response?.data?.message || 'Fehler beim Erstellen der Voranmeldung';
        }
    }

    async update(id, preRegisterData) {
        try {
            const response = await apiClient.put(`/preregisters/${id}`, preRegisterData);
            return response.data;
        } catch (error) {
            throw error.response?.data?.message || 'Fehler beim Aktualisieren der Voranmeldung';
        }
    }
}

export default new PreRegisterService();
