import { Resolver, Mutation, Arg } from 'type-graphql';
import { CreateUserInput, LoginInput, AuthResponse } from '../schema/user.schema';
import { UserModel } from '../models/user.model';
import { signJWT } from '../utils/jwt';

@Resolver()
export class AuthResolver {
  @Mutation(() => AuthResponse)
  async register(@Arg('input') input: CreateUserInput): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await UserModel.findOne({ email: input.email });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Create new user
    const user = await UserModel.create(input);

    // Generate token
    const token = signJWT({
      userId: user.id,
      email: user.email,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }

  @Mutation(() => AuthResponse)
  async login(@Arg('input') input: LoginInput): Promise<AuthResponse> {
    // Find user
    const user = await UserModel.findOne({ email: input.email });
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isValid = await user.comparePassword(input.password);
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    // Generate token
    const token = signJWT({
      userId: user.id,
      email: user.email,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }
}