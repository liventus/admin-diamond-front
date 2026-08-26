import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, updateDoc } from 'firebase/firestore'
import { deleteObject, getDownloadURL, listAll, ref, uploadBytes, uploadBytesResumable } from 'firebase/storage'
import type { Video, VideoLevel } from '../../domain/entities/Video'
import type { IVideoRepository, VideoInput } from '../../domain/repositories/IVideoRepository'
import { db, storage } from '../firebase/firebaseClient'

const LEVELS: VideoLevel[] = ['principiante', 'intermedio', 'avanzado']

function isVideoLevel(value: unknown): value is VideoLevel {
  return typeof value === 'string' && (LEVELS as string[]).includes(value)
}

function toVideo(id: string, data: Record<string, unknown>): Video {
  return {
    id,
    title: typeof data.title === 'string' ? data.title : '',
    description: typeof data.description === 'string' ? data.description : '',
    category: typeof data.category === 'string' ? data.category : '',
    level: isVideoLevel(data.level) ? data.level : 'principiante',
    thumbnailUrl: typeof data.thumbnailUrl === 'string' ? data.thumbnailUrl : '',
    storagePath: typeof data.storagePath === 'string' ? data.storagePath : '',
    videoUrl: typeof data.videoUrl === 'string' ? data.videoUrl : '',
    durationLabel: typeof data.durationLabel === 'string' ? data.durationLabel : '',
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
  }
}

/** Carpeta en Storage donde vive un video y su miniatura: `videos/{id}`. */
function folderOf(storagePath: string): string {
  return storagePath.split('/').slice(0, -1).join('/')
}

/**
 * Videos reales: metadata en Firestore (colección `videos`) + archivo de
 * video y miniatura en Firebase Storage bajo `videos/{id}/` (ver
 * `uploadVideoFile`/`uploadThumbnail` más abajo). Ver firestore.rules /
 * storage.rules en la raíz del monorepo: cualquier usuario logueado puede
 * leer, solo admin/editor puede escribir.
 */
export class VideoRepositoryFirebase implements IVideoRepository {
  private col = collection(db, 'videos')

  async list(): Promise<Video[]> {
    const snap = await getDocs(query(this.col, orderBy('createdAt', 'desc')))
    return snap.docs.map((d) => toVideo(d.id, d.data()))
  }

  async getById(id: string): Promise<Video | null> {
    const snap = await getDoc(doc(db, 'videos', id))
    return snap.exists() ? toVideo(snap.id, snap.data()) : null
  }

  async create(input: VideoInput): Promise<Video> {
    const createdAt = new Date().toISOString()
    const ref = await addDoc(this.col, { ...input, createdAt })
    return { ...input, id: ref.id, createdAt }
  }

  async update(id: string, input: Partial<VideoInput>): Promise<Video> {
    const docRef = doc(db, 'videos', id)
    await updateDoc(docRef, input)
    const snap = await getDoc(docRef)
    if (!snap.exists()) throw new Error('Video no encontrado.')
    return toVideo(snap.id, snap.data())
  }

  async remove(id: string): Promise<void> {
    const docRef = doc(db, 'videos', id)
    const snap = await getDoc(docRef)
    const storagePath = snap.exists() ? (snap.data().storagePath as string | undefined) : undefined
    await deleteDoc(docRef)
    // El doc ya se borró igual aunque esto falle; los archivos huérfanos no
    // rompen nada, solo ocupan espacio.
    if (storagePath) await deleteVideoFolder(storagePath)
  }
}

export const videoRepository = new VideoRepositoryFirebase()

export interface VideoUploadResult {
  id: string
  storagePath: string
  videoUrl: string
}

/**
 * Borra la carpeta completa de un video en Storage (el archivo de video +
 * su miniatura), ej. al reemplazarlo o al eliminar el video.
 */
export async function deleteVideoFolder(storagePath: string): Promise<void> {
  try {
    const { items } = await listAll(ref(storage, folderOf(storagePath)))
    await Promise.all(items.map((item) => deleteObject(item)))
  } catch (err) {
    console.warn('[videos] no se pudo borrar la carpeta en Storage', err)
  }
}

/**
 * Sube un archivo de video a Firebase Storage (`videos/{id}/{nombre}`) y
 * devuelve su ID (para agrupar la miniatura en la misma carpeta), ruta y
 * URL de descarga. `onProgress` recibe el avance (0-100) para pintar una barra.
 */
export function uploadVideoFile(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<VideoUploadResult> {
  const id = crypto.randomUUID()
  const storagePath = `videos/${id}/${file.name}`
  const task = uploadBytesResumable(ref(storage, storagePath), file)

  return new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (snapshot) => {
        onProgress?.(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100))
      },
      (err) => reject(err),
      () => {
        getDownloadURL(task.snapshot.ref)
          .then((videoUrl) => resolve({ id, storagePath, videoUrl }))
          .catch(reject)
      },
    )
  })
}

/**
 * Sube la miniatura (frame capturado del video en el navegador, ver
 * `shared/utils/videoMetadata.ts`) a `videos/{id}/thumbnail.jpg` y
 * devuelve su URL de descarga.
 */
export async function uploadThumbnail(blob: Blob, id: string): Promise<string> {
  const storagePath = `videos/${id}/thumbnail.jpg`
  await uploadBytes(ref(storage, storagePath), blob, { contentType: 'image/jpeg' })
  return getDownloadURL(ref(storage, storagePath))
}
