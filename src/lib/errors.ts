import { NextResponse } from 'next/server';

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;
  public context?: any;

  constructor(message: string, statusCode: number, context?: any) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = true;
    this.context = context;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(message, 401);
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Not authorized to access this resource') {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404);
  }
}

export class ValidationError extends AppError {
  public fieldErrors?: Record<string, string[]>;
  constructor(message: string = 'Validation failed', fieldErrors?: Record<string, string[]>) {
    super(message, 422, fieldErrors);
    this.fieldErrors = fieldErrors;
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Too many requests') {
    super(message, 429);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Resource conflict') {
    super(message, 409);
  }
}

export class ServerError extends AppError {
  constructor(message: string = 'Internal server error') {
    super(message, 500);
    this.isOperational = false;
  }
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: {
          message: error.message,
          type: error.name,
          ...(error instanceof ValidationError && error.fieldErrors ? { fields: error.fieldErrors } : {}),
        }
      },
      { status: error.statusCode }
    );
  }

  console.error('Unhandled API Error:', error);

  return NextResponse.json(
    {
      error: {
        message: 'Internal server error',
        type: 'ServerError'
      }
    },
    { status: 500 }
  );
}
