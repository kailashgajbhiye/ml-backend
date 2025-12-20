import { Controller, Get, Query, UseGuards, Res ,Param} from '@nestjs/common';
import { ReportService } from './report.service';
import { ReportQueryDto, ReportType, ExportFormat } from './dto/report.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '../../utils/auth.guard';
import { ApiKeyGuard } from '../../utils/api-key.guard';
import { Response } from 'express';

@ApiTags('Report')
@Controller('reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get('generate')
  @UseGuards(AuthGuard)
  @ApiOperation({ 
    summary: 'Generate report', 
    description: 'Generate various types of reports with optional filters. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  @ApiQuery({ name: 'type', required: false, description: 'Report type', enum: ReportType })
  @ApiQuery({ name: 'district', required: false, description: 'Filter by district', type: String })
  @ApiQuery({ name: 'block', required: false, description: 'Filter by block', type: String })
  @ApiQuery({ name: 'village', required: false, description: 'Filter by village', type: String })
  @ApiQuery({ name: 'state', required: false, description: 'Filter by state', type: String })
  @ApiQuery({ name: 'start_date', required: false, description: 'Filter from start date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'end_date', required: false, description: 'Filter to end date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'subject', required: false, description: 'Filter by subject', type: String })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by status', type: String })
  @ApiQuery({ name: 'trainer_id', required: false, description: 'Filter by trainer ID', type: Number })
  @ApiQuery({ name: 'category', required: false, description: 'Filter by category', type: String })
  @ApiQuery({ name: 'caste', required: false, description: 'Filter by caste', type: String })
  @ApiQuery({ name: 'education', required: false, description: 'Filter by education', type: String })
  @ApiQuery({ name: 'format', required: false, description: 'Export format', enum: ExportFormat })
  @ApiResponse({ 
    status: 200, 
    description: 'Report generated successfully',
    schema: {
      example: {
        type: "training",
        data: [
          {
            id: 1,
            trainer_name: "John Doe",
            subject_name: "Digital Literacy",
            location_details: {
              village: "Chingali",
              block: "Khairagarh",
              district: "Khairagarh-Chhuikhadan-Gandai",
              state: "Chhattisgarh"
            },
            start_date: "2025-06-27T09:00:00.000Z",
            end_date: "2025-06-27T17:00:00.000Z",
            status: "completed",
            total_participants: 45,
            actual_participants: 45,
            max_participants: 50
          }
        ],
        total: 1,
        filters: {
          type: "training",
          district: "Khairagarh"
        },
        generated_at: "2025-01-01T00:00:00.000Z"
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async generateReport(@Query() queryDto: ReportQueryDto) {
    return await this.reportService.generateReport(queryDto);
  }

  @Get('training')
  @UseGuards(AuthGuard)
  @ApiOperation({ 
    summary: 'Get training report', 
    description: 'Get detailed training report with optional filters. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  @ApiQuery({ name: 'district', required: false, description: 'Filter by district', type: String })
  @ApiQuery({ name: 'block', required: false, description: 'Filter by block', type: String })
  @ApiQuery({ name: 'village', required: false, description: 'Filter by village', type: String })
  @ApiQuery({ name: 'state', required: false, description: 'Filter by state', type: String })
  @ApiQuery({ name: 'start_date', required: false, description: 'Filter from start date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'end_date', required: false, description: 'Filter to end date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'subject', required: false, description: 'Filter by subject', type: String })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by status', type: String })
  @ApiQuery({ name: 'trainer_id', required: false, description: 'Filter by trainer ID', type: Number })
  @ApiResponse({ 
    status: 200, 
    description: 'Training report generated successfully',
    schema: {
      example: {
        type: "training",
        data: [
          {
            id: 1,
            trainer_name: "John Doe",
            subject_name: "Digital Literacy",
            location_details: {
              village: "Chingali",
              block: "Khairagarh",
              district: "Khairagarh-Chhuikhadan-Gandai",
              state: "Chhattisgarh"
            },
            start_date: "2025-06-27T09:00:00.000Z",
            end_date: "2025-06-27T17:00:00.000Z",
            status: "completed",
            total_participants: 45,
            actual_participants: 45,
            max_participants: 50
          }
        ],
        total: 1,
        filters: {
          district: "Khairagarh",
          start_date: "2025-01-01",
          end_date: "2025-12-31"
        },
        generated_at: "2025-01-01T00:00:00.000Z"
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getTrainingReport(@Query() queryDto: ReportQueryDto) {
    queryDto.type = ReportType.TRAINING;
    return await this.reportService.getTrainingReport(queryDto);
  }

  @Get('participant')
  @UseGuards(AuthGuard)
  @ApiOperation({ 
    summary: 'Get participant report', 
    description: 'Get detailed participant report with optional filters. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  @ApiQuery({ name: 'district', required: false, description: 'Filter by district', type: String })
  @ApiQuery({ name: 'block', required: false, description: 'Filter by block', type: String })
  @ApiQuery({ name: 'village', required: false, description: 'Filter by village', type: String })
  @ApiQuery({ name: 'state', required: false, description: 'Filter by state', type: String })
  @ApiQuery({ name: 'start_date', required: false, description: 'Filter from start date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'end_date', required: false, description: 'Filter to end date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'category', required: false, description: 'Filter by category', type: String })
  @ApiQuery({ name: 'caste', required: false, description: 'Filter by caste', type: String })
  @ApiQuery({ name: 'education', required: false, description: 'Filter by education', type: String })
  @ApiResponse({ 
    status: 200, 
    description: 'Participant report generated successfully',
    schema: {
      example: {
        type: "participant",
        data: [
          {
            id: 1,
            training_id: 1,
            training_details: {
              trainer_name: "John Doe",
              subject_name: "Digital Literacy",
              location_details: {
                village: "Chingali",
                block: "Khairagarh",
                district: "Khairagarh-Chhuikhadan-Gandai",
                state: "Chhattisgarh"
              },
              start_date: "2025-06-27T09:00:00.000Z"
            },
            name: "Dasmal Sahu",
            phone: "9876543210",
            age: 25,
            caste: "OBC",
            education: "10th",
            category: "Women",
            attendance_status: "present",
            created_at: "2025-01-01T00:00:00.000Z"
          }
        ],
        total: 1,
        filters: {
          category: "Women",
          caste: "OBC",
          start_date: "2025-01-01",
          end_date: "2025-12-31"
        },
        generated_at: "2025-01-01T00:00:00.000Z"
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getParticipantReport(@Query() queryDto: ReportQueryDto) {
    queryDto.type = ReportType.PARTICIPANT;
    return await this.reportService.getParticipantReport(queryDto);
  }

  @Get('summary')
  @UseGuards(AuthGuard)
  @ApiOperation({ 
    summary: 'Get summary report', 
    description: 'Get summary report with all key statistics. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  @ApiQuery({ name: 'district', required: false, description: 'Filter by district', type: String })
  @ApiQuery({ name: 'block', required: false, description: 'Filter by block', type: String })
  @ApiQuery({ name: 'village', required: false, description: 'Filter by village', type: String })
  @ApiQuery({ name: 'state', required: false, description: 'Filter by state', type: String })
  @ApiQuery({ name: 'start_date', required: false, description: 'Filter from start date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'end_date', required: false, description: 'Filter to end date (YYYY-MM-DD)', type: String })
  @ApiResponse({ 
    status: 200, 
    description: 'Summary report generated successfully',
    schema: {
      example: {
        type: "summary",
        data: [
          {
            total_trainers: 5,
            total_subjects: 3,
            total_locations: 10,
            total_trainings: 15,
            total_participants: 200,
            active_trainings: 3,
            completed_trainings: 8,
            generated_at: "2025-01-01T00:00:00.000Z"
          }
        ],
        total: 1,
        filters: {
          start_date: "2025-01-01",
          end_date: "2025-12-31"
        },
        generated_at: "2025-01-01T00:00:00.000Z"
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getSummaryReport(@Query() queryDto: ReportQueryDto) {
    queryDto.type = ReportType.SUMMARY;
    return await this.reportService.getSummaryReport(queryDto);
  }

  @Get('location')
  @UseGuards(AuthGuard)
  @ApiOperation({ 
    summary: 'Get location report', 
    description: 'Get location-wise report with training statistics. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  @ApiQuery({ name: 'district', required: false, description: 'Filter by district', type: String })
  @ApiQuery({ name: 'block', required: false, description: 'Filter by block', type: String })
  @ApiQuery({ name: 'village', required: false, description: 'Filter by village', type: String })
  @ApiQuery({ name: 'state', required: false, description: 'Filter by state', type: String })
  @ApiQuery({ name: 'start_date', required: false, description: 'Filter from start date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'end_date', required: false, description: 'Filter to end date (YYYY-MM-DD)', type: String })
  @ApiResponse({ 
    status: 200, 
    description: 'Location report generated successfully',
    schema: {
      example: {
        type: "location",
        data: [
          {
            id: 1,
            village: "Chingali",
            block: "Khairagarh",
            district: "Khairagarh-Chhuikhadan-Gandai",
            state: "Chhattisgarh",
            pincode: "495689",
            latitude: 21.5678,
            longitude: 81.2345,
            address_line: "Main Road, Chingali Village",
            total_trainings: 5,
            total_participants: 200
          }
        ],
        total: 1,
        filters: {
          district: "Khairagarh",
          start_date: "2025-01-01",
          end_date: "2025-12-31"
        },
        generated_at: "2025-01-01T00:00:00.000Z"
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getLocationReport(@Query() queryDto: ReportQueryDto) {
    queryDto.type = ReportType.LOCATION;
    return await this.reportService.getLocationReport(queryDto);
  }

  
}