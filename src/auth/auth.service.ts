import { Injectable } from "@nestjs/common";
import { Model } from "mongoose";
import { UserDocument } from "../users/user.schema.js";

@Injectable()

export class AuthService {
    constructor( private readonly userModel: Model<UserDocument>) {}
}