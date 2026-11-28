import mongoose, { Schema, type Model, type InferSchemaType } from "mongoose";
const studentSchema=new Schema({
  studentNumber:{type:String,unique:true,sparse:true,index:true},
  idCardNumber:{type:String,trim:true,unique:true,sparse:true,index:true},
  fullName:{type:String,required:true,trim:true,maxlength:160,index:true},
  dateOfBirth:{type:Date},
  gender:{type:String,enum:["M","F","OTHER","UNSPECIFIED"],default:"UNSPECIFIED"},
  fatherName:{type:String,trim:true,maxlength:160},
  motherName:{type:String,trim:true,maxlength:160},
  phoneNumbers:{type:[String],default:[]},
  email:{type:String,lowercase:true,trim:true},
  address:{type:String,trim:true,maxlength:2000},
  qualification:{type:String,trim:true,maxlength:120},
  photoUrl:{type:String},
  status:{type:String,enum:["ACTIVE","INACTIVE","ARCHIVED"],default:"ACTIVE",index:true},
  source:{type:String,enum:["MANUAL","IMPORT","MIGRATION"],default:"MANUAL"},
  sourceReferences:{type:[String],default:[]},
  createdBy:{type:Schema.Types.ObjectId,ref:"User"},
  updatedBy:{type:Schema.Types.ObjectId,ref:"User"}
},{timestamps:true,strict:"throw"});
studentSchema.index({fullName:"text",fatherName:"text",phoneNumbers:"text"});
export type StudentDocument=InferSchemaType<typeof studentSchema>;
const Student=(mongoose.models.Student as Model<StudentDocument>)||mongoose.model<StudentDocument>("Student",studentSchema);
export default Student;
