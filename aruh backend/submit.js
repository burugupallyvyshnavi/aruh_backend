// api/submit.js
import { MongoClient } from "mongodb";

let client;
let clientPromise;

// Reuse Mongo client between calls (Vercel optimization)
function getClient() {
  if (!clientPromise) {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error("MONGO_URI is not set");
    client = new MongoClient(uri);
    clientPromise = client.connect();
  }
  return clientPromise;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Only POST allowed" });
  }

  try {
    const body = req.body || {};

    const client = await getClient();
    const db = client.db("aruhDB");          // database name
    const leads = db.collection("leads");    // ONE collection

    const doc = {
      ...body,
      submittedAt: new Date()
    };

    const result = await leads.insertOne(doc);

    return res.status(200).json({
      message: "Form submitted successfully ✅",
      id: result.insertedId
    });
  } catch (err) {
    console.error("Error saving lead:", err);
    return res.status(500).json({ message: "Error saving data" });
  }
}
