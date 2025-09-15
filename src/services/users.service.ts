import { ConflictException, Injectable } from '@nestjs/common';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserRepository } from '../repositories/user.repository';
import { ObjectId } from 'mongodb';
@Injectable()
export class UsersService {
  constructor(private readonly userRepo: UserRepository) {}
  async create(createUserDto: CreateUserDto) {
    const existingUser = await this.userRepo.findByEmail(createUserDto.email);
    if (existingUser) {
      // return { message: 'User already exists', data: existingUser };
      throw new ConflictException('User with this email already exists');
    }
    const user = this.userRepo.create(createUserDto);
    if (!user) {
      throw new ConflictException('Error creating user');
    }
    return this.userRepo.save(user);
  }

  async findAll() {
    const user = await this.userRepo.find();
    if (!user) {
      return { message: 'Users not found', data: user };
    }

    return { message: 'Users found', data: user };
  }

  async findOne(id: string) {
    if (id && !ObjectId.isValid(id)) {
      return { message: 'Invalid user ID', data: null };
    }
    const user = await this.userRepo.findById(id);
    if (!user) {
      return { message: 'User not found', data: user };
    }
    return { message: 'User found', data: user };
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    if (id && !ObjectId.isValid(id)) {
      return { message: 'Invalid user ID', data: null };
    }
    if (updateUserDto.email) {
      const existingUser = await this.userRepo.findByEmail(updateUserDto.email);
      if (existingUser && existingUser._id.toString() !== id) {
        return { message: 'Email already in use', data: existingUser };
      }
    }
    const user = await this.userRepo.findById(id);
    if (!user) {
      return { message: 'User not found', data: null };
    }
    Object.assign(user, updateUserDto);
    const updatedUser = await this.userRepo.save(user);
    if (!updatedUser) {
      return {
        message: 'There was an error while updating user.',
        data: updatedUser,
      };
    }
    return { message: 'User updated', data: updatedUser };
  }

  async remove(id: string) {
    if (!id) {
      return { message: 'ID is a required field.', data: null };
    }
    if (!ObjectId.isValid(id)) {
      return { message: 'Invalid user ID', data: null };
    }
    const user = await this.userRepo.findById(id);
    if (!user) {
      return { message: 'User not found', data: null };
    }
    const deletedUser = await this.userRepo.delete(user);
    if (deletedUser.affected === 0) {
      return { message: 'User not deleted', data: null };
    }
    return {
      message: 'User deleted',
      deletedUserAffected: deletedUser.affected,
      data: user,
    };
  }
  async deleteUserWithNullFields() {
    const result = await this.userRepo.deleteMany({
      $or: [{ name: null }, { email: null }, { age: null }],
    });
    if (result.deletedCount === 0) {
      return {
        message: 'No users with null fields found to delete',
        deletedCount: result.deletedCount,
      };
    }
    return {
      message: 'Deleted rows with null fields successfully',
      deletedCount: result.deletedCount,
    };
  }
}
