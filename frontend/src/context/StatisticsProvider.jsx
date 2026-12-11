import { useState,useEffect,useCallback,useRef } from "react";
import { StatisticsContext } from "./StatisticsContext.jsx";
import {getStatistics,getCalendarStats} from "../services/statisticsService.js"

export const StatisticsProvider = ({children})=>{
    const [stats, setstats] = useState(null);
    const [statsLoading, setStatsLoading] = useState(false)
    const [statsError, setStatsError] = useState("")
    const [calendar, setCalendar] = useState([])

    const statsParams = useRef(null)
    const statsRequestId = useRef(0)
    const calendarMonth = useRef(null)
    const calendarRequestId = useRef(0);

    const loadStats = useCallback(async (params)=>{
        if(params) statsParams.current = params;
        if(!statsParams.current) return;
        const currentRequestId = ++statsRequestId.current;
        setStatsLoading(true);
        setStatsError("")
        
        try {
            const response = await getStatistics(statsParams.current)
            if(currentRequestId!== statsRequestId.current) return; //? in order to handle multiple requests, we check if the current request is still the latest one. If not, we ignore the response.
            if(response.success) setstats(response.data);
            else setStatsError(response.message || "failed to load the statistics");
        } catch (error) {
            setStatsError(error?.response?.data?.message || error?.message || "Error loading statistics");
        }finally{
            if(currentRequestId === statsRequestId.current){
                setStatsLoading(false);
            }
        }
    },[])  

    const loadCalendar = useCallback(async (month)=>{
        //?  month = "YYYY-MM"
        if(month) calendarMonth.current = month;
        if(!month) return;
        const currentRequestId = ++calendarRequestId.current;
        try {
            const response = await getCalendarStats(calendarMonth.current);
            if(response.success && currentRequestId === calendarRequestId.current) setCalendar(response.data);
        } catch (error) {
            console.log("error in getting the calendar stats")
            throw error;
        }

    },[])

    return (
        <StatisticsContext.Provider
            value={{ stats,statsLoading,statsError,loadStats,loadCalendar,calendar}}
        >
            {children}
        </StatisticsContext.Provider>
    );

}






// //! Custom Hooks for managing server-side data
// //! A custom hook is simply a JavaScript function that uses React hooks to encapsulate reusable stateful logic.
// const useRemote = (fetcher, deps) => {
//     //* the hook accepts two arguments:
//         //*- fetcher: The function responsible for making the API request.
//         //*- deps: The dependencies that determine when the API should be called again.
//     const [state, setState] = useState({ data: null, loading: true, error: "" });
//     const [tick, setTick] = useState(0);

//     useEffect(() => {
//         let cancelled = false;

//         setState((previous) => ({ ...previous, loading: true, error: "" }));

//         fetcher()
//             .then((response) => {
//                 if (cancelled) return;
//                 if (!response?.success) throw new Error(response?.message || "Request failed");

//                 setState({ data: response.data, loading: false, error: "" });
//             })
//             .catch((error) => {
//                 if (cancelled) return;

//                 setState((previous) => ({
//                     ...previous,
//                     loading: false,
//                     error: error?.response?.data?.message || error?.message || "Something went wrong",
//                 }));
//             });

//         // A newer request replaces this one, so an old response can never overwrite it
//         return () => {
//             cancelled = true;
//         };
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [...deps, tick]);

//     const reload = useCallback(() => setTick((value) => value + 1), []);

//     return { ...state, reload };
// };