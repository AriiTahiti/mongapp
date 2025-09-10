import { Request, Response } from 'express';
import Stripe from 'stripe';
import { stripeService } from '../services/stripe.service';
import { PaymentModel, PaymentStatus } from '../models/payment.model';
import { SubscriptionModel, SubscriptionStatus, PlanType } from '../models/subscription.model';
import { UserModel } from '../models/user.model';

export const handleStripeWebhook = async (req: Request, res: Response) => {
  const signature = req.headers['stripe-signature'] as string;

  if (!signature) {
    console.error('No Stripe signature found');
    return res.status(400).send('No signature');
  }

  let event: Stripe.Event;

  try {
    // Construct the event using raw body
    event = stripeService.constructWebhookEvent(req.body, signature);
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    return res.status(400).send(`Webhook Error: ${error}`);
  }

  console.log(`Received Stripe webhook: ${event.type}`);

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error(`Error processing webhook ${event.type}:`, error);
    res.status(500).send('Webhook processing failed');
  }
};

async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  console.log('Payment intent succeeded:', paymentIntent.id);

  const payment = await PaymentModel.findOne({
    stripePaymentIntentId: paymentIntent.id,
  });

  if (payment) {
    payment.status = PaymentStatus.SUCCEEDED;
    payment.receiptUrl = paymentIntent.charges.data[0]?.receipt_url || undefined;
    await payment.save();
    console.log(`Updated payment ${payment.id} to succeeded`);
  }
}

async function handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
  console.log('Payment intent failed:', paymentIntent.id);

  const payment = await PaymentModel.findOne({
    stripePaymentIntentId: paymentIntent.id,
  });

  if (payment) {
    payment.status = PaymentStatus.FAILED;
    await payment.save();
    console.log(`Updated payment ${payment.id} to failed`);
  }
}

async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
  console.log('Subscription created:', subscription.id);

  // Get customer to find user
  const customer = await stripeService.getCustomer(subscription.customer as string);
  if (!customer || !customer.metadata?.userId) {
    console.error('Customer not found or missing userId metadata');
    return;
  }

  const userId = customer.metadata.userId;
  const priceId = subscription.items.data[0]?.price.id;

  if (!priceId) {
    console.error('No price ID found in subscription');
    return;
  }

  // Determine plan type based on price ID (you should implement proper mapping)
  const planType = determinePlanTypeFromPriceId(priceId);

  // Create or update subscription record
  await SubscriptionModel.findOneAndUpdate(
    { stripeSubscriptionId: subscription.id },
    {
      userId,
      stripeCustomerId: subscription.customer as string,
      stripeSubscriptionId: subscription.id,
      stripePriceId: priceId,
      planType,
      status: subscription.status as SubscriptionStatus,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
    },
    { upsert: true, new: true }
  );

  console.log(`Created/updated subscription for user ${userId}`);
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  console.log('Subscription updated:', subscription.id);

  const existingSubscription = await SubscriptionModel.findOne({
    stripeSubscriptionId: subscription.id,
  });

  if (!existingSubscription) {
    console.error(`Subscription ${subscription.id} not found in database`);
    return;
  }

  existingSubscription.status = subscription.status as SubscriptionStatus;
  existingSubscription.currentPeriodStart = new Date(subscription.current_period_start * 1000);
  existingSubscription.currentPeriodEnd = new Date(subscription.current_period_end * 1000);
  existingSubscription.cancelAtPeriodEnd = subscription.cancel_at_period_end;
  
  if (subscription.canceled_at) {
    existingSubscription.canceledAt = new Date(subscription.canceled_at * 1000);
  }

  await existingSubscription.save();
  console.log(`Updated subscription ${subscription.id}`);
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  console.log('Subscription deleted:', subscription.id);

  const existingSubscription = await SubscriptionModel.findOne({
    stripeSubscriptionId: subscription.id,
  });

  if (existingSubscription) {
    existingSubscription.status = SubscriptionStatus.CANCELED;
    existingSubscription.canceledAt = new Date();
    await existingSubscription.save();
    console.log(`Marked subscription ${subscription.id} as canceled`);
  }
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  console.log('Invoice payment succeeded:', invoice.id);

  if (invoice.subscription) {
    const subscription = await SubscriptionModel.findOne({
      stripeSubscriptionId: invoice.subscription as string,
    });

    if (subscription && subscription.status !== SubscriptionStatus.ACTIVE) {
      subscription.status = SubscriptionStatus.ACTIVE;
      await subscription.save();
      console.log(`Reactivated subscription ${subscription.stripeSubscriptionId}`);
    }
  }
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  console.log('Invoice payment failed:', invoice.id);

  if (invoice.subscription) {
    const subscription = await SubscriptionModel.findOne({
      stripeSubscriptionId: invoice.subscription as string,
    });

    if (subscription) {
      subscription.status = SubscriptionStatus.PAST_DUE;
      await subscription.save();
      console.log(`Marked subscription ${subscription.stripeSubscriptionId} as past due`);
    }
  }
}

// Helper function to determine plan type from price ID
// You should implement this based on your actual price IDs
function determinePlanTypeFromPriceId(priceId: string): PlanType {
  // This is a simple example - you should map your actual price IDs
  if (priceId.includes('starter') || priceId.includes('basic')) {
    return PlanType.STARTER;
  } else if (priceId.includes('professional') || priceId.includes('pro')) {
    return PlanType.PROFESSIONAL;
  } else if (priceId.includes('enterprise')) {
    return PlanType.ENTERPRISE;
  }
  return PlanType.STARTER; // Default fallback
}