import { useState } from 'react'
import { supabase } from '../utils/supabase'

const MAX_EDGE = 1920
const JPEG_QUALITY = 0.85

async function resizeImage(file) {
  if (!file.type.startsWith('image/')) return file

  const dataUrl = await new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = reject
    r.readAsDataURL(file)
  })

  const img = await new Promise((resolve, reject) => {
    const i = new Image()
    i.onload = () => resolve(i)
    i.onerror = reject
    i.src = dataUrl
  })

  const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height))
  if (scale === 1 && file.size < 2_000_000) return file

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * scale)
  canvas.height = Math.round(img.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY)
  )

  return new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' })
}

export function useStorage(bucket = 'evidence') {
  const [progress, setProgress] = useState(null) // { uploaded, total }

  async function uploadFiles(files, folder) {
    if (!supabase) throw new Error('Storage not configured')
    const paths = []
    setProgress({ uploaded: 0, total: files.length })

    for (let i = 0; i < files.length; i++) {
      const processed = await resizeImage(files[i])
      // prefix with timestamp + index to avoid collisions on same-named files
      const safeName = processed.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const key = `${folder}/${Date.now()}_${i}_${safeName}`

      const { error } = await supabase.storage
        .from(bucket)
        .upload(key, processed, { upsert: false, contentType: processed.type })

      if (error) {
        setProgress(null)
        throw new Error(`Upload failed for ${files[i].name}: ${error.message}`)
      }
      paths.push(key)
      setProgress({ uploaded: i + 1, total: files.length })
    }

    setProgress(null)
    return paths
  }

  async function signedUrls(paths, expiresInSec = 60 * 60) {
    if (!supabase || !paths?.length) return []
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrls(paths, expiresInSec)
    if (error) throw error
    return data.map((d) => d.signedUrl)
  }

  return { uploadFiles, signedUrls, progress, resizeImage }
}
