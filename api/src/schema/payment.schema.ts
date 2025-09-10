import { ObjectType, Field, ID, InputType, registerEnumType, Float } from 'type-graphql';
import { IsEmail, MinLength, IsNumber, IsOptional } from 'class-validator';

// Enums
export enum PlanType {
  FREE = 'free',
  STARTER = 'starter',
  PROFESSIONAL = 'professional',
  ENTERPRISE = 'enterprise',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  CANCELED = 'canceled',
  PAST_DUE = 'past_due',
  UNPAID = 'unpaid',
  TRIALING = 'trialing',
}

// Register enums with GraphQL
registerEnumType(PlanType, {
  name: 'PlanType',
  description: 'Available subscription plans',
});

registerEnumType(PaymentStatus, {
  name: 'PaymentStatus',
  description: 'Payment status',
});

registerEnumType(SubscriptionStatus, {
  name: 'SubscriptionStatus',
  description: 'Subscription status',
});

// Object Types
@ObjectType()
export class Payment {
  @Field(() => ID)
  id!: string;

  @Field()
  userId!: string;

  @Field()
  stripePaymentIntentId!: string;

  @Field(() => Float)
  amount!: number;

  @Field()
  currency!: string;

  @Field(() => PaymentStatus)
  status!: PaymentStatus;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  receiptUrl?: string;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}

@ObjectType()
export class Subscription {
  @Field(() => ID)
  id!: string;

  @Field()
  userId!: string;

  @Field()
  stripeCustomerId!: string;

  @Field()
  stripeSubscriptionId!: string;

  @Field()
  stripePriceId!: string;

  @Field(() => PlanType)
  planType!: PlanType;

  @Field(() => SubscriptionStatus)
  status!: SubscriptionStatus;

  @Field()
  currentPeriodStart!: Date;

  @Field()
  currentPeriodEnd!: Date;

  @Field({ nullable: true })
  cancelAtPeriodEnd?: boolean;

  @Field({ nullable: true })
  canceledAt?: Date;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}

@ObjectType()
export class Price {
  @Field(() => ID)
  id!: string;

  @Field()
  productId!: string;

  @Field()
  productName!: string;

  @Field({ nullable: true })
  productDescription?: string;

  @Field(() => Float)
  unitAmount!: number;

  @Field()
  currency!: string;

  @Field({ nullable: true })
  interval?: string;

  @Field()
  active!: boolean;
}

@ObjectType()
export class CheckoutSession {
  @Field()
  sessionId!: string;

  @Field()
  url!: string;
}

@ObjectType()
export class BillingPortalSession {
  @Field()
  url!: string;
}

@ObjectType()
export class PaymentIntent {
  @Field()
  clientSecret!: string;

  @Field()
  paymentIntentId!: string;

  @Field(() => Float)
  amount!: number;

  @Field()
  currency!: string;
}

// Input Types
@InputType()
export class CreatePaymentInput {
  @Field(() => Float)
  @IsNumber()
  amount!: number;

  @Field({ nullable: true })
  @IsOptional()
  currency?: string;

  @Field({ nullable: true })
  @IsOptional()
  description?: string;
}

@InputType()
export class CreateSubscriptionInput {
  @Field()
  priceId!: string;
}

@InputType()
export class CreateCheckoutSessionInput {
  @Field()
  priceId!: string;

  @Field()
  successUrl!: string;

  @Field()
  cancelUrl!: string;

  @Field({ defaultValue: 'subscription' })
  mode?: 'payment' | 'subscription';
}