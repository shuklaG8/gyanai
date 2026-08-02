import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDir = path.resolve("./temp");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir,
        {
            recursive: true
        });
}

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, uploadDir);
    },
    filename(req, file, cb) {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image/") || file.mimetype === "application/pdf") {
        cb(null, true);
    } else {
        cb(new Error("Invalid file type. Only images and PDF are allowed."), false);
    }
}

export const upload = multer({ storage, fileFilter, limits: { fileSize: 20 * 1024 * 1024 } }); // 20MB limit