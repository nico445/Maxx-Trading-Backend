import { v2 as cloudinary, UploadApiResponse } from "cloudinary";
import multer from "multer";
import config from "../config/config.js";
import path from "path";
// Multer configuration to store files in memory
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Middleware to upload a single profile picture or document
export const uploadSingleImage = upload.single("image");

// Middleware to upload multiple files (e.g., media files)
export const uploadFiles = upload.array("media");

// Cloudinary configuration with environment variables
cloudinary.config({
  cloud_name: config.cludinary.cloud_name,
  api_key: config.cludinary.apy_key,
  api_secret: config.cludinary.secret_key,
  secure: true,
});

// Function to upload a profile picture to Cloudinary
export async function uploadSingle(
  buffer: Buffer, // Buffer of the file to be uploaded
  type: string, // User identifier
  id: number,
  filename: string, // Name of the file to be saved in Cloudinary
  mimetype: string
): Promise<UploadApiResponse> {
  const folder = `Maxx/${type}/${id}/`;
  return await uploadFile(buffer, filename, folder, mimetype);
}

// Function to upload media files related to a services media
export async function uploadMedia(
  buffer: Buffer, // Buffer of the file to be uploaded
  name: string, // User identifier
  filename: string, // Name of the file to be saved in Cloudinary
  mimetype: string
): Promise<UploadApiResponse> {
  const folder = `maxx/Channels/${name}/`;
  return await uploadFile(buffer, filename, folder, mimetype);
}

// Function to delete all content (files and folder) of a specific user
export async function deleteFolder(type: string, name: string): Promise<void> {
  const folder = `maxx/${type}/${name}/`;
  await cloudinary.api.delete_resources_by_prefix(folder); // Delete all files in the user's folder
  await cloudinary.api.delete_folder(folder); // Delete the user's folder
}

// Function to delete content (files and folder) of a services media
export async function deleteMediaContent(
  userId: string // User identifier
): Promise<void> {
  const folder = `WeGo/functionalities/users/${userId}/Services/media/`;
  await cloudinary.api.delete_resources_by_prefix(folder); // Delete all files under this Gudplan's folder
  await cloudinary.api.delete_folder(folder); // Delete the Gudplan's folder
}

// Function to upload a file to Cloudinary from memory buffer
export async function uploadFile(
  buffer: Buffer,
  filename: string,
  folder: string,
  mimetype: string
): Promise<UploadApiResponse> {
  const resourceType = mimetype.startsWith("video/")
    ? "video"
    : mimetype.startsWith("audio/")
    ? "video" // Cloudinary trata audio como video
    : "image";

  const cleanFilename = path.parse(filename).name;
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: cleanFilename,
        resource_type: resourceType, // Automático según MIME
      },
      (error, result) => {
        if (error) reject(error);
        else if (result) resolve(result);
        else reject(new Error("Upload result is undefined"));
      }
    );

    uploadStream.end(buffer);
  });
}

export const rollbackFileUpload = async (
  error: any,
  publicId: string | null
) => {
  if (publicId) {
    await deleteFile(publicId);
  }
};

// Function to delete a specific file from Cloudinary using its ID
export async function deleteFile(cloudinary_id: string): Promise<void> {
  return await cloudinary.uploader.destroy(cloudinary_id); // Delete the file by its Cloudinary ID
}

export default cloudinary;
