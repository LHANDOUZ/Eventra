import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Mongoose } from "mongoose";

export enum Role{
    USER = 'user',
    ADMIN = 'admin',
}

@Schema({timestamps: true})

export class User {
    @Prop()
    name: string

    @Prop()
    email: string

    @Prop()
    passwordHash: string

    @Prop({type: String, enum: Role, default: Role.USER})
    role: Role
}

export type UserDocument = HydratedDocument<User>

export const UserSchema = SchemaFactory.createForClass(User)