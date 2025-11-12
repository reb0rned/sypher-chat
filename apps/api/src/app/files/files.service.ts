import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { GridFSBucket, ObjectId } from 'mongodb';
import { Readable } from 'stream';
import { lookup } from 'mime-types';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class FilesService {
  private bucket: GridFSBucket;

  constructor(
    @InjectConnection() private readonly connection: Connection,
    private readonly logger: PinoLogger
  ) {
    this.logger.setContext(FilesService.name);
    this.bucket = new GridFSBucket(this.connection.db as unknown as import('mongodb').Db, { bucketName: 'uploads' });
  }

  async uploadFile(file: Express.Multer.File, chatId: string, senderId: string) {
    this.logger.info({ filename: file.originalname, chatId, senderId }, 'Uploading file');

    const uploadStream = this.bucket.openUploadStream(file.originalname, {
      contentType: file.mimetype,
      metadata: { chatId, senderId },
    });

    const bufferStream = new Readable();
    bufferStream.push(file.buffer);
    bufferStream.push(null);

    await new Promise((resolve, reject) => {
      bufferStream.pipe(uploadStream)
        .on('error', (err) => {
          this.logger.error({ err, filename: file.originalname }, 'File upload failed');
          reject(err);
        })
        .on('finish', () => {
          this.logger.info({ fileId: uploadStream.id.toString(), filename: file.originalname }, 'File uploaded successfully');
          resolve(true);
        });
    });

    return {
      fileId: uploadStream.id.toString(),
      filename: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    };
  }

  async getFileStream(fileId: string): Promise<{ stream: Readable; filename: string; mimetype: string }> {
    const _id = new ObjectId(fileId);

    const files = await this.bucket.find({ _id }).toArray();
    if (!files || files.length === 0) {
      throw new NotFoundException('File not found');
    }

    const fileDoc = files[0];
    const mime = lookup(fileDoc.filename) || 'application/octet-stream';


    const stream = this.bucket.openDownloadStream(_id);
    this.logger.info({ fileId, filename: fileDoc.filename }, 'File stream ready');
    
    return {
      stream,
      filename: fileDoc.filename,
      mimetype: mime,
    };
  }
}
