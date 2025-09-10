import { getModelForClass, prop, Ref } from '@typegoose/typegoose';
import { User } from './user.model';

export enum SubscriptionStatus {
  ACTIVE = 'active',
  CANCELED = 'canceled',
  PAST_DUE = 'past_due',
  UNPAID = 'unpaid',
  TRIALING = 'trialing',
}

export enum PlanType {
  FREE = 'free',
  STARTER = 'starter',
  PROFESSIONAL = 'professional',
  ENTERPRISE = 'enterprise',
}

export class Subscription {
  @prop({ ref: () => User, required: true })
  public userId!: Ref<User>;

  @prop({ required: true })
  public stripeCustomerId!: string;

  @prop({ required: true })
  public stripeSubscriptionId!: string;

  @prop({ required: true })
  public stripePriceId!: string;

  @prop({ enum: PlanType, required: true })
  public planType!: PlanType;

  @prop({ enum: SubscriptionStatus, required: true })
  public status!: SubscriptionStatus;

  @prop({ required: true })
  public currentPeriodStart!: Date;

  @prop({ required: true })
  public currentPeriodEnd!: Date;

  @prop()
  public cancelAtPeriodEnd?: boolean;

  @prop()
  public canceledAt?: Date;

  @prop({ default: Date.now })
  public createdAt!: Date;

  @prop({ default: Date.now })
  public updatedAt!: Date;
}

export const SubscriptionModel = getModelForClass(Subscription);