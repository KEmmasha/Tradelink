const cloudinary = require("../config/cloudinary");


const uploadDocument = (file) => {
  return new Promise((resolve, reject) => {
    const resourceType = file.mimetype.startsWith("image/")
      ? "image"
      : "raw";

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "tradelink/verification",
        resource_type: resourceType,
        timeout: 120000,
      },
      (error, result) => {
        if (error) {
          console.error("CLOUDINARY DOCUMENT UPLOAD ERROR:", error);
          return reject(error);
        }

        console.log("DOCUMENT UPLOADED:", result.public_id);

        resolve({
          publicId: result.public_id,
          resourceType: result.resource_type,
          url: result.secure_url,
        });
      }
    );

    uploadStream.on("error", (error) => {
      console.error("CLOUDINARY STREAM ERROR:", error);
      reject(error);
    });

    uploadStream.end(file.buffer);
  });
};
const uploadProfilePhoto = (file) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "tradelink/profile-photos",
        resource_type: "image",
        timeout: 120000,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          publicId: result.public_id,
          resourceType: result.resource_type,
          url: result.secure_url,
        });
      }
    );

    uploadStream.on("error", (error) => {
      reject(error);
    });

    uploadStream.end(file.buffer);
  });
};

module.exports = {
  uploadDocument,
  uploadProfilePhoto,
};