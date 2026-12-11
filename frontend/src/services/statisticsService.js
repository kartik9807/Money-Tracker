import api from "./api.js"

export const getStatistics = async(payload)=>{
    try {
        console.log("payload coming in statistics",payload);
        const response = await api.get('/statistics/getStatistics', {
            params: payload,
        });
        return response.data;
    } catch (err) {
        console.log("error in getting statistics",err);
        throw err;
    }
}

export const getCalendarStats = async(month)=>{
    try {
        console.log("month",month);
        const response = await api.get('/statistics/getCalendarStats', {
            params: { month },
        });
        return response.data;
    } catch (err) {
        console.log("error in getting calendar stats",err);
        throw err;
    }

} 
 
//! The Axios GET method has this general signature:
//* axios.get(url, config) --> 
//? config is an optional JavaScript object used to customize the HTTP request beyond just the target URL.
//?If you don't need to send headers, query parameters, or special settings, you can omit config completely

//! The Axios POST method has this general signature:
//* axios.post(url, data, config) --> 
//? here we can send json payload as well as any params or query along with the url

//! req.query — filtering and searching -->
//* Common use cases:
//? - Date filters
//? - Pagination
//? - Search
//? - Sorting

//! req.params — identifying a resource -->
//* GET /transaction/123 --> 123 represent id
//* Common use cases:
//? - Fetch a transaction by ID
//? - Fetch a particular user
//? - Update/delete a specific resource

//! req.body — sending data in the request body
//* Common use cases:
//? - Creating resources
//? - Updating resources
//? - Sending larger structured payloads