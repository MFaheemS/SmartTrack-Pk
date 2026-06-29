import twilio from "twilio";
import admin from "firebase-admin";

let twilioClient: ReturnType<typeof twilio> | null = null;
let firebaseInitialized = false;

function getTwilio() {
  if (!twilioClient && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
  return twilioClient;
}

function getFirebase() {
  if (!firebaseInitialized && process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
    firebaseInitialized = true;
  }
  return firebaseInitialized ? admin.messaging() : null;
}

export async function sendWhatsAppNotification(to: string, message: string) {
  const client = getTwilio();
  if (!client) {
    console.log(`[WhatsApp mock] To: ${to} | Message: ${message}`);
    return;
  }
  await client.messages.create({
    from: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`,
    to: `whatsapp:${to}`,
    body: message,
  });
}

export async function sendSmsNotification(to: string, message: string) {
  const client = getTwilio();
  if (!client) {
    console.log(`[SMS mock] To: ${to} | Message: ${message}`);
    return;
  }
  await client.messages.create({
    from: process.env.TWILIO_SMS_FROM!,
    to,
    body: message,
  });
}

export async function sendPushNotification(fcmToken: string, title: string, body: string) {
  const messaging = getFirebase();
  if (!messaging) {
    console.log(`[Push mock] Token: ${fcmToken} | ${title}: ${body}`);
    return;
  }
  await messaging.send({ token: fcmToken, notification: { title, body } });
}
