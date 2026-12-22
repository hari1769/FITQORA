import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { LoginDto } from './login.dto.js';
import { RegisterDto } from './register.dto.js';

describe('Auth DTO ValidationPipe', () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });

  it('rejects empty register body with 400', async () => {
    await expect(
      pipe.transform({}, { type: 'body', metatype: RegisterDto }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects whitespace-only name, bad email, and short password on register', async () => {
    await expect(
      pipe.transform(
        { name: '   ', email: 'not-an-email', password: '12345' },
        { type: 'body', metatype: RegisterDto },
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('accepts valid register body with 6-character password and trims fields', async () => {
    const result = (await pipe.transform(
      { name: '  Jane Doe  ', email: '  jane@example.com  ', password: '123456' },
      { type: 'body', metatype: RegisterDto },
    )) as RegisterDto;

    expect(result.name).toBe('Jane Doe');
    expect(result.email).toBe('jane@example.com');
    expect(result.password).toBe('123456');
  });

  it('rejects unexpected properties on register', async () => {
    await expect(
      pipe.transform(
        {
          name: 'Jane',
          email: 'jane@example.com',
          password: '123456',
          role: 'admin',
        },
        { type: 'body', metatype: RegisterDto },
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects empty login body and bad email with 400', async () => {
    await expect(
      pipe.transform({}, { type: 'body', metatype: LoginDto }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      pipe.transform(
        { email: 'bad-email', password: 'secret' },
        { type: 'body', metatype: LoginDto },
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('accepts valid login body', async () => {
    const result = (await pipe.transform(
      { email: '  jane@example.com ', password: 'secret' },
      { type: 'body', metatype: LoginDto },
    )) as LoginDto;

    expect(result.email).toBe('jane@example.com');
    expect(result.password).toBe('secret');
  });
});
