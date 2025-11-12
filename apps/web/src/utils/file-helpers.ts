export const getFileExtension = (fileName?: string): string => {
    if (!fileName) return '';
    return fileName.split('.').pop()?.toLowerCase() || '';
  }

export const getFileIcon = (fileName?: string): string => {
    const ext = getFileExtension(fileName);
    
    const iconMap: Record<string, string> = {
      'pdf': '📄', 'doc': '📝', 'docx': '📝', 'txt': '📄',
      'xls': '📊', 'xlsx': '📊', 'csv': '📊',
      'ppt': '📈', 'pptx': '📈',
      'zip': '🗜️', 'rar': '🗜️', '7z': '🗜️',
      'mp3': '🎵', 'wav': '🎵', 'flac': '🎵',
      'mp4': '🎥', 'avi': '🎥', 'mkv': '🎥',
      'js': '💻', 'ts': '💻', 'html': '💻', 'css': '💻', 'py': '💻', 'scss': '💻'
    };
    
    return iconMap[ext] || '📎';
  }