import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsNumber, IsString, Min, MinLength } from 'class-validator';

export class PlanTripDto {
  @IsString()
  @MinLength(1)
  destination!: string;

  @Type(() => Number)
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  budget!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  days!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  travelers!: number;

  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsNotEmpty()
  sessionId: string;
}

export class ChatTripDto {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @IsString()
  @IsNotEmpty()
  message: string;
}