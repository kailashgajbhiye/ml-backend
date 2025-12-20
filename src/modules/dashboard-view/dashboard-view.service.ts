import { Injectable, BadRequestException } from '@nestjs/common';
import { DashboardViewQueryDto } from './dto/dashboard-view.dto';
import { DashboardViewResponse, DashboardViewRow } from './interfaces/dashboard-view.interface';
import { dbPool } from '../../database/db.pool';

@Injectable()
export class DashboardViewService {
  
  async getDashboardViewData(queryDto: DashboardViewQueryDto = {}): Promise<DashboardViewResponse> {
    try {
      let query = `
        SELECT * FROM training_dashboard 
        WHERE 1=1
      `;
      
      const params: any[] = [];
      let paramCount = 0;

      // Add filters
      if (queryDto.district) {
        paramCount++;
        query += ` AND district = $${paramCount}`;
        params.push(queryDto.district);
      }
      if (queryDto.block) {
        paramCount++;
        query += ` AND block = $${paramCount}`;
        params.push(queryDto.block);
      }
      if (queryDto.village) {
        paramCount++;
        query += ` AND village = $${paramCount}`;
        params.push(queryDto.village);
      }
      if (queryDto.state) {
        paramCount++;
        query += ` AND state = $${paramCount}`;
        params.push(queryDto.state);
      }
      if (queryDto.start_date) {
        paramCount++;
        query += ` AND start_date >= $${paramCount}`;
        params.push(new Date(queryDto.start_date));
      }
      if (queryDto.end_date) {
        paramCount++;
        query += ` AND start_date <= $${paramCount}`;
        params.push(new Date(queryDto.end_date));
      }
      if (queryDto.subject) {
        paramCount++;
        query += ` AND subject_name = $${paramCount}`;
        params.push(queryDto.subject);
      }
      if (queryDto.status) {
        paramCount++;
        query += ` AND status = $${paramCount}`;
        params.push(queryDto.status);
      }
      if (queryDto.trainer_id) {
        paramCount++;
        query += ` AND trainer_id = $${paramCount}`;
        params.push(queryDto.trainer_id);
      }
      if (queryDto.category) {
        paramCount++;
        query += ` AND categories ILIKE $${paramCount}`;
        params.push(`%${queryDto.category}%`);
      }
      if (queryDto.caste) {
        paramCount++;
        query += ` AND castes ILIKE $${paramCount}`;
        params.push(`%${queryDto.caste}%`);
      }

      // Add pagination
      const { page = 1, limit = 10 } = queryDto;
      const offset = (page - 1) * limit;
      
      paramCount++;
      query += ` ORDER BY start_date DESC LIMIT $${paramCount}`;
      params.push(limit);
      
      paramCount++;
      query += ` OFFSET $${paramCount}`;
      params.push(offset);

      const result = await dbPool.query(query, params);
      
      // Convert string arrays to proper format
      const dashboardRows: DashboardViewRow[] = result.rows.map(row => ({
        training_id: row.training_id,
        trainer_name: row.trainer_name,
        trainer_phone: row.trainer_phone,
        subject_name: row.subject_name,
        village: row.village,
        block: row.block,
        district: row.district,
        state: row.state,
        pincode: row.pincode,
        latitude: row.latitude,
        longitude: row.longitude,
        address_line: row.address_line,
        start_date: row.start_date,
        end_date: row.end_date,
        status: row.status,
        max_participants: row.max_participants,
        actual_participants: row.actual_participants,
        total_participants: row.total_participants,
        participant_names: row.participant_names,
        educations: row.educations,
        castes: row.castes,
        categories: row.categories,
        attendance_statuses: row.attendance_statuses,
        participant_images: Array.isArray(row.participant_images) ? row.participant_images : (row.participant_images ? [row.participant_images] : []),
        training_center_photos: Array.isArray(row.training_center_photos) ? row.training_center_photos : (row.training_center_photos ? [row.training_center_photos] : []),
        participant_training_photos: Array.isArray(row.participant_training_photos) ? row.participant_training_photos : (row.participant_training_photos ? [row.participant_training_photos] : [])
      }));

      // Get total count for pagination
      let countQuery = `
        SELECT COUNT(*) as total FROM training_dashboard 
        WHERE 1=1
      `;
      const countParams: any[] = [];
      let countParamCount = 0;

      if (queryDto.district) {
        countParamCount++;
        countQuery += ` AND district = $${countParamCount}`;
        countParams.push(queryDto.district);
      }
      if (queryDto.block) {
        countParamCount++;
        countQuery += ` AND block = $${countParamCount}`;
        countParams.push(queryDto.block);
      }
      if (queryDto.village) {
        countParamCount++;
        countQuery += ` AND village = $${countParamCount}`;
        countParams.push(queryDto.village);
      }
      if (queryDto.state) {
        countParamCount++;
        countQuery += ` AND state = $${countParamCount}`;
        countParams.push(queryDto.state);
      }
      if (queryDto.start_date) {
        countParamCount++;
        countQuery += ` AND start_date >= $${countParamCount}`;
        countParams.push(new Date(queryDto.start_date));
      }
      if (queryDto.end_date) {
        countParamCount++;
        countQuery += ` AND start_date <= $${countParamCount}`;
        countParams.push(new Date(queryDto.end_date));
      }
      if (queryDto.subject) {
        countParamCount++;
        countQuery += ` AND subject_name = $${countParamCount}`;
        countParams.push(queryDto.subject);
      }
      if (queryDto.status) {
        countParamCount++;
        countQuery += ` AND status = $${countParamCount}`;
        countParams.push(queryDto.status);
      }
      if (queryDto.trainer_id) {
        countParamCount++;
        countQuery += ` AND trainer_id = $${countParamCount}`;
        countParams.push(queryDto.trainer_id);
      }
      if (queryDto.category) {
        countParamCount++;
        countQuery += ` AND categories ILIKE $${countParamCount}`;
        countParams.push(`%${queryDto.category}%`);
      }
      if (queryDto.caste) {
        countParamCount++;
        countQuery += ` AND castes ILIKE $${countParamCount}`;
        countParams.push(`%${queryDto.caste}%`);
      }

      const countResult = await dbPool.query(countQuery, countParams);

      return {
        data: dashboardRows,
        total: parseInt(countResult.rows[0].total),
        filters: queryDto,
        generated_at: new Date()
      };
    } catch (error) {
      console.error('Get dashboard view data error:', error);
      throw new BadRequestException('Failed to fetch dashboard view data');
    }
  }

  // Get dashboard view for map
  async getDashboardViewForMap(queryDto: DashboardViewQueryDto = {}): Promise<DashboardViewResponse> {
    try {
      let query = `
        SELECT 
          training_id,
          trainer_name,
          subject_name,
          village,
          block,
          district,
          state,
          latitude,
          longitude,
          start_date,
          status,
          total_participants,
          participant_names
        FROM training_dashboard 
        WHERE latitude IS NOT NULL AND longitude IS NOT NULL
        AND 1=1
      `;
      
      const params: any[] = [];
      let paramCount = 0;

      // Add filters
      if (queryDto.district) {
        paramCount++;
        query += ` AND district = $${paramCount}`;
        params.push(queryDto.district);
      }
      if (queryDto.block) {
        paramCount++;
        query += ` AND block = $${paramCount}`;
        params.push(queryDto.block);
      }
      if (queryDto.state) {
        paramCount++;
        query += ` AND state = $${paramCount}`;
        params.push(queryDto.state);
      }
      if (queryDto.start_date) {
        paramCount++;
        query += ` AND start_date >= $${paramCount}`;
        params.push(new Date(queryDto.start_date));
      }
      if (queryDto.end_date) {
        paramCount++;
        query += ` AND start_date <= $${paramCount}`;
        params.push(new Date(queryDto.end_date));
      }
      if (queryDto.subject) {
        paramCount++;
        query += ` AND subject_name = $${paramCount}`;
        params.push(queryDto.subject);
      }
      if (queryDto.status) {
        paramCount++;
        query += ` AND status = $${paramCount}`;
        params.push(queryDto.status);
      }

      const result = await dbPool.query(query, params);
      
      const mapRows = result.rows.map(row => ({
        ...row,
        latitude: parseFloat(row.latitude),
        longitude: parseFloat(row.longitude)
      }));

      return {
        data: mapRows,
        total: mapRows.length,
        filters: queryDto,
        generated_at: new Date()
      };
    } catch (error) {
      console.error('Get dashboard view for map error:', error);
      throw new BadRequestException('Failed to fetch dashboard view data for map');
    }
  }
}