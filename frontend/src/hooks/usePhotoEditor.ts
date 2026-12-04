import { useCallback, useEffect, useRef, useState } from 'react'
import type { Area, Point } from 'react-easy-crop'
import type { Background, Format, PixelCrop } from '../types/photo'
import { exportPhoto } from '../lib/imageProcessing'
import { generateStudioPhoto, type StudioModel, type OutfitChoice } from '../lib/cloudflarePhoto'
import { enhancePhotoInPython, verifyFaceInPython } from '../lib/pythonPhoto'
import { clearGenerated, loadPhoto, savePhoto } from '../lib/photoSession'
import { detectPrimaryFace } from '../lib/faceDetection'
import { useGenerationQuota } from './useGenerationQuota'
import { usePhotoExport } from './usePhotoExport'

export function usePhotoEditor({ imageUrl, fileName, onError }: { imageUrl: string; fileName: string; onError: (message: string) => void }) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [background, setBackground] = useState<Background>('white')
  const [outfit, setOutfit] = useState<OutfitChoice>('male')
  const [format, setFormat] = useState<Format>('png')
  const [pixels, setPixels] = useState<PixelCrop | null>(null)
  const [cloudBusy, setCloudBusy] = useState(false)
  const [studioModel, setStudioModel] = useState<StudioModel>('klein')
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null)
  const generatedRef = useRef<string | null>(null)
  const newPhotoInputRef = useRef<HTMLInputElement>(null)
  const enhancement = 0
  const [status, setStatus] = useState('')
  const [notice, setNotice] = useState('')
  const [activeTab, setActiveTab] = useState<'generate' | 'export'>('generate')
  const { quota, quotaError, quotaLoading, refreshQuota } = useGenerationQuota()
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const turnstileKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || ''
  const [preview, setPreview] = useState<string | null>(null)
  const source = generatedUrl ?? imageUrl
  const { busy, pdfBusy, modal, setModal, modalPdfUrl, modalImageUrl, modalBusy, openPreview, handleDownload, handlePdf } = usePhotoExport({ source, pixels, background, format, enhancement, fileName, onError, setNotice })

  useEffect(() => () => {
    if (generatedRef.current) URL.revokeObjectURL(generatedRef.current)
  }, [])


  useEffect(() => {
    let active = true
    loadPhoto('generated').then(saved => {
      if (!active || !saved) return
      const url = URL.createObjectURL(saved.blob)
      if (generatedRef.current) URL.revokeObjectURL(generatedRef.current)
      generatedRef.current = url
      setGeneratedUrl(url)
      setNotice('Your last generated portrait was restored after a page reload.')
    }).catch(error => console.warn('Could not restore generated portrait:', error))
    return () => { active = false }
  }, [])

  const updateToken = useCallback((value: string) => setTurnstileToken(value), [])
  const onCropComplete = useCallback((_area: Area, croppedPixels: Area) => setPixels(croppedPixels), [])
  const resetCrop = () => {
    setCrop({ x: 0, y: 0 })
    setZoom(1)
    setNotice('Crop reset. You can reposition the image manually.')
  }

  useEffect(() => {
    let disposed = false
    let objectUrl: string | null = null
    setPreview(null)
    if (pixels) {
      exportPhoto(source, pixels, background, 'png', enhancement)
        .then((blob) => {
          objectUrl = URL.createObjectURL(blob)
          if (!disposed) setPreview(objectUrl)
          else URL.revokeObjectURL(objectUrl)
        })
        .catch(() => { if (!disposed) setPreview(null) })
    }
    return () => {
      disposed = true
      if (objectUrl && preview !== objectUrl) URL.revokeObjectURL(objectUrl)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, pixels?.x, pixels?.y, pixels?.width, pixels?.height, background, enhancement])

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  async function handleCloudflareGenerate() {
    try {
      setCloudBusy(true)
      setStatus('Checking the uploaded photo…')
      setNotice('')
      onError('')

      // Require at least one visible face in the uploaded image before running any AI generation.
      // This avoids wasting quota on logos, objects, or photos where no person is present.
      let detectedFace
      try {
        detectedFace = await detectPrimaryFace(imageUrl)
      } catch (browserError) {
        console.warn('Browser face verification unavailable. Trying CPU verification on Python backend:', browserError)
        setStatus('Checking the face with the Python backend…')
        try {
          detectedFace = await verifyFaceInPython(imageUrl)
        } catch (serverError) {
          const detail = serverError instanceof Error ? serverError.message : String(serverError)
          throw new Error(`Face verification was unavailable in this browser and on the Python backend. ${detail} No AI generation was used.`)
        }
      }
      if (!detectedFace) {
        throw new Error('No face detected. Please use a clear, front-facing photo with good lighting and no objects covering the face. AI generation was not started.')
      }

      setStatus('Preparing your photo with Python…')

      // The Cloudflare client detects the face internally and frames the reference.
      // The preview crop stays editable for exports, without a separate Align button.
      let preparationBlob: Blob | null = null
      let usedPython = false
      try {
        preparationBlob = await enhancePhotoInPython(imageUrl, 0.6)
        usedPython = true
      } catch (error) {
        console.warn('Python enhancement unavailable before Cloudflare generation:', error)
      }

      setStatus(usedPython ? 'Python enhancement done. Sending to Cloudflare…' : 'Sending your photo to Cloudflare…')
      const blob = await generateStudioPhoto(preparationBlob ?? imageUrl, studioModel, turnstileToken, outfit, detectedFace)
      const url = URL.createObjectURL(blob)
      if (generatedRef.current) URL.revokeObjectURL(generatedRef.current)
      generatedRef.current = url
      setGeneratedUrl(url)
      setBackground('white')
      void savePhoto('generated', blob, 'idframe-generated.png').catch(error => console.warn('Generated photo could not be saved:', error))
      setPixels(null)
      setCrop({ x: 0, y: 0 })
      setZoom(1)
      setActiveTab('export')
      setNotice(`${usedPython ? 'Python enhancement + ' : ''}${outfit === 'female' ? 'Women’s blazer' : 'Men’s suit'} via ${studioModel === 'dev' ? 'FLUX.2 Dev' : 'FLUX.2 Klein 4B'} finished your portrait. Compare the face with your original before downloading; generated results may change facial features.`)
    } catch (error) {
      onError(error instanceof Error ? error.message : 'AI generation failed.')
    } finally {
      setCloudBusy(false)
      setStatus('')
      setTurnstileToken('')
      setTurnstileReset(v => v + 1)
      refreshQuota()
    }
  }

  const restoreOriginal = () => { setGeneratedUrl(null); setPixels(null); setBackground('white'); void clearGenerated().catch(console.warn); setNotice('Original photo restored.') }
  return { crop, setCrop, zoom, setZoom, outfit, setOutfit, format, setFormat, pixels, busy, cloudBusy, studioModel, setStudioModel, generatedUrl, newPhotoInputRef, status, notice, activeTab, setActiveTab, quota, quotaError, quotaLoading, turnstileToken, turnstileReset, pdfBusy, modal, setModal, modalPdfUrl, modalImageUrl, modalBusy, turnstileKey, preview, source, updateToken, refreshQuota, onCropComplete, resetCrop, openPreview, handleCloudflareGenerate, handleDownload, handlePdf, restoreOriginal }
}
