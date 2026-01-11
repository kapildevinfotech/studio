import { google } from 'googleapis';
import { JWT } from 'google-auth-library';

// Scopes required for Google Sheets API
const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

// Function to get authenticated Google Sheets client
export async function getGoogleSheetsClient() {
  const client_email = process.env.GOOGLE_SHEETS_CLIENT_EMAIL;
  const private_key = process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!client_email || !private_key) {
    throw new Error('Missing Google Sheets API credentials in .env.local');
  }

  const auth = new JWT({
    email: client_email,
    key: private_key,
    scopes: SCOPES,
  });

  await auth.authorize();
  return auth;
}
