import mongoose from "mongoose";

const artifactSchema = new mongoose.Schema({
    id: {
        type: Number,
    },
    type: {
        type: String,
    },
    title: {
        type: String,
    },
    files: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "File"
    }]
}, {
    timestamps: true
});

const Artifact = mongoose.model("Artifact", artifactSchema);
export default Artifact;