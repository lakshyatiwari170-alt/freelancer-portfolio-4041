import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

const MAX_FIRESTORE_DATA_URL_LENGTH = 760_000;

async function compressImageToDataUrl(file: File, maxDimension: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('The selected file is not a valid image.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas rendering context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const qualities = [0.84, 0.72, 0.58];
        for (const q of qualities) {
          const webpDataUrl = canvas.toDataURL('image/webp', q);
          const candidate = webpDataUrl.startsWith('data:image/webp')
            ? webpDataUrl
            : canvas.toDataURL('image/jpeg', q);
          if (candidate.length <= MAX_FIRESTORE_DATA_URL_LENGTH) {
            resolve(candidate);
            return;
          }
        }

        // Fallback smaller resize if image is extremely detailed
        const scale = 0.65;
        canvas.width = Math.max(1, Math.round(canvas.width * scale));
        canvas.height = Math.max(1, Math.round(canvas.height * scale));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const fallback = canvas.toDataURL('image/jpeg', 0.65);
        if (fallback.length <= MAX_FIRESTORE_DATA_URL_LENGTH) {
          resolve(fallback);
          return;
        }
        reject(new Error('Compressed image is still too large. Please pick a smaller image.'));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function generateMediaId(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `media_${Date.now()}_${hex}`;
}

export async function uploadPortfolioImage(
  file: File,
  kind: 'avatar' | 'project'
): Promise<{ url: string }> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in before uploading portfolio images.');
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a PNG, JPEG, or WebP image file.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Image file must be smaller than 10MB.');
  }

  const maxDimension = kind === 'avatar' ? 512 : 1080;
  const compressedDataUrl = await compressImageToDataUrl(file, maxDimension);

  const mediaId = generateMediaId();
  const path = `media/${mediaId}`;

  try {
    await setDoc(doc(db, 'media', mediaId), {
      ownerId: currentUser.uid,
      kind,
      dataUrl: compressedDataUrl,
      createdAt: serverTimestamp(),
    });
    return { url: `fc-media://${mediaId}` };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
