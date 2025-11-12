import { MessageType } from "@chat/shared-types";

export const getFileType = (fileMeta) => {
  let type: MessageType = 'file';

  if (fileMeta.mimetype?.startsWith('image/') || fileMeta.filename?.match(/\.(jpg|jpeg|png|gif)$/i)) {
      type = 'image';
  } else if (fileMeta.mimetype?.startsWith('video/') || fileMeta.filename?.match(/\.(mp4|mov|webm)$/i)) {
      type = 'video';
  }
  
  return type;
}