import { afterEach, describe, expect, test, vi } from 'vitest'
import { prepareImage } from './prepare'

const fakeBitmap = { width: 800, height: 600, close: vi.fn() }

function stubCanvas() {
  const context = { drawImage: vi.fn() }
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => context,
    toBlob: (cb: (b: Blob | null) => void) => cb(new Blob(['jpeg'], { type: 'image/jpeg' })),
  }
  vi.spyOn(document, 'createElement').mockReturnValue(canvas as never)
  return canvas
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('prepareImage', () => {
  test('asks the browser to apply the EXIF orientation', async () => {
    const create = vi.fn(async () => fakeBitmap)
    vi.stubGlobal('createImageBitmap', create)
    stubCanvas()
    await prepareImage(new Blob(['x']))
    expect(create).toHaveBeenCalledWith(expect.anything(), { imageOrientation: 'from-image' })
  })

  test('falls back to a plain decode when the browser rejects the orientation option', async () => {
    const create = vi.fn(async (_file: Blob, options?: unknown) => {
      if (options) throw new TypeError('imageOrientation: invalid enum value')
      return fakeBitmap
    })
    vi.stubGlobal('createImageBitmap', create)
    stubCanvas()
    const blob = await prepareImage(new Blob(['x']))
    expect(blob.type).toBe('image/jpeg')
    expect(create).toHaveBeenCalledTimes(2)
  })

  test('a file that is not an image gives the generic error', async () => {
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(async () => {
        throw new Error('The source image could not be decoded')
      }),
    )
    await expect(prepareImage(new Blob(['x']))).rejects.toMatchObject({ kind: 'other' })
  })
})
