import express from 'express'
import { isLogedIn } from '../middlewares/auth.middleware.js'
import {createBudget,updateBudget,deleteBudget} from '../controllers/budget.controller.js'
const router = express.Router();

router.route('/createBudget').post(isLogedIn,createBudget);
router.route('/updateBudget/:id').patch(isLogedIn,updateBudget);
router.route('/deleteBudget/:id').delete(isLogedIn,deleteBudget);

export default router