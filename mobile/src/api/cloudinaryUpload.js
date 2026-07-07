// TODO: Replace with your machine's actual local IP address (found via `hostname -I` on Linux)
const BACKEND_URL = 'http://192.168.18.125:5000/api';

export const uploadToCloudinary = async (file, onProgress) => {
  return new Promise(async (resolve, reject) => {
    try {
      // 1. Fetch signature from backend
      const response = await fetch(`${BACKEND_URL}/cloudinary/signature`);
      if (!response.ok) {
        throw new Error('Failed to fetch Cloudinary signature from backend');
      }

      const { timestamp, signature, apiKey, cloudName } = await response.json();

      // 2. Prepare FormData
      const formData = new FormData();
      formData.append('file', {
        uri: file.uri,
        type: file.mimeType || 'application/octet-stream',
        name: file.name,
      });
      formData.append('api_key', apiKey);
      formData.append('timestamp', timestamp);
      formData.append('signature', signature);

      // 3. Setup XMLHttpRequest for upload progress
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const cloudinaryResponse = JSON.parse(xhr.responseText);

          // 4. Return formatted data
          resolve({
            url: cloudinaryResponse.secure_url,
            fileType: cloudinaryResponse.resource_type, // "image", "video", or "raw"
            fileName: file.name,
            fileSize: cloudinaryResponse.bytes,
          });
        } else {
          console.error('Cloudinary upload error:', xhr.responseText);
          reject(new Error(`Upload failed with status: ${xhr.status}`));
        }
      };

      xhr.onerror = () => {
        reject(new Error('Network request failed during Cloudinary upload'));
      };

      xhr.send(formData);

    } catch (err) {
      reject(err);
    }
  });
};
