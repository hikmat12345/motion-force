import { Injectable, ForbiddenException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class MediaService {
    private readonly publicDir = path.join(process.cwd(), 'public');

    async uploadFile(file: Express.Multer.File, userId: string) {
        try {
            const userDir = path.join(this.publicDir, 'users', userId);
            if (!fs.existsSync(userDir)) {
                fs.mkdirSync(userDir, { recursive: true });
            }

            const fileId = uuidv4();
            const fileExtension = file.originalname.split('.').pop();
            const fileName = `${fileId}.${fileExtension}`;
            const filePath = path.join(userDir, fileName);

            fs.writeFileSync(filePath, file.buffer);

            const publicPath = `/users/${userId}/${fileName}`;

            return {
                success: true,
                id: fileId,
                fileName: file.originalname,
                serverPath: publicPath,
                size: file.size,
                type: file.mimetype,
            };
        } catch (error) {
            console.error('Error uploading file:', error);
            throw new InternalServerErrorException('Failed to upload file');
        }
    }

    async deleteFile(userId: string, filePath: string) {
        try {
            // Security check: Ensure the file path is within the user's directory
            const userDirPrefix = `/users/${userId}/`;
            if (!filePath.startsWith(userDirPrefix)) {
                throw new ForbiddenException('Unauthorized file access');
            }

            // Convert public path to server path
            const serverPath = path.join(this.publicDir, filePath);

            if (!fs.existsSync(serverPath)) {
                throw new NotFoundException('File not found');
            }

            fs.unlinkSync(serverPath);

            return {
                success: true,
                message: 'File deleted successfully',
            };
        } catch (error) {
            if (error instanceof ForbiddenException || error instanceof NotFoundException) {
                throw error;
            }
            console.error('Error deleting file:', error);
            throw new InternalServerErrorException('Failed to delete file');
        }
    }
}
