const { v2: cloudinary } = require("cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});
if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    console.error("Cloudinary credentials are required");
}
console.log("Cloudinary cloud:", process.env.CLOUDINARY_CLOUD_NAME);
console.log("Cloudinary API key loaded:", !!process.env.CLOUDINARY_API_KEY);
console.log("Cloudinary API secret loaded:", !!process.env.CLOUDINARY_API_SECRET);




cloudinary.api.ping()
  .then((result) => {
    console.log("CLOUDINARY CONNECTION:", result);
  })
  .catch((error) => {
    console.error("CLOUDINARY CONNECTION ERROR:", error);
  });

module.exports = cloudinary;