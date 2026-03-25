declare namespace NestAPI {
  interface User {
    id: number;
    name: string;
    email: string;
    password: string;
    bio?: string;
  }

  type CreateUserDTO = Omit<User, 'id'>;

  type UpdateUserDTO = Partial<CreateUserDTO>;
}
