import { Storage } from '@google-cloud/storage';
import dotenv from 'dotenv';

dotenv.config();

let storage = null;

if (process.env.GCP_PROJECT_ID && process.env.GCP_BUCKET_NAME) {
  try {
    if (process.env.GCP_KEY_FILE) {
      storage = new Storage({
        projectId: process.env.GCP_PROJECT_ID,
        keyFilename: process.env.GCP_KEY_FILE
      });
    } else {
      // Use Application Default Credentials (ADC) for Cloud Run
      storage = new Storage({
        projectId: process.env.GCP_PROJECT_ID
      });
    }
  } catch (error) {
    console.warn('GCS initialization warning:', error.message);
  }
}

export const getBucket = () => {
  if (!storage) {
    throw new Error('GCS not configured. Set GCP_PROJECT_ID and GCP_BUCKET_NAME environment variables');
  }
  return storage.bucket(process.env.GCP_BUCKET_NAME);
};

export const uploadFile = async (file, folder = 'uploads') => {
  const bucket = getBucket();
  const timestamp = Date.now();
  const filename = `${folder}/${timestamp}-${file.originalname}`;

  const file_obj = bucket.file(filename);

  await file_obj.save(file.buffer);

  const [url] = await file_obj.getSignedUrl({
    version: 'v4',
    action: 'read',
    expires: Date.now() + 365 * 24 * 60 * 60 * 1000 // 1 year
  });

  return {
    filename: file.originalname,
    url,
    path: filename,
    size: file.size
  };
};

export const deleteFile = async (path) => {
  const bucket = getBucket();
  await bucket.file(path).delete();
};

export const isGcsConfigured = () => {
  return storage !== null;
};
