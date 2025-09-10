import { Resolver, Query, Mutation, Arg, Ctx, Authorized } from 'type-graphql';
import {
  Payment,
  Subscription,
  Price,
  CheckoutSession,
  BillingPortalSession,
  PaymentIntent,
  CreatePaymentInput,
  CreateSubscriptionInput,
  CreateCheckoutSessionInput,
  PaymentStatus,
  SubscriptionStatus,
  PlanType,
} from '../schema/payment.schema';
import { PaymentModel } from '../models/payment.model';
import { SubscriptionModel } from '../models/subscription.model';
import { UserModel } from '../models/user.model';
import { stripeService } from '../services/stripe.service';
import { Context } from '../types/context';

@Resolver()
export class PaymentResolver {
  @Authorized()
  @Query(() => [Payment])
  async myPayments(@Ctx() ctx: Context): Promise<Payment[]> {
    if (!ctx.user) throw new Error('Not authenticated');

    const payments = await PaymentModel.find({ userId: ctx.user.userId });
    return payments.map(payment => ({
      id: payment.id,
      userId: payment.userId.toString(),
      stripePaymentIntentId: payment.stripePaymentIntentId,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      description: payment.description,
      receiptUrl: payment.receiptUrl,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
    }));
  }

  @Authorized()
  @Query(() => Subscription, { nullable: true })
  async mySubscription(@Ctx() ctx: Context): Promise<Subscription | null> {
    if (!ctx.user) throw new Error('Not authenticated');

    const subscription = await SubscriptionModel.findOne({
      userId: ctx.user.userId,
      status: SubscriptionStatus.ACTIVE,
    });

    if (!subscription) return null;

    return {
      id: subscription.id,
      userId: subscription.userId.toString(),
      stripeCustomerId: subscription.stripeCustomerId,
      stripeSubscriptionId: subscription.stripeSubscriptionId,
      stripePriceId: subscription.stripePriceId,
      planType: subscription.planType,
      status: subscription.status,
      currentPeriodStart: subscription.currentPeriodStart,
      currentPeriodEnd: subscription.currentPeriodEnd,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      canceledAt: subscription.canceledAt,
      createdAt: subscription.createdAt,
      updatedAt: subscription.updatedAt,
    };
  }

  @Query(() => [Price])
  async availablePrices(): Promise<Price[]> {
    const prices = await stripeService.getPrices();
    return prices.map(price => ({
      id: price.id,
      productId: typeof price.product === 'string' ? price.product : price.product.id,
      productName: typeof price.product === 'string' ? '' : price.product.name,
      productDescription: typeof price.product === 'string' ? undefined : price.product.description || undefined,
      unitAmount: price.unit_amount ? price.unit_amount / 100 : 0,
      currency: price.currency,
      interval: price.recurring?.interval,
      active: price.active,
    }));
  }

  @Authorized()
  @Mutation(() => PaymentIntent)
  async createPaymentIntent(
    @Arg('input') input: CreatePaymentInput,
    @Ctx() ctx: Context
  ): Promise<PaymentIntent> {
    if (!ctx.user) throw new Error('Not authenticated');

    // Get or create Stripe customer
    const user = await UserModel.findById(ctx.user.userId);
    if (!user) throw new Error('User not found');

    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripeService.createCustomer(
        user.email,
        `${user.firstName} ${user.lastName}`,
        user.id
      );
      customerId = customer.id;
      user.stripeCustomerId = customerId;
      await user.save();
    }

    // Create payment intent
    const paymentIntent = await stripeService.createPaymentIntent(
      input.amount,
      input.currency || 'usd',
      customerId,
      {
        userId: user.id,
        description: input.description || '',
      }
    );

    // Save payment record
    await PaymentModel.create({
      userId: user.id,
      stripePaymentIntentId: paymentIntent.id,
      stripeCustomerId: customerId,
      amount: input.amount,
      currency: input.currency || 'usd',
      status: PaymentStatus.PENDING,
      description: input.description,
    });

    return {
      clientSecret: paymentIntent.client_secret!,
      paymentIntentId: paymentIntent.id,
      amount: input.amount,
      currency: input.currency || 'usd',
    };
  }

  @Authorized()
  @Mutation(() => CheckoutSession)
  async createCheckoutSession(
    @Arg('input') input: CreateCheckoutSessionInput,
    @Ctx() ctx: Context
  ): Promise<CheckoutSession> {
    if (!ctx.user) throw new Error('Not authenticated');

    // Get or create Stripe customer
    const user = await UserModel.findById(ctx.user.userId);
    if (!user) throw new Error('User not found');

    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripeService.createCustomer(
        user.email,
        `${user.firstName} ${user.lastName}`,
        user.id
      );
      customerId = customer.id;
      user.stripeCustomerId = customerId;
      await user.save();
    }

    // Create checkout session
    const session = await stripeService.createCheckoutSession(
      input.priceId,
      customerId,
      input.successUrl,
      input.cancelUrl,
      input.mode as 'payment' | 'subscription'
    );

    return {
      sessionId: session.id,
      url: session.url!,
    };
  }

  @Authorized()
  @Mutation(() => Subscription)
  async createSubscription(
    @Arg('input') input: CreateSubscriptionInput,
    @Ctx() ctx: Context
  ): Promise<Subscription> {
    if (!ctx.user) throw new Error('Not authenticated');

    // Get or create Stripe customer
    const user = await UserModel.findById(ctx.user.userId);
    if (!user) throw new Error('User not found');

    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripeService.createCustomer(
        user.email,
        `${user.firstName} ${user.lastName}`,
        user.id
      );
      customerId = customer.id;
      user.stripeCustomerId = customerId;
      await user.save();
    }

    // Check for existing active subscription
    const existingSubscription = await SubscriptionModel.findOne({
      userId: user.id,
      status: SubscriptionStatus.ACTIVE,
    });

    if (existingSubscription) {
      throw new Error('User already has an active subscription');
    }

    // Create Stripe subscription
    const stripeSubscription = await stripeService.createSubscription(
      customerId,
      input.priceId
    );

    // Determine plan type based on price (you should map this based on your pricing)
    const planType = PlanType.STARTER; // This should be determined based on priceId

    // Save subscription to database
    const subscription = await SubscriptionModel.create({
      userId: user.id,
      stripeCustomerId: customerId,
      stripeSubscriptionId: stripeSubscription.id,
      stripePriceId: input.priceId,
      planType,
      status: stripeSubscription.status as SubscriptionStatus,
      currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
      currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
    });

    return {
      id: subscription.id,
      userId: subscription.userId.toString(),
      stripeCustomerId: subscription.stripeCustomerId,
      stripeSubscriptionId: subscription.stripeSubscriptionId,
      stripePriceId: subscription.stripePriceId,
      planType: subscription.planType,
      status: subscription.status,
      currentPeriodStart: subscription.currentPeriodStart,
      currentPeriodEnd: subscription.currentPeriodEnd,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      canceledAt: subscription.canceledAt,
      createdAt: subscription.createdAt,
      updatedAt: subscription.updatedAt,
    };
  }

  @Authorized()
  @Mutation(() => Subscription)
  async cancelSubscription(@Ctx() ctx: Context): Promise<Subscription> {
    if (!ctx.user) throw new Error('Not authenticated');

    const subscription = await SubscriptionModel.findOne({
      userId: ctx.user.userId,
      status: SubscriptionStatus.ACTIVE,
    });

    if (!subscription) {
      throw new Error('No active subscription found');
    }

    // Cancel in Stripe
    const canceledStripeSubscription = await stripeService.cancelSubscription(
      subscription.stripeSubscriptionId
    );

    // Update local record
    subscription.status = canceledStripeSubscription.status as SubscriptionStatus;
    subscription.cancelAtPeriodEnd = canceledStripeSubscription.cancel_at_period_end;
    subscription.canceledAt = canceledStripeSubscription.canceled_at
      ? new Date(canceledStripeSubscription.canceled_at * 1000)
      : undefined;
    await subscription.save();

    return {
      id: subscription.id,
      userId: subscription.userId.toString(),
      stripeCustomerId: subscription.stripeCustomerId,
      stripeSubscriptionId: subscription.stripeSubscriptionId,
      stripePriceId: subscription.stripePriceId,
      planType: subscription.planType,
      status: subscription.status,
      currentPeriodStart: subscription.currentPeriodStart,
      currentPeriodEnd: subscription.currentPeriodEnd,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      canceledAt: subscription.canceledAt,
      createdAt: subscription.createdAt,
      updatedAt: subscription.updatedAt,
    };
  }

  @Authorized()
  @Mutation(() => BillingPortalSession)
  async createBillingPortalSession(
    @Arg('returnUrl') returnUrl: string,
    @Ctx() ctx: Context
  ): Promise<BillingPortalSession> {
    if (!ctx.user) throw new Error('Not authenticated');

    const user = await UserModel.findById(ctx.user.userId);
    if (!user || !user.stripeCustomerId) {
      throw new Error('No Stripe customer found for user');
    }

    const session = await stripeService.createBillingPortalSession(
      user.stripeCustomerId,
      returnUrl
    );

    return {
      url: session.url,
    };
  }
}