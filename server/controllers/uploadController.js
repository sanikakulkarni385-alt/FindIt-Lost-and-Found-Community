const cloudinary = require("../config/cloudinary");

// Upload Image to Cloudinary
const uploadImage = async (req, res) => {
    try {
        console.log("Uploaded Files:", req.files);

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                message: "Please select an image to upload."
            });
        }

        const file = req.files[0];

        const uploadResult = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: "FindIt",
                    resource_type: "image"
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(result);
                    }
                }
            );

            stream.end(file.buffer);
        });

        res.status(200).json({
            message: "Image uploaded successfully!",
            imageUrl: uploadResult.secure_url,
            publicId: uploadResult.public_id
        });

    } catch (error) {
        console.log("Upload Error:", error.message);

        res.status(500).json({
            message: "Image upload failed.",
            error: error.message
        });
    }
};

module.exports = {
    uploadImage
};