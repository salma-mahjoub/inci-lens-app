import { ServiceError } from '../service/errors'
import { fitWithin, MAX_SIDE } from './fit'

const QUALITY = 0.85

/** Decodes with the EXIF rotation applied; browsers that reject the option decode plainly. */
async function decode(file: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch (error) {
    if (!(error instanceof TypeError)) throw error
    return createImageBitmap(file)
  }
}

/**
 * The photo as an upright JPEG of at most 1600 px on the longest side.
 * `imageOrientation: 'from-image'` applies the EXIF rotation, so phone photos are not sideways.
 */
export async function prepareImage(file: Blob): Promise<Blob> {
  let bitmap: ImageBitmap
  try {
    bitmap = await decode(file)
  } catch {
    throw new ServiceError('other', 'The file could not be read as an image')
  }
  try {
    const { width, height } = fitWithin(bitmap.width, bitmap.height, MAX_SIDE)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) throw new ServiceError('other', 'Canvas is not available')
    context.drawImage(bitmap, 0, 0, width, height)
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', QUALITY),
    )
    if (!blob) throw new ServiceError('other', 'The photo could not be prepared')
    return blob
  } finally {
    bitmap.close()
  }
}
