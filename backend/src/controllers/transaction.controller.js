import { asyncHandler } from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import transactionModel from "../models/transaction.model.js";
import recurringModel from "../models/recurringTransaction.model.js"
import categoryModel from "../models/category.model.js";

function calculateNextRun(startDate,frequency){
    const date = new Date(startDate);
    switch(frequency){
        case "daily":
            date.setDate(date.getDate() + 1);
            break;
        case "weekly":
            date.setDate(date.getDate() + 7);
            break;
        case "monthly":
            date.setMonth(date.getMonth() + 1);
            break;
        case "yearly":
            date.setFullYear(date.getFullYear() + 1);
            break;
        default:
            throw new ApiError(400,"Invalid frequency");
    }
    return date;
}

const findOrCreateCategory = async (userId, name, type) => {
    let category = await categoryModel.findOne({
        userId,
        name,
        type,
    });

    if (!category) {
        category = await categoryModel.create({
            userId,
            name,
            type,
        });
    }

    return category;
};

const getTransactionStatistics = async (userId, startDate, endDate) => {
    const transactionDate = {};
    if (startDate) transactionDate.$gte = startDate;
    if (endDate) transactionDate.$lte = endDate;

    const [stats] = await transactionModel.aggregate([
        {
            $match:{
                userId,
                ...(Object.keys(transactionDate).length > 0 && {transactionDate})
            }
        },
        {
            $group:{ //? used to group document in one bucket
                _id:null, //* null means whole document in one bucket or we can specify that on what basis we have to group
                // Because $group uses _id to determine how documents should be grouped.
                // - _id: null → All documents belong to one group.
                // - _id: "$type" → Separate groups for income, expense, transfer.
                // - _id: "$transactionDate" → Separate groups by transaction date (including exact timestamp).
                // - _id: { date: ..., type: "$type" } → Separate groups by date and type.
                totalIncome:{
                    $sum:{
                        $cond:[{$eq:["$type","income"]},"$amount",0] //? $eq is equality operator which check the equality and match the written condition
                    }
                },
                totalExpense:{
                    $sum:{
                        $cond:[{$eq:["$type","expense"]},"$amount",0] //? if the equality is match then the amount is added else 0 is added
                    }
                },
                incomeCount:{
                    $sum:{
                        $cond:[{$eq:["$type","income"]},1,0]
                    }
                },
                expenseCount:{
                    $sum:{
                        $cond:[{$eq:["$type","expense"]},1,0]
                    }
                }
            }
        }
    ])

    console.log("stats containing income and expense information",stats);
    const totalIncome = stats?.totalIncome ?? 0;
    const totalExpense = stats?.totalExpense ?? 0;

    return {
        totalIncome,
        totalExpense,
        incomeCount: stats?.incomeCount ?? 0,
        expenseCount: stats?.expenseCount ?? 0,
        netCashFlow: totalIncome - totalExpense,
    };
};

const parseStatisticsDate = (value, fieldName) => {
    if (value === undefined) return undefined;
    if (typeof value !== "string") {
        throw new ApiError(400, `Invalid ${fieldName}`);
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        throw new ApiError(400, `Invalid ${fieldName}`);
    }
    return date;
};

export const addTransaction = asyncHandler(async(req,res)=>{
    const {isRecurring,...data} = req.body;
    
    //? creating category model
    const category = await findOrCreateCategory(
        req.user._id,
        data.category,
        data.type
    );
    
    if(isRecurring){
        const nextrun = calculateNextRun(data.startDate,data.frequency)
        console.log(nextrun)
        //? creating the recurrsive transaction
        const recurringTransaction = await recurringModel.create({
            userId:req.user._id,
            ...data,
            categoryId:category._id,
            nextRunAt:nextrun,
        })
        const transaction = await transactionModel.create({
            userId:req.user._id,
            ...data,
            categoryId:category._id,
            isRecurring:true,
            recurringTransactionId:recurringTransaction._id
        })
        await transaction.populate('categoryId recurringTransactionId')
        console.log("recurringtransaction",recurringTransaction);
        console.log("transaction",transaction);
        if(!recurringTransaction) throw new ApiError(400,"Recurring transaction creation failed ");
        return res.status(200).json(new ApiResponse(200,transaction,"recurring transaction created successfully"))
    
    }else{
        //? creating the transaction where isRecurring is false;
        const transaction = await transactionModel.create({
            userId:req.user._id,
            ...data,
            categoryId:category._id,
        })

        await transaction.populate('categoryId');
        console.log(transaction); 
        
        if(!transaction) throw new ApiError(400,"Transaction creation failed")
        return res.status(200).json(new ApiResponse(200,transaction,"Transaction created successfully"))
    }
})

export const getTransaction = asyncHandler(async(req,res)=>{
    const startDate = parseStatisticsDate(req.query.startDate, "start date");
    const endDate = parseStatisticsDate(req.query.endDate, "end date");
    if (startDate && endDate && startDate > endDate) {
        throw new ApiError(400, "Start date must be before end date");
    }

    const [transactions, statistics] = await Promise.all([
        transactionModel.find({userId:req.user._id}).populate('categoryId recurringTransactionId'),
        getTransactionStatistics(req.user._id, startDate, endDate),
    ]);

    return res.status(200).json(
        new ApiResponse(
            200,
            { transactions, statistics },
            "All transactions fetched successfully"
        )
    );
})

export const editTransaction = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const {category:categoryName,...data} = req.body;

    //? Finding the transaction
    const existingTransaction = await transactionModel.findOne({
        _id: id,
        userId: req.user._id,
    });

    if (!existingTransaction) {
        throw new ApiError(404, "Transaction not found");
    }

    //? Finding or creating the selected category
    let category = existingTransaction.categoryId;
    if (categoryName && (!category || String(category.name) !== categoryName || data.type !== existingTransaction.type)) {
        category = await findOrCreateCategory(
            req.user._id,
            categoryName,
            data.type ?? existingTransaction.type
        );
    }

    //? Updating the transaction
    console.log("existing transaction",existingTransaction)
    const updatedTransaction = await transactionModel.findOneAndUpdate({_id: id,userId: req.user._id,},{...data,categoryId: category?._id ?? category,},{new: true}).populate('categoryId recurringTransactionId');

    //? Update shared details in the recurring rule, if applicable
    if (existingTransaction.recurringTransactionId) {
        const recurringId =
            existingTransaction.recurringTransactionId._id ??
            existingTransaction.recurringTransactionId;

        const recurringUpdates = {};

        const editableFields = [
            "type",
            "amount",
            "description",
            "accountId",
            "paymentMethod",
        ];

        for (const field of editableFields) {
            if (data[field] !== undefined) {
                recurringUpdates[field] = data[field];
            }
        }

        recurringUpdates.categoryId = category?._id ?? category;

        await recurringModel.findOneAndUpdate(
            {
                _id: recurringId,
                userId: req.user._id,
            },
            recurringUpdates,
            {
                new: true,
                runValidators: true,
            }
        );
    }

    // await updatedTransaction.populate("categoryId recurringTransactionId");
    console.log(updatedTransaction)
    return res.status(200).json(new ApiResponse(200,updatedTransaction,"Transaction updated successfully"));
});

export const editRecurringTransaction = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const {category: categoryName,...data} = req.body;

    const recurring = await recurringModel.findOne({_id: id,userId: req.user._id,});
    if (!recurring) {throw new ApiError(404, "Recurring transaction not found");}

    const existingTransaction = await transactionModel.findOne({userId: req.user._id,recurringTransactionId: recurring._id,});
    if (!existingTransaction) {throw new ApiError(404,"Associated transaction not found");}

    const category = await findOrCreateCategory(
        req.user._id,
        categoryName,
        data.type ?? recurring.type
    );

    const nextRunAt = calculateNextRun(
        recurring.startDate,
        data.frequency ?? recurring.frequency
    );

    await recurringModel.findOneAndUpdate({_id: id,userId: req.user._id,},{...data,categoryId: category._id,nextRunAt,},{new: true,runValidators: true,});

    const updatedTransaction = await transactionModel.findOneAndUpdate({_id: existingTransaction._id,userId: req.user._id,},{...data,categoryId: category._id,},{new: true,runValidators: true,});
    await updatedTransaction.populate([{ path: "categoryId" },{ path: "recurringTransactionId" },]);

    return res.status(200).json(new ApiResponse(200,updatedTransaction,"Recurring transaction updated successfully"));
});

export const deleteTransaction = asyncHandler(async(req,res)=>{
    const {id} = req.params;
    const transaction = await transactionModel.findOne({_id:id,userId:req.user._id});
    if(transaction && transaction.recurringTransactionId?._id){
        await recurringModel.findByIdAndDelete(transaction.recurringTransactionId._id)
    }
    await transaction.deleteOne();
    return res.status(200).json(new ApiResponse(200,"deleted successfully"));
})

export const deleteRecurringTransaction = asyncHandler(async(req,res)=>{
    const {id} = req.params;
    const transaction = await transactionModel.findOne({userId:req.user._id,recurringTransactionId:id});
    await recurringModel.findByIdAndDelete(id);
    await transaction.deleteOne();
    return res.status(200).json(new ApiResponse(200,"deleted successfully"));
})

export const toggleActive = asyncHandler(async(req,res)=>{
    const {id} = req.params;
    console.log(id,req.body)
    const {isActive} = req.body;

    const transaction = await recurringModel.findById(id);
    if(!transaction) throw new ApiError(400,`failed to fetch the recurring transaction corresponding to this ${id}`)
    
    transaction.isActive = isActive;
    await transaction.save();

    return res.status(200).json(new ApiResponse(200,"recurring state updated successfully"));
})