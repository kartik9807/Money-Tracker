import {useContext} from 'react'
import { StatisticsContext } from '../context/StatisticsContext.jsx'

export const useStatistics = ()=>{
    return useContext(StatisticsContext)
}