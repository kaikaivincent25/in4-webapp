export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024

export function validateFiles(files, allowedTypes) {
  const fileList = Array.from(files || [])
  if (fileList.some((file) => !allowedTypes.includes(file.type))) return 'Choose a supported file type.'
  if (fileList.some((file) => file.size > MAX_UPLOAD_BYTES)) return 'Each file must be smaller than 10 MB.'
  return ''
}
