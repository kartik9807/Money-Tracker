import { asyncHandler } from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import budgetModel from "../models/budget.model.js";
import transactionModel from "../models/transaction.model.js";

const parseInputDate = (dateString, fieldName) => {
    if (typeof dateString !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
            throw new ApiError(400, `Invalid ${fieldName}`);
    }
    const date = new Date(`${dateString}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateString) {
        throw new ApiError(400, `Invalid ${fieldName}`);
    }
    return date;
};
const dateKey = (date) => date.toISOString().slice(0, 10);
const nextDay = (to)=>  new Date(to.getTime() + 24*60*60*1000)

const getRange = (fromValue,toValue)=>{
    const today = new Date();
    const defaultFrom = new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),1)) // by default we will start from date 1 and corresponding to today's date
    const from = fromValue ? parseInputDate(fromValue,'Start Date') : defaultFrom;
    const to = toValue ? parseInputDate(toValue,'End Date') : today;
    if(from > to) throw new ApiError(400,"Start date must be less than end date");
    return {from,to,endExclusive:nextDay(to)} 
    // exclusive means eg: 1NOV to 1DEC but exclusive 1DEC and till 31NOV midnight
    // It represents midnight at the beginning of November 30.
    // Transactions occurring later that day might be excluded.
    // Instead, we use December 1 as an exclusive upper boundary.
}
export const sumTransactions = async(userId,from,endExclusive)=>{
    const [summary] = await transactionModel.aggregate([
        {
            $match:{
                userId,
                transactionDate:{$gte:from,$lt:endExclusive}
            }
        },
        {
            $group:{
                _id:null,
                //* Because $group uses _id to determine how documents should be grouped.
                //* - _id: null → All documents belong to one group.
                //* - _id: "$type" → Separate groups for income, expense, transfer.
                //* - _id: "$transactionDate" → Separate groups by transaction date (including exact timestamp).
                //* - _id: { date: ..., type: "$type" } → Separate groups by date and type.
                totalIncome:{
                    $sum:{
                        $cond:[{$eq:["$type","income"]},"$amount",0]
                    }
                },
                totalExpenses:{
                    $sum:{
                        $cond:[{$eq:["$type","expense"]},"$amount",0]
                    }
                },
                totalTransfer:{
                    $sum:{
                        $cond:[{$eq:["$type","transfer"]},"$amount",0]
                    }
                }
            }
        }
    ])
    return {
        income:summary?.totalIncome ?? 0,
        expenses:summary?.totalExpenses ?? 0,
        transfers:summary?.totalTransfer ?? 0
    }
}
export const getBudgetStats = async(userId,from,endExclusive)=>{
    const budgets = await budgetModel
        .find({
            userId,
            startDate: { $lt: endExclusive },
            endDate: { $gte: from },
        })
        .populate("categoryId", "name")
        .sort({ startDate: 1, createdAt: 1 });
    console.log(budgets)
    if(budgets.length === 0) return []
    const categoryIds = budgets.map((budget)=>budget.categoryId?._id).filter(Boolean)

    //* finding the first and end date wrt to the budget models
    const firstDate = budgets.reduce((earliest,budget)=> budget.startDate < earliest ? budget.startDate : earliest , budgets[0].startDate)
    const endExclusiveDate = budgets.reduce((last,budget)=>{
        const endExclusive = nextDay(budget.endDate);
        return endExclusive > last ? endExclusive : last
    },nextDay(budgets[0].endDate))

    const spending = categoryIds.length ? await transactionModel.aggregate([
        {   
            $match:{
                userId,
                transactionDate:{$gte:firstDate,$lt:endExclusiveDate},
                categoryId:{$in:categoryIds},//! Find documents whose categoryId matches any ID present in the categoryIds array.
                type:'expense'
            }
        },
        {
            $group:{
                _id:{
                    categoryId:'$categoryId',
                    date:{
                        $dateToString:{
                            format:'%Y-%m-%d',
                            date:'$transactionDate',
                            timezone:'UTC'
                        }
                    }
                },
                spent:{$sum:'$amount'},
            },
        },
    ]) : []
    //! critical and very interesting calculation !!!
    const spendingByCategory = new Map();
    for(const item of spending){
        const categoryId = String(item._id?.categoryId);
        const entries = spendingByCategory.get(categoryId) ?? [];
        entries.push(item)
        spendingByCategory.set(categoryId,entries);
    }
    return budgets.map((budget)=>{
        const startDate = dateKey(budget.startDate);
        const endDate = dateKey(budget.endDate);
        const categorySpending = spendingByCategory.get(String(budget.categoryId._id)) ?? [];
        const spent = categorySpending.reduce(
            (total,row)=>
                row._id.date >= startDate && row._id.date<= endDate ? total + row.spent : total,0
        );
        return {
            _id:budget._id,
            categoryName:budget.categoryId?.name ?? "category",
            spent,
            amount:budget.amount,
            startDate,
            endDate,
            period:budget.period
        } 
    })
}

export const getStatistics = asyncHandler(async(req,res)=>{
    const {period,from,to,compareFrom,compareTo} = req.query;
    if(!['weekly','monthly','yearly'].includes(period)){
        throw new ApiError(400,"Invalid statistics period")
    }

    const range = getRange(from,to);
    const compareRange = (compareFrom || compareTo) 
        ? getRange(compareFrom,compareTo) 
        : {
            from: new Date(range.from.getTime() - (range.endExclusive - range.from)),
            to: new Date(range.from.getTime() - 24*60*60*1000),
            endExclusive:range.from
        }

    const transactionTally = {
        userId:req.user._id,
        transactionDate:{$gte:range.from,$lt:range.endExclusive}
    } //* We use a half-open interval [start, end) because it avoids problems with time precision at the end of a day. It also allows consecutive date ranges to connect without overlapping
    
    const trendFormat = period === "yearly" ? '%Y-%m' : '%Y-%m-%d'; // standards for mongodb aggregation
    
    const [summary,previous,trend,categoryTrend,payments,spendDays,biggestExpense,budgets] = 
        await Promise.all([
            sumTransactions(req.user._id,range.from,range.endExclusive),
            sumTransactions(req.user._id,compareRange.from,compareRange.endExclusive),
            transactionModel.aggregate([
                {
                    $match:transactionTally
                },
                {
                    $group:{
                        _id:{
                            $dateToString:{
                                format:trendFormat,
                                date:"$transactionDate",
                                timezone:"UTC"
                            }
                        },
                        income:{
                            $sum:{$cond:[{$eq:["$type","income"]},"$amount",0]}
                        },
                        expenses:{
                            $sum:{$cond:[{$eq:["$type","expense"]},"$amount",0]}
                        },
                        transfer:{
                            $sum:{$cond:[{$eq:["$type","transfer"]},"$amount",0]}
                        }
                    },
                },
                {$sort:{_id:1}},
                {
                    $project:{
                        key:"$_id",
                        income:1,
                        expenses:1,
                        transfer:1,
                    }
                }
            ]),
            transactionModel.aggregate([
                {
                    $match:transactionTally
                },
                {
                    $lookup:{
                        from:"categories",
                        localField:'categoryId',
                        foreignField:'_id',
                        as:'category'
                    },
                },
                {$unwind:{path:"$category",preserveNullAndEmptyArrays:true}},
                { //? grouping on the basis of type[income,expenses] and categories[all categories]
                    $group:{
                        _id:{type:"$type",name:{$ifNull:["$category.name","Other"]}},
                        amount:{$sum:"$amount"},
                        count:{$sum:1}
                    },
                },
                {$sort:{amount:-1}},
                {
                    $project:{
                        type:"$_id.type",
                        name:"$_id.name",
                        amount:1,
                        count:1
                    },
                },
            ]),
            transactionModel.aggregate([
                {
                    $match:transactionTally,
                },
                {
                    $group:{
                        _id:{paymentMethod:"$paymentMethod"},
                        income:{
                            $sum:{$cond:[{$eq:["$type","income"]},"$amount",0]}
                        },
                        expense:{
                            $sum:{$cond:[{$eq:["$type","expense"]},"$amount",0]}
                        },
                        transfer:{
                            $sum:{$cond:[{$eq:["$type","transfer"]},"$amount",0]}
                        }
                    }
                },
                {$sort:{_id:1}},
                {
                    $project:{
                        name:"$_id.paymentMethod",
                        income:1,
                        expense:1,
                        transfer:1
                    }
                }
            ]),
            transactionModel.aggregate([
                {
                    $match:{
                        ...transactionTally,
                        type:'expense'
                    }
                },
                {
                    $group:{
                        _id:{
                            $dateToString:{
                                format:"%Y-%m-%d", // spending days
                                date:"$transactionDate",
                                timezone:"UTC"
                            },
                        },
                    },
                },
                //! An aggregation pipeline executes stages sequentially. The output of one stage becomes the input of the next stage.
                {$count:"count"},
            ]),
            transactionModel.findOne({...transactionTally,type:'expense'})
            .sort({amount:-1}) // sort and fineOne both query work simultaneously so we get the biggestExpense document
            .select('description amount -_id')
            .lean(), //? make the document mongoose document free
            getBudgetStats(req.user._id,range.from,range.endExclusive)
        ]);
    const categories = {expense:[],income:[],transfer:[]};
    for(const item of categoryTrend){ // if([]) is true in js
        if(categories[item.type]){
            categories[item.type].push({
                name:item.name,
                amount:item.amount,
                count:item.count,
            })
        }
    }
    console.log("after aggregation ",[summary,previous,trend,categoryTrend,payments,spendDays,biggestExpense,budgets])
    const stats = {
        summary,
        previous:{income:previous.income,expenses:previous.expenses,transfers:previous.transfers},
        trend,
        categories,
        payments,
        insights:{
            spendDays:spendDays[0]?.count ?? 0,
            biggestExpense,
        },
        budgets
    }
    console.log('final stats',stats)
    return res.status(200).json(new ApiResponse(200,stats,"statistics fetched successfully"))
})

export const getCalendarStats = asyncHandler(async(req,res)=>{
    const { month } = req.query;
    if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        throw new ApiError(400, "A valid month in YYYY-MM format is required");
    }
    const [year,monthNumber] = month.split('-').map(Number);
    const from = new Date(Date.UTC(year,monthNumber-1,1));
    const endExclusive = new Date(Date.UTC(year,monthNumber,1))
    const totalsDays = new Date(Date.UTC(year,monthNumber,0)).getUTCDate();
    const stats = await transactionModel.aggregate([
        {
            $match:{
                userId:req.user._id,
                transactionDate:{$gte:from,$lt:endExclusive},
            },
        },
        {
            $group:{
                _id:{
                    $dateToString:{
                        format:'%Y-%m-%d',
                        date:'$transactionDate',
                        timezone:'UTC'
                    }
                },
                income:{$sum:{$cond:[{$eq:['$type','income']},'$amount',0]}},
                expense:{$sum:{$cond:[{$eq:['$type','expense']},'$amount',0]}},
                transfer:{$sum:{$cond:[{$eq:['$type','transfer']},'$amount',0]}},
            },
        },
        {$sort:{_id:1}},
    ])
    const bydate = new Map(stats.map((stat)=>[stat._id,stat])); // wrt date making [date] = [all transaction net summary]
    const calendar = Array.from({length:totalsDays},(_,index)=>{
        const key = dateKey(new Date(Date.UTC(year,monthNumber-1,index+1)));
        const stat = bydate.get(key) ?? {income:0,expense:0,transfer:0};
        return {
            date:key,
            income:stat.income,
            expense:stat.expense,
            transfer:stat.transfer
        }
    })
    return res.status(200).json(new ApiResponse(200,calendar,"Calendar Stats fetched successfully"))
})


//! why aggregation pipelines
//*An aggregation pipeline is a sequence of data-processing stages where each stage performs an operation on the documents and passes its output to the next stage