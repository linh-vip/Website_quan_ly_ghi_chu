import imageCompression from 'browser-image-compression';

/**
 * Nén file ảnh sang định dạng WebP trước khi upload để giảm dung lượng và tăng tốc độ truyền tải.
 * Nếu file không phải ảnh hoặc quá trình nén gặp lỗi, trả về file gốc để không gián đoạn luồng gửi.
 */
export async function compressImage(file) {
  if (!file || !file.type?.startsWith('image/')) {
    return file;
  }

  try {
    const compressedBlob = await imageCompression(file, {
      maxSizeMB: 0.3,
      maxWidthOrHeight: 1600,
      useWebWorker: true,
      fileType: 'image/webp',
    });

    const lastDotIndex = file.name.lastIndexOf('.');
    const fileNameWithoutExt =
      lastDotIndex > 0 ? file.name.slice(0, lastDotIndex) : file.name;

    return new File([compressedBlob], `${fileNameWithoutExt}.webp`, {
      type: 'image/webp',
    });
  } catch {
    return file;
  }
}
