import multer from "multer"
import crypto from "crypto"
import path from "path"
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Adjust this path according to your actual folder structure
const tempDir = path.resolve(__dirname, "../public/temp");

// if does not exist then create it
fs.mkdirSync(tempDir, { recursive: true });

const storage = multer.diskStorage({
    destination: function(req,file,cb){
        cb(null,tempDir)
    },
    filename: function(req,file,cb){
    crypto.randomBytes(16, function (err, raw) {
        if (err) return cb(err)
        cb(null, file.fieldname + '-' + raw.toString('hex') + path.extname(file.originalname))
    })
    }
})

export const upload = multer({ storage: storage })