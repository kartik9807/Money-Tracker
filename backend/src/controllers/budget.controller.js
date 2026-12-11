import mongoose from 'mongoose'
import { asyncHandler } from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import budgetModel from "../models/budget.model.js";
import categoryModel from "../models/category.model.js";

const categories = [
    "Food",
    "Social Life",
    "Culture",
    "Transport",
    "Household",
    "Apparel",
    "Beauty",
    "Health",
    "Education",
    "Other",
]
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
const parseInput = (payload={})=>{
    const {
        categoryName,
        amount,
        month,
        period="monthly",
        startDate: startDateValue,
        endDate: endDateValue,
    } = payload;
    const NormalizeName = typeof categoryName === 'string' ? categoryName.trim() : "";
    const budgetAmount = Number(amount);
    if(!NormalizeName) throw new ApiError(400,"Budget category is required");
    if(!Number.isFinite(budgetAmount)) throw new ApiError(400,"Please enter valid budget amount");
    if(!categories.includes(NormalizeName)) throw new ApiError(400,"Please enter a valid category listed in the drop down !")
    if (!["weekly", "monthly"].includes(period)) {
        throw new ApiError(400, "Budget period must be weekly or monthly");
    }

    let startDate;
    let endDate;
    if (startDateValue !== undefined || endDateValue !== undefined) {
        const parseDate = (value, fieldName) => {
            if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                throw new ApiError(400, `A valid ${fieldName} in YYYY-MM-DD format is required`);
            }
            const date = new Date(`${value}T00:00:00.000Z`);
            if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
                throw new ApiError(400, `A valid ${fieldName} in YYYY-MM-DD format is required`);
            }
            return date;
        };
        startDate = parseDate(startDateValue, "start date");
        endDate = parseDate(endDateValue, "end date");
        if (startDate > endDate) {
            throw new ApiError(400, "Budget start date must be before or equal to end date");
        }
    } else {
        if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
            throw new ApiError(400, "A valid budget month in YYYY-MM format is required");
        }
        const [year,monthNumber] = month.split('-').map(Number);
        startDate = new Date(Date.UTC(year,monthNumber-1,1));//* monthNumber convert the standard human month to javascript expected index(0-january,11-december)
        endDate = new Date(Date.UTC(year,monthNumber,0));//* here 0 means the last date of the previous month and that number basically shows the date in that particular month
    }

    return {
        categoryName:NormalizeName,
        amount:budgetAmount,
        period,
        startDate,
        endDate,
    }
}

export const createBudget = asyncHandler(async(req,res)=>{
    const {categoryName,amount,period,startDate,endDate} = parseInput(req.body);
    const category = await findOrCreateCategory(req.user._id,categoryName,'expense');

    //! here we are finding existing one and updating if not found then inserting the keyword upsert is used here
    //* upsert: true in MongoDB tells the database to update an existing document if a match is found, or insert a new document if no match exists. The word "upsert" is a combination of update and insert
    //* Bydefault upsert is false so if it doesn't found any document it will do nothing
    const budget = await budgetModel.findOneAndUpdate(
        {
            userId: req.user._id,
            categoryId: category._id,
            period,
            startDate,
        },
        {
            $set:{
                userId:req.user._id,
                categoryId:category._id,
                amount,
                period,
                startDate,
                endDate
            }
    },{new:true,upsert:true,runValidators:true}).populate('categoryId','name');

    return res.status(201).json(new ApiResponse(200,budget,"Budget created successfully"));
})

export const updateBudget = asyncHandler(async(req,res)=>{
    const {id} = req.params;
    if(!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(400,"Budget ID is not valid");
    // checking if budget exist
    const existedBudget = await budgetModel.findOne({userId:req.user._id,_id:id});
    if(!existedBudget) throw new ApiError(400,"Budget not found");
    const {categoryName,amount,period,startDate,endDate} = parseInput(req.body);
    const category = await findOrCreateCategory(req.user._id,categoryName,'expense');
    // checking if the new budget detail is duplicate or not
    //? .exists method is faster than the findOne as this only returns a boolean that if it exist or not returns({id} or none)
    const duplicate = await budgetModel.exists({
        userId:req.user._id,
        categoryId:category._id,
        period,
        amount,
        startDate,
        endDate
    })
    if(duplicate) throw new ApiError(400,"This Budget already exist in your account !")
    const budget = await budgetModel.findOneAndUpdate({_id:id, userId:req.user._id},
    {
        $set:{
            categoryId:category._id,
            period,
            amount,
            startDate,
            endDate
        },
    },{new:true, runValidators:true}).populate('categoryId','name');
    return res.status(200).json(new ApiResponse(200,budget,"Budget updated successfully"))
})

export const deleteBudget = asyncHandler(async(req,res)=>{
    const {id} = req.params;
    if(!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(400,"Budget ID is not valid");
    // checking if it exist or not
    const existBudget = await budgetModel.exists({_id:id,userId:req.user._id});
    if(!existBudget) throw new ApiError(400,"Budget does not exist in your account!")
    await budgetModel.findOneAndDelete({_id:id,userId:req.user._id});
    return res.status(200).json(new ApiResponse(200,"Budget deleted successfully"))
})