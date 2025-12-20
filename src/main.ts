

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as express from 'express';


dotenv.config();

// Log environment variables for debugging
console.log('=== Environment Variables ===');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'SET' : 'NOT SET');
console.log('DB_USER:', process.env.DB_USER);
console.log('GLOBAL_API_KEY:', process.env.GLOBAL_API_KEY ? 'SET' : 'NOT SET');
console.log('==========================');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Set global prefix
  app.setGlobalPrefix('api');
  
  // Enable CORS for frontend connection
  app.enableCors({
    origin: [
      'http://localhost:5174',  
      'http://localhost:5173',  
      'http://localhost:3000',  
      'http://localhost:3001',  
    ],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    allowedHeaders: 'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-API-Key',
    exposedHeaders: 'Content-Type, Authorization'
  });
  
  // Use validation pipe globally
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Serve static files from uploads directory
  app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('Marketplace Literacy Training System Chhattisgarh API')
    .setDescription('Complete Marketplace Literacy Training System Chhattisgarh with Admin, Trainers, Participants, and Dashboard')
    .setVersion('1.0')
    .addBearerAuth()  // For JWT authentication
    .addApiKey(
      { type: 'apiKey', name: 'X-API-Key', in: 'header' },  // Global API Key
      'X-API-Key'
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT || 3000);
  console.log(`Application is running on: http://localhost:${process.env.PORT || 3000}`);
  console.log(`Swagger UI: http://localhost:${process.env.PORT || 3000}/api`);
  console.log(`File uploads available at: http://localhost:${process.env.PORT || 3000}/uploads`);
  console.log(`CORS enabled for: http://localhost:5174`);
}
bootstrap();