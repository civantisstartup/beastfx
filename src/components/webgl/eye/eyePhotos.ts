import irisAsset from "@/assets/eye-iris.webp.asset.json";
import skinAsset from "@/assets/eye-skin.webp.asset.json";

/** The two photographs the eye is built from: an unwrapped iris and a tile of scales. Both greyscale. */
export const EYE_PHOTO_URLS = [irisAsset.url, skinAsset.url] as const;

export type EyePhotos = { iris: HTMLImageElement; skin: HTMLImageElement };

let ready: EyePhotos | null = null;
let pending: Promise<EyePhotos | null> | null = null;

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Eye photo: ${src}`));
    img.src = src;
  });

/** The photographs if they are already here. */
export const eyePhotosNow = () => ready;

/** Loads both once for every eye on the page. Resolves to null when they cannot be had: the eye keeps its drawn textures. */
export function loadEyePhotos(): Promise<EyePhotos | null> {
  pending ??= Promise.all([load(irisAsset.url), load(skinAsset.url)])
    .then(([iris, skin]) => (ready = { iris, skin }))
    .catch(() => null);
  return pending;
}
