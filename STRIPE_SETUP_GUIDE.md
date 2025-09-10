# 🚀 Stripe Payment Integration Setup Guide

This guide walks you through setting up Stripe payments in your MongApp project.

## 📋 Prerequisites

1. **Stripe Account**: Create a free account at [stripe.com](https://stripe.com)
2. **MongoDB**: Running database instance
3. **Node.js**: Version 16+ installed

## 🔧 Step 1: Stripe Account Setup

### 1.1 Get Your API Keys

1. Log into your Stripe Dashboard
2. Go to **Developers** → **API Keys**
3. Copy your **Publishable Key** and **Secret Key**
4. For testing, use the keys that start with `pk_test_` and `sk_test_`

### 1.2 Create Products and Prices

1. Go to **Products** in your Stripe Dashboard
2. Click **Add Product**
3. Create products like:
   - **Starter Plan** - $9.99/month
   - **Professional Plan** - $29.99/month  
   - **Enterprise Plan** - $99.99/month

4. For each product, create prices:
   - Monthly recurring prices
   - Annual recurring prices (optional)

5. **Copy the Price IDs** - you'll need these later

## 🔑 Step 2: Environment Variables

### 2.1 API Environment Variables

Create or update `/api/.env`:

```env
# Existing variables...
MONGODB_URI=mongodb://localhost:27017/mongapp
JWT_SECRET=your-secret-key
PORT=4000

# Add Stripe variables
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
```

### 2.2 Frontend Environment Variables

Create or update `/app/.env.local`:

```env
# Existing variables...
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:4000/graphql

# Add Stripe variable
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
```

## 🪝 Step 3: Configure Webhooks

### 3.1 Install Stripe CLI (for development)

```bash
# macOS
brew install stripe/stripe-cli/stripe

# Windows
scoop bucket add stripe https://github.com/stripe/scoop-stripe-cli.git
scoop install stripe

# Or download from: https://github.com/stripe/stripe-cli/releases
```

### 3.2 Login to Stripe CLI

```bash
stripe login
```

### 3.3 Forward Webhooks to Local Development

```bash
stripe listen --forward-to localhost:4000/webhook/stripe
```

This will give you a webhook secret starting with `whsec_`. Add this to your API `.env` file.

### 3.4 Production Webhook Setup

For production:

1. Go to **Developers** → **Webhooks** in Stripe Dashboard
2. Click **Add Endpoint**
3. Set URL to: `https://your-domain.com/webhook/stripe`
4. Select these events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`

## 🏃‍♂️ Step 4: Run the Application

### 4.1 Install Dependencies

```bash
# Install API dependencies
cd api
npm install

# Install APP dependencies  
cd ../app
npm install
```

### 4.2 Start the Services

```bash
# Terminal 1: Start API
cd api
npm run dev

# Terminal 2: Start Frontend
cd app  
npm run dev

# Terminal 3: Forward webhooks (development only)
stripe listen --forward-to localhost:4000/webhook/stripe
```

## 🎯 Step 5: Test the Integration

### 5.1 Create Test Products (Optional)

You can create test products programmatically or manually in Stripe Dashboard.

### 5.2 Test Payment Flow

1. Visit `http://localhost:3000/pricing`
2. Click "Subscribe Now" on any plan
3. Use Stripe test card: `4242 4242 4242 4242`
4. Any future date for expiry
5. Any 3-digit CVC

### 5.3 Test Subscription Management

1. Go to `http://localhost:3000/billing`
2. View subscription details
3. Test cancellation
4. Test billing portal

## 📊 Step 6: Update Price Mapping

### 6.1 Map Price IDs to Plan Types

In `/api/src/handlers/stripe-webhook.handler.ts`, update the `determinePlanTypeFromPriceId` function:

```typescript
function determinePlanTypeFromPriceId(priceId: string): PlanType {
  // Replace with your actual Stripe Price IDs
  const priceMapping: Record<string, PlanType> = {
    'price_1234567890': PlanType.STARTER,     // Your Starter monthly price ID
    'price_0987654321': PlanType.PROFESSIONAL, // Your Pro monthly price ID
    'price_1111111111': PlanType.ENTERPRISE,   // Your Enterprise monthly price ID
    // Add annual price IDs as well
    'price_2222222222': PlanType.STARTER,     // Starter annual
    'price_3333333333': PlanType.PROFESSIONAL, // Pro annual
    'price_4444444444': PlanType.ENTERPRISE,   // Enterprise annual
  };
  
  return priceMapping[priceId] || PlanType.STARTER;
}
```

## 🔐 Step 7: Security Checklist

- [ ] Never commit API keys to version control
- [ ] Use test keys in development
- [ ] Verify webhook signatures
- [ ] Validate all inputs
- [ ] Use HTTPS in production
- [ ] Set up proper CORS policies

## 🛠 Step 8: GraphQL Operations

The following GraphQL operations are available:

### Queries
```graphql
# Get current user's subscription
query MySubscription {
  mySubscription {
    id
    planType
    status
    currentPeriodEnd
  }
}

# Get available pricing plans  
query AvailablePrices {
  availablePrices {
    id
    productName
    unitAmount
    interval
  }
}

# Get payment history
query MyPayments {
  myPayments {
    id
    amount
    status
    createdAt
  }
}
```

### Mutations
```graphql
# Create checkout session for subscription
mutation CreateCheckoutSession($input: CreateCheckoutSessionInput!) {
  createCheckoutSession(input: $input) {
    url
  }
}

# Cancel subscription
mutation CancelSubscription {
  cancelSubscription {
    status
    cancelAtPeriodEnd
  }
}

# Create billing portal session
mutation CreateBillingPortalSession($returnUrl: String!) {
  createBillingPortalSession(returnUrl: $returnUrl) {
    url
  }
}
```

## 🚀 Step 9: Production Deployment

### 9.1 Environment Variables

Set these in your production environment:

**API:**
- `STRIPE_SECRET_KEY=sk_live_...`
- `STRIPE_WEBHOOK_SECRET=whsec_...`
- `STRIPE_PUBLISHABLE_KEY=pk_live_...`

**Frontend:**
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...`

### 9.2 Webhook Endpoint

Configure production webhook endpoint in Stripe Dashboard pointing to:
`https://your-api-domain.com/webhook/stripe`

## 🔍 Troubleshooting

### Common Issues

**1. Webhook signature verification failed**
- Check that webhook secret matches Stripe CLI output
- Ensure raw body is passed to webhook handler

**2. GraphQL errors**
- Verify user authentication
- Check Stripe API key permissions

**3. Payment not updating in database**
- Check webhook is properly configured
- Verify webhook handler is processing events

**4. Checkout session not redirecting**
- Ensure success/cancel URLs are correct
- Check browser console for errors

### Debug Mode

Add this to your API for debugging:

```typescript
// In stripe-webhook.handler.ts
console.log('Webhook event:', event.type, event.data.object);
```

## 📚 Additional Resources

- [Stripe Documentation](https://stripe.com/docs)
- [Stripe Testing](https://stripe.com/docs/testing)
- [Webhook Best Practices](https://stripe.com/docs/webhooks/best-practices)
- [GraphQL Playground](http://localhost:4000/graphql)

## 🆘 Support

If you run into issues:

1. Check the console logs in both API and frontend
2. Verify your Stripe webhook events are being received
3. Test with Stripe's test card numbers
4. Check the GraphQL playground for API connectivity

---

**🎉 Congratulations!** Your Stripe integration is now complete and ready for production use!