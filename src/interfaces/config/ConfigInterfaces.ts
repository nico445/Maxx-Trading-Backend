// Definimos un tipo para las variables de configuración, esto asegura que siempre usamos las propiedades correctas
export interface Config {
  port: {
    port: number; // The port number on which the server will run
  };
  url_back: {
    url_base: string; // The base URL for the backend
    url_large_trader: string;
    url_maxx_merghetti: string;
  };
  db: {
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
    environment: string;
  };
  superadmin: {
    email: string; // Email address for the superadmin account
    password: string; // Password for the superadmin account
  };
  google: {
    client_id: string; // Google OAuth client ID
    client_secret: string; // Google OAuth client secret
  };
  nodemailer: {
    email: string; // Email address used for sending emails via Nodemailer
    app_password: string; // App-specific password for the email account
  };
  jwt: {
    secret_key: string; // Secret key for signing and verifying JSON Web Tokens
  };
  cludinary: {
    cloud_name: string; // Cloudinary cloud name
    apy_key: string; // Cloudinary API key
    secret_key: string; // Cloudinary secret key
    url: string; // Cloudinary base URL
  };
  stripe: {
    private_key: string; // Stripe private key for API operations
    endpoint_secret: string; // Stripe endpoint secret for webhook verification
  };
  twilio: {
    accountSid: string; // Twilio account SID for authentication
    authToken: string; // Twilio authentication token
    fromPhone: string; // Phone number used for sending messages via Twilio
  };
  redis: {
    url: string; // Hostname for the Redis server
  };
  code: {
    send_message: string; // Code for sending a message
  };
  firebase: {
    project_id: string;

    private_key: string;
    client_email: string;
  };
}
