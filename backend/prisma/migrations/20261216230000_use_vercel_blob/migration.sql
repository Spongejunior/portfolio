-- Files are stored in Vercel Blob instead of Cloudinary. No file was ever stored in Cloudinary.
ALTER TYPE "StorageProvider" RENAME VALUE 'CLOUDINARY' TO 'BLOB';
