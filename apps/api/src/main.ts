import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import cookieParser from 'cookie-parser';
import { Logger } from 'nestjs-pino';


async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true});
  const globalPrefix = 'api';
  app.enableCors({
    origin: [
      'http://localhost:4200',
      'http://localhost',
      'http://localhost:80',
      'http://web'
    ],
    credentials: true,
  });
  app.use(cookieParser());
  app.setGlobalPrefix(globalPrefix);
  app.useLogger(app.get(Logger));
  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0');
  console.log(
    `🚀 Application is running on: http://localhost:${port}/${globalPrefix}`
  );
}

bootstrap();
