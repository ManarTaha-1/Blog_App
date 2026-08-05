import { Injectable } from '@nestjs/common';
import ImageKit = require('imagekit');

@Injectable()
export class ImagekitService {
  private imagekit: any;

  constructor() {
    this.imagekit = new ImageKit({
      publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
      urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
    });
  }

  async uploadFile(file: Express.Multer.File, folder: string): Promise<string> {
    const result = await this.imagekit.upload({
      file: file.buffer.toString('base64'),
      fileName: `${Date.now()}-${file.originalname}`,
      folder,
    });
    return result.url;
  }

  async uploadFiles(files: Express.Multer.File[], folder: string): Promise<string[]> {
    const urls = await Promise.all(files.map((file) => this.uploadFile(file, folder)));
    return urls;
  }
}
