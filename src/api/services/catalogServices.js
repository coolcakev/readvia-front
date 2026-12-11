
import api from "../axiosConfig.js";

export const catalogService = {
    search: async ({
        search = "",
        stateOfUse = "",
        sort = "newest",
        page = 1,
        pageSize = 12,
        signal
    } = {}) => {
        const response = await api.get("/adverts", {
            params: {
                page,
                pageSize,
                sort,
                ...(search.trim() && { search: search.trim() }),
                ...(stateOfUse && { stateOfUse })
            },
            signal
        });

        return response.data;
    },

    getSections: async (signal) => {
        const response = await api.get("/adverts/sections", {
            signal
        });

        return response.data;
    }
};

