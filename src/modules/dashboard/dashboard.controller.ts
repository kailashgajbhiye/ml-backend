import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { DashboardQueryDto } from './dto/dashboard.dto';
import { AuthGuard } from '../../utils/auth.guard';
import { ApiKeyGuard } from '../../utils/api-key.guard';

@ApiTags('Dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @UseGuards(AuthGuard)
  @ApiOperation({ 
    summary: 'Get dashboard summary', 
    description: 'Get complete dashboard summary with all counts. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  // Location filters first
  @ApiQuery({ name: 'district', required: false, description: 'Filter by district', type: String })
  @ApiQuery({ name: 'block', required: false, description: 'Filter by block', type: String })
  @ApiQuery({ name: 'village', required: false, description: 'Filter by village', type: String })
  @ApiQuery({ name: 'state', required: false, description: 'Filter by state', type: String })
  // Date filters next
  @ApiQuery({ name: 'start_date', required: false, description: 'Filter from start date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'end_date', required: false, description: 'Filter to end date (YYYY-MM-DD)', type: String })
  @ApiResponse({ 
    status: 200, 
    description: 'Dashboard summary retrieved successfully',
    schema: {
      example: {
        total_trainers: 5,
        total_subjects: 3,
        total_locations: 10,
        total_trainings: 15,
        total_participants: 200,
        active_trainings: 3,
        completed_trainings: 8,
        scheduled_trainings: 4
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getDashboardSummary(@Query() queryDto: DashboardQueryDto) {
    return await this.dashboardService.getDashboardSummary(queryDto);
  }

  @Get('training-stats')
  @UseGuards(AuthGuard)
  @ApiOperation({ 
    summary: 'Get training statistics', 
    description: 'Get training statistics by status, subject, and location. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  // Location filters first
  @ApiQuery({ name: 'district', required: false, description: 'Filter by district', type: String })
  @ApiQuery({ name: 'block', required: false, description: 'Filter by block', type: String })
  @ApiQuery({ name: 'village', required: false, description: 'Filter by village', type: String })
  @ApiQuery({ name: 'state', required: false, description: 'Filter by state', type: String })
  // Date filters next
  @ApiQuery({ name: 'start_date', required: false, description: 'Filter from start date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'end_date', required: false, description: 'Filter to end date (YYYY-MM-DD)', type: String })
  @ApiResponse({ 
    status: 200, 
    description: 'Training statistics retrieved successfully',
    schema: {
      example: {
        by_status: {
          scheduled: 4,
          ongoing: 3,
          completed: 8,
          cancelled: 0
        },
        by_subject: [
          { subject_name: "Digital Literacy", count: 10 },
          { subject_name: "Agriculture", count: 5 }
        ],
        by_location: [
          { district: "Khairagarh", count: 8 },
          { district: "Raipur", count: 7 }
        ]
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getTrainingStats(@Query() queryDto: DashboardQueryDto) {
    return await this.dashboardService.getTrainingStats(queryDto);
  }

  @Get('participant-stats')
  @UseGuards(AuthGuard)
  @ApiOperation({ 
    summary: 'Get participant statistics', 
    description: 'Get participant statistics by category, caste, education, and attendance. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  // Location filters first
  @ApiQuery({ name: 'district', required: false, description: 'Filter by district', type: String })
  @ApiQuery({ name: 'block', required: false, description: 'Filter by block', type: String })
  @ApiQuery({ name: 'village', required: false, description: 'Filter by village', type: String })
  @ApiQuery({ name: 'state', required: false, description: 'Filter by state', type: String })
  // Date filters 
  @ApiQuery({ name: 'start_date', required: false, description: 'Filter from start date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'end_date', required: false, description: 'Filter to end date (YYYY-MM-DD)', type: String })
  @ApiResponse({ 
    status: 200, 
    description: 'Participant statistics retrieved successfully',
    schema: {
      example: {
        by_category: [
          { category: "Women", count: 120 },
          { category: "Youth", count: 80 }
        ],
        by_caste: [
          { caste: "OBC", count: 100 },
          { caste: "SC", count: 60 },
          { caste: "General", count: 40 }
        ],
        by_education: [
          { education: "10th", count: 80 },
          { education: "8th", count: 70 },
          { education: "12th", count: 50 }
        ],
        attendance_stats: {
          present: 180,
          absent: 15,
          late: 5
        }
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getParticipantStats(@Query() queryDto: DashboardQueryDto) {
    return await this.dashboardService.getParticipantStats(queryDto);
  }

  @Get('complete')
  @UseGuards(AuthGuard)
  @ApiOperation({ 
    summary: 'Get complete dashboard data', 
    description: 'Get complete dashboard data with summary, training stats, and participant stats. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  // Location filters first
  @ApiQuery({ name: 'district', required: false, description: 'Filter by district', type: String })
  @ApiQuery({ name: 'block', required: false, description: 'Filter by block', type: String })
  @ApiQuery({ name: 'village', required: false, description: 'Filter by village', type: String })
  @ApiQuery({ name: 'state', required: false, description: 'Filter by state', type: String })
  // Date filters next
  @ApiQuery({ name: 'start_date', required: false, description: 'Filter from start date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'end_date', required: false, description: 'Filter to end date (YYYY-MM-DD)', type: String })
  @ApiResponse({ 
    status: 200, 
    description: 'Complete dashboard data retrieved successfully',
    schema: {
      example: {
        summary: {
          total_trainers: 5,
          total_subjects: 3,
          total_locations: 10,
          total_trainings: 15,
          total_participants: 200,
          active_trainings: 3,
          completed_trainings: 8,
          scheduled_trainings: 4
        },
        training_stats: {
          by_status: {
            scheduled: 4,
            ongoing: 3,
            completed: 8,
            cancelled: 0
          },
          by_subject: [
            { subject_name: "Digital Literacy", count: 10 },
            { subject_name: "Agriculture", count: 5 }
          ],
          by_location: [
            { district: "Khairagarh", count: 8 },
            { district: "Raipur", count: 7 }
          ]
        },
        participant_stats: {
          by_category: [
            { category: "Women", count: 120 },
            { category: "Youth", count: 80 }
          ],
          by_caste: [
            { caste: "OBC", count: 100 },
            { caste: "SC", count: 60 },
            { caste: "General", count: 40 }
          ],
          by_education: [
            { education: "10th", count: 80 },
            { education: "8th", count: 70 },
            { education: "12th", count: 50 }
          ],
          attendance_stats: {
            present: 180,
            absent: 15,
            late: 5
          }
        }
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getCompleteDashboard(@Query() queryDto: DashboardQueryDto) {
    return await this.dashboardService.getCompleteDashboard(queryDto);
  }
}