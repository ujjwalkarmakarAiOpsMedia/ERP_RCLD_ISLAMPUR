import "dotenv/config";
import mongoose from "mongoose";
import { hash } from "bcryptjs";
import { z } from "zod";
import User from "../src/models/User";

const input=z.object({
  MONGODB_URI:z.string().min(1),
  SUPER_ADMIN_NAME:z.string().trim().min(2).max(120),
  SUPER_ADMIN_EMAIL:z.string().email().transform(v=>v.toLowerCase()),
  SUPER_ADMIN_PASSWORD:z.string().min(12).max(200)
});
async function main(){
  const parsed=input.safeParse(process.env);
  if(!parsed.success){ console.error("Set MONGODB_URI, SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL and a SUPER_ADMIN_PASSWORD of at least 12 characters."); process.exitCode=1; return; }
  await mongoose.connect(parsed.data.MONGODB_URI);
  try {
    const existing=await User.exists({role:"SUPER_ADMIN"});
    if(existing) throw new Error("A Super Admin already exists. Bootstrap is one-time and will not create another.");
    const passwordHash=await hash(parsed.data.SUPER_ADMIN_PASSWORD,12);
    await User.create({name:parsed.data.SUPER_ADMIN_NAME,email:parsed.data.SUPER_ADMIN_EMAIL,passwordHash,role:"SUPER_ADMIN",status:"ACTIVE",permissions:[]});
    console.log("Initial Super Admin created. Remove bootstrap credentials from the environment now.");
  } finally { await mongoose.disconnect(); }
}
main().catch(error=>{ console.error(error instanceof Error?error.message:"Bootstrap failed"); process.exitCode=1; });
