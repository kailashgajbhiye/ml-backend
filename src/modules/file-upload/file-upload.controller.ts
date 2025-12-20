import { 
  Controller, 
  Post, 
  Delete, 
  Get, 
  UseGuards, 
  UploadedFile, 
  UploadedFiles, 
  UseInterceptors,
  Body,
  Param,
  Res,
  Query
} from '@nestjs/common';
import { FileUploadService } from './file-upload.service';
import { FileUploadDto, FileDeleteDto } from './dto/file-upload.dto';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '../../utils/auth.guard';
import { ApiKeyGuard } from '../../utils/api-key.guard';
import type { Response } from 'express'; // Use 'type' import

@ApiTags('File Upload')
@Controller('files')
export class FileUploadController {
  constructor(private readonly fileUploadService: FileUploadService) {}

  @Post('upload')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'Upload single file', 
    description: 'Upload a single file. Supports images and documents. Requires JWT token and API key.' 
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ 
    status: 201, 
    description: 'File uploaded successfully',
    schema: {
      example: {
        file_url: "http://localhost:3000/uploads/image_1234567890_abc123def456.jpg",
        file_name: "image_1234567890_abc123def456.jpg",
        file_size: 123456,
        file_type: "image/jpeg",
        reference_id: 1,
        type: "trainer",
        uploaded_at: "2025-01-01T00:00:00.000Z"
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadDto: FileUploadDto
  ) {
    return await this.fileUploadService.uploadFile(file, uploadDto);
  }

  @Post('upload-multiple')
  @UseGuards(AuthGuard)
  @UseInterceptors(FilesInterceptor('files', 10)) // Maximum 10 files
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'Upload multiple files', 
    description: 'Upload multiple files at once. Maximum 10 files. Requires JWT token and API key.' 
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ 
    status: 201, 
    description: 'Files uploaded successfully',
    schema: {
      example: [
        {
          file_url: "http://localhost:3000/uploads/image1_1234567890_abc123def456.jpg",
          file_name: "image1_1234567890_abc123def456.jpg",
          file_size: 123456,
          file_type: "image/jpeg",
          reference_id: 1,
          type: "trainer",
          uploaded_at: "2025-01-01T00:00:00.000Z"
        }
      ]
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async uploadMultipleFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() uploadDto: FileUploadDto
  ) {
    return await this.fileUploadService.uploadMultipleFiles(files, uploadDto);
  }

  @Get(':filename')
  @ApiOperation({ 
    summary: 'Get file', 
    description: 'Download file by filename.' 
  })
  @ApiResponse({ status: 200, description: 'File retrieved successfully' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async getFile(
    @Param('filename') filename: string,
    @Res() res: Response
  ) {
    const fileBuffer = await this.fileUploadService.getFile(filename);
    res.set({
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': fileBuffer.length
    });
    res.send(fileBuffer);
  }

  @Delete('delete')
  @UseGuards(AuthGuard, ApiKeyGuard)
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'Delete file', 
    description: 'Delete file by URL. Requires JWT token and API key.' 
  })
  @ApiResponse({ status: 200, description: 'File deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async deleteFile(
    @Query('file_url') fileUrl: string
  ) {
    await this.fileUploadService.deleteFile(fileUrl);
    return { message: 'File deleted successfully' };
  }
}