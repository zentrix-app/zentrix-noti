import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS for the landing page
  app.enableCors();

  // Enable global validation pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const port = process.env.PORT ?? 3001; // Using 3001 to avoid common 3000 conflicts
  await app.listen(port);
  console.log(`Notification server is running on: http://localhost:${port}`);
}
void bootstrap();
