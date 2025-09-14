import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './user.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}
  async create(createUserDto: CreateUserDto) {
    const existingUser = await this.userModel
      .findOne({ email: createUserDto.email })
      .exec();
    if (existingUser) {
      return { message: 'User already exists', data: existingUser };
    }
    const user = new this.userModel(createUserDto);
    if (!user) {
      return { message: 'User not created', data: user };
    }
    return user.save();
  }

  async findAll() {
    const user = await this.userModel.find().exec();
    if (!user) {
      return { message: 'Users found', data: user };
    }
    return user;
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid user ID');
    }
    const user = await this.userModel.findOne({ _id: id }).exec();
    if (!user) {
      return { message: 'User not found', data: user };
    }
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    if (updateUserDto.email) {
      const existingUser = await this.userModel
        .findOne({ email: updateUserDto.email })
        .exec();
      if (existingUser && existingUser._id != id) {
        return { message: 'Email already in use', data: existingUser };
      }
    }

    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .exec();
    if (!updatedUser) {
      return { message: 'User not found', data: updatedUser };
    }
    return { message: 'User updated', data: updatedUser };
  }

  async remove(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid user ID');
    }
    const deletedUser = await this.userModel.findByIdAndDelete(id).exec();
    if (!deletedUser) {
      return { message: 'User not found', data: deletedUser };
    }
    return { message: 'User deleted', data: deletedUser };
  }
}
