
import api from "../axiosConfig.js";

export const orderService = {
    create: async (advertId) => {
        const response = await api.post("/orders", {
            advertId
        });

        return response.data;
    },

    getMyOrders: async (page = 1, pageSize = 12) => {
        const response = await api.get("/orders/my", {
            params: { page, pageSize }
        });

        return response.data;
    },

    getMySales: async (page = 1, pageSize = 12) => {
        const response = await api.get("/orders/sales", {
            params: { page, pageSize }
        });

        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/orders/${id}`);
        return response.data;
    },

    updateStatus: async (id, status) => {
        const response = await api.patch(
            `/orders/${id}/status`,
            { status }
        );

        return response.data;
    }
};
