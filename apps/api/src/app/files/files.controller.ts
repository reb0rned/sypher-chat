import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Param,
  Res,
  UseGuards,
  Req,
  Get,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FilesService } from './files.service';
import { Response } from 'express';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { GridFSBucket } from 'mongodb';
import { diskStorage, memoryStorage } from 'multer';
import * as crypto from 'crypto';
import { extname } from 'path';
import { GridFsStorage } from 'multer-gridfs-storage';
import { MessageService } from '../chat/message.service';
import { JwtHttpGuard } from '../auth/guards/jwt-http-guard';

@Controller('files')
export class FilesController {
  private bucket: GridFSBucket;

  constructor(
    private readonly filesService: FilesService,
    private readonly messageService: MessageService,
    @InjectConnection() private readonly connection: Connection,
  ) {
    this.bucket = new GridFSBucket(this.connection.db as unknown as import('mongodb').Db, { bucketName: 'uploads' });
  }

  @Post('upload/:chatId')
  @UseGuards(JwtHttpGuard)
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Param('chatId') chatId: string,
    @Req() req
  ) {
    const senderId = req.user.id
    const fileMeta = await this.filesService.uploadFile(file, chatId, senderId);

    const message = await this.messageService.createFileMessage(chatId, senderId, fileMeta)

    return message;
  }

  @Get(':fileId')
  async downloadFile(@Param('fileId') id: string, @Res() res: Response) {
  const { stream, filename, mimetype } = await this.filesService.getFileStream(id);
  res.set({
      'Content-Type': mimetype,
      'Content-Disposition': `attachment; filename="${filename}"`,
  });
  stream.pipe(res);
  }

  @Get('view/:fileId')
  async viewFile(@Param('fileId') id: string, @Res() res: Response) {
    const { stream, filename, mimetype } = await this.filesService.getFileStream(id);

    res.set({
      'Content-Type': mimetype || 'application/octet-stream',
      'Content-Disposition': `inline; filename="${filename}"`,
    });

    stream.pipe(res);
  }
}
