import api from "./api";

export const createBudget = async(payload)=>{
    try {
        const response = await api.post('/budget/createBudget',payload);
        return response.data;
    } catch (err) {
        console.log("error in creating budget template",err);
        throw err;
    }
}

export const deleteBudget = async(id)=>{
    try {
        const response = await api.delete(`/budget/deleteBudget/${id}`)
        return response.data;
    } catch (err) {
        console.log("error in deleting the budget",err);
        throw err;
    }
}

export const updateBudget = async(id,payload)=>{
    try {
        const response = await api.patch(`/budget/updateBudget/${id}`,payload);
        return response.data;
    } catch (err) {
        console.log("error in updating the budget",err);
        throw err;
    }
}