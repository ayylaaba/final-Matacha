import express from "express";
import { Research } from "../controllers/research.js"

const router = express.Router();

router.get('/', Research);

export default router;