import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';

/**
 * PostgreSQL error interface extending the driver error object
 */
interface PostgresError {
  code: string;
  detail?: string;
  table?: string;
  constraint?: string;
  column?: string;
  schema?: string;
}

/**
 * Structure for the error response sent to clients
 */
interface ErrorResponse {
  statusCode: number;
  timestamp: string;
  path: string;
  message: string;
  error: string;
  details?: string;
}

/**
 * Global exception filter to handle TypeORM QueryFailedError
 * Transforms database-specific errors into user-friendly HTTP responses
 *
 * @see https://www.postgresql.org/docs/current/errcodes-appendix.html
 */
@Catch(QueryFailedError)
export class QueryFailedExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(QueryFailedExceptionFilter.name);

  catch(exception: QueryFailedError, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Cast driver error to PostgreSQL error structure
    const driverError = exception.driverError as unknown as PostgresError;
    const errorCode = driverError.code;

    // Log the full error for debugging
    this.logger.error(
      `Database error ${errorCode}: ${exception.message}`,
      exception.stack,
    );

    // Build appropriate response based on error code
    const errorResponse = this.buildErrorResponse(
      errorCode,
      driverError,
      request.url,
    );

    response.status(errorResponse.statusCode).json(errorResponse);
  }

  /**
   * Maps PostgreSQL error codes to HTTP responses
   */
  private buildErrorResponse(
    errorCode: string,
    driverError: PostgresError,
    path: string,
  ): ErrorResponse {
    const timestamp = new Date().toISOString();

    switch (errorCode) {
      // Class 23 — Integrity Constraint Violation
      case '23505': // unique_violation
        return {
          statusCode: HttpStatus.CONFLICT,
          timestamp,
          path,
          message: this.extractUniqueViolationMessage(driverError),
          error: 'Conflict',
          details: driverError.detail,
        };

      case '23503': // foreign_key_violation
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          timestamp,
          path,
          message: 'The referenced resource does not exist',
          error: 'Bad Request',
          details: driverError.detail,
        };

      case '23502': // not_null_violation
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          timestamp,
          path,
          message: `Required field '${driverError.column}' cannot be null`,
          error: 'Bad Request',
        };

      case '23514': // check_violation
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          timestamp,
          path,
          message: 'Data validation constraint failed',
          error: 'Bad Request',
          details: driverError.detail,
        };

      // Class 22 — Data Exception
      case '22P02': // invalid_text_representation
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          timestamp,
          path,
          message: 'Invalid data format provided',
          error: 'Bad Request',
        };

      case '22001': // string_data_right_truncation
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          timestamp,
          path,
          message: 'Input value is too long for the field',
          error: 'Bad Request',
        };

      case '22003': // numeric_value_out_of_range
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          timestamp,
          path,
          message: 'Numeric value is out of range',
          error: 'Bad Request',
        };

      // Class 42 — Syntax Error or Access Rule Violation
      case '42P01': // undefined_table
        return {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          timestamp,
          path,
          message: 'Database schema error',
          error: 'Internal Server Error',
        };

      case '42703': // undefined_column
        return {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          timestamp,
          path,
          message: 'Database schema error',
          error: 'Internal Server Error',
        };

      // Class 40 — Transaction Rollback (Retryable)
      case '40001': // serialization_failure
      case '40P01': // deadlock_detected
        return {
          statusCode: HttpStatus.SERVICE_UNAVAILABLE,
          timestamp,
          path,
          message: 'Temporary database conflict. Please retry your request',
          error: 'Service Unavailable',
        };

      // Class 53 — Insufficient Resources
      case '53300': // too_many_connections
        return {
          statusCode: HttpStatus.SERVICE_UNAVAILABLE,
          timestamp,
          path,
          message: 'Service temporarily unavailable',
          error: 'Service Unavailable',
        };

      // Class 08 — Connection Exception
      case '08000': // connection_exception
      case '08006': // connection_failure
        return {
          statusCode: HttpStatus.SERVICE_UNAVAILABLE,
          timestamp,
          path,
          message: 'Database connection error',
          error: 'Service Unavailable',
        };

      // Default case for unhandled errors
      default:
        return {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          timestamp,
          path,
          message: 'An unexpected database error occurred',
          error: 'Internal Server Error',
        };
    }
  }

  /**
   * Extracts a user-friendly message from unique constraint violations
   * Attempts to parse the constraint name to provide specific feedback
   */
  private extractUniqueViolationMessage(driverError: PostgresError): string {
    const constraint = driverError.constraint;

    if (!constraint) {
      return 'This value already exists';
    }

    // Common constraint naming patterns
    if (constraint.includes('email')) {
      return 'This email address is already registered';
    }

    if (constraint.includes('username')) {
      return 'This username is already taken';
    }

    if (constraint.includes('slug')) {
      return 'This slug is already in use';
    }

    if (constraint.includes('phone')) {
      return 'This phone number is already registered';
    }

    // Extract field name from constraint if it follows patterns like:
    // UQ_table_column, table_column_key, etc.
    const fieldMatch = constraint.match(/(?:UQ_|_)\w+_(\w+)(?:_key)?/i);
    if (fieldMatch && fieldMatch[1]) {
      const field = fieldMatch[1].replace(/_/g, ' ');
      return `This ${field} already exists`;
    }

    return 'A record with this unique value already exists';
  }
}
