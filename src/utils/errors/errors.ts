// Base custom error class that extends the built-in Error class
export class ClientError extends Error {
  statusCode: number; // Holds the status code associated with the error

  errorCode?: string; // Holds the error code associated with the error
  // Constructor accepts a message and an optional statusCode (default is 400)
  constructor(
    message: string,
    statusCode: number = 400,
    errorCode: string = "BAD_REQUEST"
  ) {
    super(message); // Call the parent class's constructor (Error) with the message
    this.name = "ClientError"; // Assign a specific name to the error type (for easier identification)
    this.statusCode = statusCode; // Set the status code (default to 400 for bad requests)
    this.errorCode = errorCode; // Set the error code (default to "BAD_REQUEST")
  }
}

// NotFoundError class extends ClientError and represents a 404 error (resource not found)
export class NotFoundError extends ClientError {
  // Constructor sets the message and default status code (404)
  constructor(
    message: string,
    statusCode: number = 404,
    errorCode: string = "BAD_REQUEST"
  ) {
    super(message, statusCode); // Call the base class constructor with the message and status code
    this.name = "NotFoundError"; // Assign the name of this specific error type
    this.errorCode = errorCode; // Set the error code (default to "BAD_REQUEST")
  }
}

// UnauthorizedError class extends ClientError and represents a 401 error (authentication required)
export class UnauthorizedError extends ClientError {
  // Constructor sets the message and default status code (401)
  constructor(
    message: string,
    statusCode: number = 401,
    errorCode: string = "BAD_REQUEST"
  ) {
    super(message, statusCode); // Call the base class constructor with the message and status code
    this.name = "UnauthorizedError"; // Assign the name of this specific error type
    this.errorCode = errorCode; // Set the error code (default to "BAD_REQUEST")
  }
}

// ForbiddenError class extends ClientError and represents a 403 error (access forbidden)
export class ForbiddenError extends ClientError {
  // Constructor sets the message and default status code (403)
  constructor(
    message: string,
    statusCode: number = 403,
    errorCode: string = "BAD_REQUEST"
  ) {
    super(message, statusCode); // Call the base class constructor with the message and status code
    this.name = "ForbiddenError"; // Assign the name of this specific error type
    this.errorCode = errorCode; // Set the error code (default to "BAD_REQUEST")
  }
}

// BadRequestError class extends ClientError and represents a 400 error (bad request)
export class TooManyRequestsError extends ClientError {
  // Constructor sets the message and default status code (429)
  constructor(
    message: string,
    statusCode: number = 429,
    errorCode: string = "BAD_REQUEST"
  ) {
    super(message, statusCode); // Call the base class constructor with the message and status code
    this.name = "TooManyRequestsError"; // Assign the name of this specific error type
    this.errorCode = errorCode; // Set the error code (default to "BAD_REQUEST")
  }
}

// ConflictError class extends ClientError and represents a 409 error (conflict)
export class ConflictError extends ClientError {
  // Constructor sets the message and default status code (409)
  constructor(
    message: string,
    statusCode: number = 409,
    errorCode: string = "BAD_REQUEST"
  ) {
    super(message, statusCode); // Call the base class constructor with the message and status code
    this.name = "ConflictError"; // Assign the name of this specific error type
    this.errorCode = errorCode; // Set the error code (default to "BAD_REQUEST")
  }
}

// InternalServerError class extends ClientError and represents a 500 error (internal server error)
export class InternalServerError extends ClientError {
  // Constructor sets the message and default status code (500)
  constructor(
    message: string,
    statusCode: number = 500,
    errorCode: string = "BAD_REQUEST"
  ) {
    super(message, statusCode); // Call the base class constructor with the message and status code
    this.name = "InternalServerError"; // Assign the name of this specific error type
    this.errorCode = errorCode; // Set the error code (default to "BAD_REQUEST")
  }
}
