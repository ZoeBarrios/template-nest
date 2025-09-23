import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

import { Types } from "mongoose";

@Schema()
export class User {

    _id: Types.ObjectId;

    @Prop({
        unique: true,
        index:true
    })
    email: string;

    @Prop()
    password:string;

    @Prop({
        unique:true,
        index:true
    })
    username: string;

}

export const UserSchema = SchemaFactory.createForClass(User);
