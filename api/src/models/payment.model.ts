import { getModelForClass, prop, Ref } from '@typegoose/typegoose';
import { User } from './user.model';

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export class Payment {
  @prop({ ref: () => User, required: true })
  public userId!: Ref<User>;

  @prop({ required: true })
  public stripePaymentIntentId!: string;

  @prop()
  public stripeCustomerId?: string;

  @prop({ required: true })
  public amount!: number;

  @prop({ required: true, default: 'usd' })
  public currency!: string;

  @prop({ enum: PaymentStatus, required: true })
  public status!: PaymentStatus;

  @prop()
  public description?: string;

  @prop()
  public receiptUrl?: string;

  @prop()
  public metadata?: Record<string, any>;

  @prop({ default: Date.now })
  public createdAt!: Date;

  @prop({ default: Date.now })
  public updatedAt!: Date;
}

export const PaymentModel = getModelForClass(Payment);