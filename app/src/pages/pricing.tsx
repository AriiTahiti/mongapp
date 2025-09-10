import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { useAuth } from '@/contexts/AuthContext';
import { gql } from '@apollo/client';
import Link from 'next/link';

const AVAILABLE_PRICES_QUERY = gql`
  query AvailablePrices {
    availablePrices {
      id
      productId
      productName
      productDescription
      unitAmount
      currency
      interval
      active
    }
  }
`;

const CREATE_CHECKOUT_SESSION_MUTATION = gql`
  mutation CreateCheckoutSession($input: CreateCheckoutSessionInput!) {
    createCheckoutSession(input: $input) {
      sessionId
      url
    }
  }
`;

export default function Pricing() {
  const { user } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);
  
  const { data: pricesData, loading: pricesLoading } = useQuery(AVAILABLE_PRICES_QUERY);
  const [createCheckoutSession] = useMutation(CREATE_CHECKOUT_SESSION_MUTATION);

  const handleSubscribe = async (priceId: string) => {
    if (!user) {
      alert('Please login to subscribe');
      return;
    }

    setLoading(priceId);
    
    try {
      const { data } = await createCheckoutSession({
        variables: {
          input: {
            priceId,
            successUrl: `${window.location.origin}/dashboard?success=true`,
            cancelUrl: `${window.location.origin}/pricing?canceled=true`,
            mode: 'subscription',
          },
        },
      });

      // Redirect to Stripe Checkout
      window.location.href = data.createCheckoutSession.url;
    } catch (error) {
      console.error('Error creating checkout session:', error);
      alert('Failed to create checkout session');
      setLoading(null);
    }
  };

  if (pricesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading pricing...</p>
      </div>
    );
  }

  // Group prices by product and interval for better display
  const monthlyPrices = pricesData?.availablePrices?.filter((price: any) => price.interval === 'month') || [];
  const yearlyPrices = pricesData?.availablePrices?.filter((price: any) => price.interval === 'year') || [];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-600 mb-12">
            Scale your project with our flexible pricing plans
          </p>
        </div>

        {/* Free Plan */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-gray-200">
            <div className="text-center">
              <h3 className="text-2xl font-semibold text-gray-900 mb-2">Free</h3>
              <p className="text-gray-600 mb-4">Perfect for getting started</p>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900">$0</span>
                <span className="text-gray-600">/month</span>
              </div>
              <ul className="text-left mb-6 space-y-2">
                <li className="flex items-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Basic features
                </li>
                <li className="flex items-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Limited storage
                </li>
                <li className="flex items-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Community support
                </li>
              </ul>
              {user ? (
                <button className="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition">
                  Current Plan
                </button>
              ) : (
                <Link href="/register" className="block w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition text-center">
                  Get Started
                </Link>
              )}
            </div>
          </div>

          {/* Paid Plans */}
          {monthlyPrices.map((price: any) => (
            <div key={price.id} className="bg-white rounded-lg shadow-md p-6 border-2 border-blue-200">
              <div className="text-center">
                <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                  {price.productName}
                </h3>
                <p className="text-gray-600 mb-4">
                  {price.productDescription || 'Professional features for growing teams'}
                </p>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-gray-900">
                    ${price.unitAmount}
                  </span>
                  <span className="text-gray-600">/{price.interval}</span>
                </div>
                <ul className="text-left mb-6 space-y-2">
                  <li className="flex items-center">
                    <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    All Free features
                  </li>
                  <li className="flex items-center">
                    <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Unlimited storage
                  </li>
                  <li className="flex items-center">
                    <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Priority support
                  </li>
                  <li className="flex items-center">
                    <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Advanced analytics
                  </li>
                </ul>
                <button
                  onClick={() => handleSubscribe(price.id)}
                  disabled={loading === price.id}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading === price.id ? 'Loading...' : 'Subscribe Now'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Yearly Plans Section */}
        {yearlyPrices.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
              Annual Plans (Save 20%)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {yearlyPrices.map((price: any) => (
                <div key={price.id} className="bg-white rounded-lg shadow-md p-6 border-2 border-green-200">
                  <div className="text-center">
                    <div className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded-full mb-4 inline-block">
                      Save 20%
                    </div>
                    <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                      {price.productName} Annual
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {price.productDescription || 'Best value for committed users'}
                    </p>
                    <div className="mb-6">
                      <span className="text-4xl font-bold text-gray-900">
                        ${price.unitAmount}
                      </span>
                      <span className="text-gray-600">/{price.interval}</span>
                    </div>
                    <button
                      onClick={() => handleSubscribe(price.id)}
                      disabled={loading === price.id}
                      className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading === price.id ? 'Loading...' : 'Subscribe Annually'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FAQ Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
            Frequently Asked Questions
          </h2>
          <div className="max-w-3xl mx-auto">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Can I change plans anytime?
                </h3>
                <p className="text-gray-600">
                  Yes, you can upgrade or downgrade your plan at any time. Changes will be prorated.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  What payment methods do you accept?
                </h3>
                <p className="text-gray-600">
                  We accept all major credit cards through our secure Stripe payment processing.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Is there a free trial?
                </h3>
                <p className="text-gray-600">
                  You can start with our free plan and upgrade when you're ready to unlock more features.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}