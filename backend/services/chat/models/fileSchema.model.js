import mongoose from "mongoose";

const fileSchema = new mongoose.Schema({
    name: {
        type: String,
    },
    content: {
        type: String,
    },
}, {
    timestamps: true
});

const File = mongoose.model("File", fileSchema);

export default File;