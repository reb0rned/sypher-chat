export function isBlacklisted(file: File) {
    let error = ``

    if (file.type === '' && file.size === 0) {
        return `Folders are not allowed: "${file.name}"`;
    }
    
    if (file.webkitRelativePath && file.webkitRelativePath.includes('/')) {
        return `Folders are not allowed: "${file.name}"`;
    }

    if (
        file.name.toLowerCase().endsWith('.zip')
        || file.name.toLowerCase().endsWith('.tar')
        || file.name.toLowerCase().endsWith('.7z')
    ) {
        error = `ZIP files are not allowed: "${file.name}"`
    }

    if (file.size > 10 * 1024 * 1024) { // 10 mb
        error = `File "${file.name}" is too big (max 10MB)`
    }

    return error
}