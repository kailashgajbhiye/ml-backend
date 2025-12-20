import { Module } from '@nestjs/common';
import { AdminModule } from './modules/admin/admin.module';
import { JwtModule } from '@nestjs/jwt';
import { APP_PIPE } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { TrainerModule } from './modules/trainer/trainer.module';
import { SubjectModule } from './modules/subject/subject.module';
import { LocationModule } from './modules/location/location.module';
import { TrainingModule } from './modules/training/training.module';
import { ParticipantModule } from './modules/participant/participant.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { FileUploadModule } from './modules/file-upload/file-upload.module';
import { ReportModule } from './modules/report/report.module';
import { DashboardViewModule } from './modules/dashboard-view/dashboard-view.module';

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || '$124@@psureshkumar%$123',
      signOptions: { 
        expiresIn: 24 * 60 * 60 // 24 hours in seconds (86400 seconds)
      },
    }),
    AdminModule,
    TrainerModule,
    SubjectModule,
    LocationModule,
    TrainingModule,
    ParticipantModule,
    DashboardModule,
    FileUploadModule,
    ReportModule,
    DashboardViewModule
    
  ],
  controllers: [],
  providers: [
    {
      provide: APP_PIPE,
      useClass: ValidationPipe,
    },
  ],
})
export class AppModule {}