import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse();
    const req = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    // 🔴 Mongo duplicate error
    if (exception?.code === 11000) {
      status = HttpStatus.CONFLICT;
      message = 'Duplicate key error';
    }

    // 🔴 Invalid ObjectId (CastError)
    else if (exception?.name === 'CastError') {
      status = HttpStatus.BAD_REQUEST;
      message = 'Invalid MongoDB ObjectId';
    }

    // 🔴 Nest HttpException
    else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const response = exception.getResponse();

      message =
        typeof response === 'string'
          ? response
          : (response as any).message || message;
    }

    res.status(status).json({
      success: false,
      message,
      path: req.url,
      timestamp: new Date().toISOString(),
    });
  }
}