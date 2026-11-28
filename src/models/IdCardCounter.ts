import mongoose, { Schema, type Model } from "mongoose";
type Counter = { key:string; value:number };
const schema=new Schema<Counter>({key:{type:String,required:true,unique:true},value:{type:Number,required:true,default:0,min:0}},{timestamps:true,strict:"throw"});
const IdCardCounter=(mongoose.models.IdCardCounter as Model<Counter>)||mongoose.model<Counter>("IdCardCounter",schema);
export default IdCardCounter;
