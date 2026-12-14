/** Баннер, барааны видеонд хангалттай: 720p */
const MAX_SIDE = 1280
const VIDEO_BITRATE = 2_500_000
const AUDIO_BITRATE = 128_000
/** Үүнээс бага урсгалтай, жижиг хэмжээтэй MP4-ийг дахин шахвал зөвхөн чанар муудна */
const GOOD_ENOUGH_BITRATE = 3_500_000
/** Утасны slow-motion (120–240fps) бичлэгийг энгийн кадрын хурдтай болгоно: 7 дахин бага файл */
const MAX_FRAME_RATE = 61
const SLOW_MOTION_FRAME_RATE = 30

/**
 * Видеог браузер дотор 720p MP4 (H.264) болгож багасгана. Workers дээр видео боловсруулах
 * боломжгүй тул admin-ы компьютер дээр хийнэ. iPhone-ы MOV (HEVC) ч бүх браузерт тоглох MP4 болно.
 * Аль хэдийн жижиг эсвэл жижгэрэхгүй бол эх файлыг буцаана; хөрвүүлж чадахгүй бол алдаа шидэнэ.
 *
 * mediabunny зөвхөн видео сонгосон үед ачаалагдана (admin-ы бусад хуудсыг удаашруулахгүй).
 */
export async function shrinkVideo(
  file: File,
  onProgress: (progress: number) => void,
): Promise<File> {
  if (typeof VideoEncoder === 'undefined') throw new Error('WebCodecs дэмжигдэхгүй')

  const {
    ALL_FORMATS,
    BlobSource,
    BufferTarget,
    Conversion,
    Input,
    Mp4OutputFormat,
    Output,
    Quality,
  } = await import('mediabunny')
  const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) })

  try {
    const track = await input.getPrimaryVideoTrack()
    if (!track) throw new Error('Видео бичлэг олдсонгүй')

    const { displayWidth, displayHeight } = track
    const scale = Math.min(1, MAX_SIDE / Math.max(displayWidth, displayHeight))
    const bitrate = (file.size * 8) / (await input.computeDuration())
    const { averagePacketRate } = await track.computePacketStats(120)
    const isSlowMotion = averagePacketRate > MAX_FRAME_RATE
    if (
      scale === 1 &&
      !isSlowMotion &&
      bitrate <= GOOD_ENOUGH_BITRATE &&
      track.codec === 'avc' &&
      file.type === 'video/mp4'
    ) {
      return file
    }

    const target = new BufferTarget()
    const conversion = await Conversion.init({
      input,
      output: new Output({ format: new Mp4OutputFormat(), target }),
      tracks: 'primary',
      video: {
        codec: 'avc',
        // H.264 тэгш тоон хэмжээ шаарддаг
        width: Math.round((displayWidth * scale) / 2) * 2,
        height: Math.round((displayHeight * scale) / 2) * 2,
        fit: 'fill',
        frameRate: isSlowMotion ? SLOW_MOTION_FRAME_RATE : undefined,
        quality: new Quality({ bitrate: VIDEO_BITRATE }),
        forceTranscode: true,
      },
      audio: { codec: 'aac', quality: new Quality({ bitrate: AUDIO_BITRATE }) },
      // Гар утасны видеонд байршил (GPS) байдаг: нийтийн файлд үлдээхгүй
      tags: {},
      showWarnings: false,
    })
    // Дуу эсвэл дүрсийг хөрвүүлж чадахгүй бол дутуу видео гаргахгүй
    if (!conversion.isValid || conversion.discardedTracks.length > 0) {
      throw new Error('Видеоны формат дэмжигдэхгүй')
    }

    conversion.onProgress = onProgress
    await conversion.execute()
    if (!target.buffer || target.buffer.byteLength >= file.size) return file

    return new File([target.buffer], `${file.name.replace(/\.[^.]+$/, '')}.mp4`, {
      type: 'video/mp4',
    })
  } finally {
    input.dispose()
  }
}
