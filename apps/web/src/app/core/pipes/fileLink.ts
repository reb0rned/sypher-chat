import { Pipe, PipeTransform } from "@angular/core";
import { environment } from '../../../environments/environment'

type fileType = 'view' | 'download'

@Pipe({
  name: 'fileLink'
})
export class FileLinkPipe implements PipeTransform {
  transform(fileId: string | undefined, type: fileType = 'view') {
    if (!fileId) return;

    return type === 'view' 
    ? `${environment.BACKEND_URL}/api/files/view/${fileId}` 
    : `${environment.BACKEND_URL}/api/files/${fileId}` 
  }
}