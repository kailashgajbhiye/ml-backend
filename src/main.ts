import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as express from 'express';
import * as process from 'process';

// Critical Fix: .env file ko project root se load karo (not from dist)
const envPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: envPath });

console.log('=== Environment Check ===');
console.log('Current working directory:', process.cwd());
console.log('Env file path:', envPath);
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'LOADED (' + process.env.JWT_SECRET.length + ' chars)' : 'NOT LOADED ❌');
console.log('GLOBAL_API_KEY:', process.env.GLOBAL_API_KEY ? 'SET' : 'NOT SET');
console.log('===========================');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');


  // For Caching handle 
  app.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    next();
  });

  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: false,
    allowedHeaders: 'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-API-Key',
    exposedHeaders: 'Content-Type, Authorization'
  });

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Static uploads
  // app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('Marketplace Literacy Training System Chhattisgarh API')
    .setDescription('Complete system with Admin, Trainers, Participants, Reports & Dashboard')
    .setVersion('1.0')
    .addBearerAuth()
    .addApiKey({ type: 'apiKey', name: 'X-API-Key', in: 'header' }, 'X-API-Key')
    .addServer('/ml-api')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT || 6062;
  await app.listen(port);
  console.log(`🚀 Application running on: http://localhost:${port}`);
  console.log(`📚 Swagger UI: http://localhost:${port}/api`);
  console.log(`🖼️  Uploads available at: http://localhost:${port}/uploads`);
}
bootstrap();
