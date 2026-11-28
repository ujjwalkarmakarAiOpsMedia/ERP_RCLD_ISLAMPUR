import mongoose,{Schema,type Model} from "mongoose";
const schema=new Schema({
  studentId:{type:Schema.Types.ObjectId,ref:"Student",required:true,index:true},
  code:{type:String,required:true,trim:true,uppercase:true},
  normalizedCode:{type:String,required:true,unique:true,index:true},
  type:{type:String,enum:["LEGACY_STUDENT","REGISTRATION","FORM","ADMISSION","OTHER"],required:true},
  source:{type:String,enum:["MANUAL","IMPORT","MIGRATION"],default:"MANUAL"},
  isPrimary:{type:Boolean,default:false}
},{timestamps:true,strict:"throw"});
schema.index({studentId:1,isPrimary:1});
const StudentIdentifier=(mongoose.models.StudentIdentifier as Model<any>)||mongoose.model("StudentIdentifier",schema);
export default StudentIdentifier;
