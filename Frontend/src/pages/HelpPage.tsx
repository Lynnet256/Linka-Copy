import React from 'react';
import { HelpCircle, MessageCircle, Phone, Mail, Book, Shield, CreditCard, Package } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const HelpPage: React.FC = () => {
  const helpTopics = [
    {
      icon: Package,
      title: 'How to Buy & Sell',
      description: 'Learn the basics of using LinkA marketplace',
      items: [
        'Creating your account',
        'Posting your first ad',
        'Finding items to buy',
        'Making purchases'
      ]
    },
    {
      icon: CreditCard,
      title: 'Payments & Security',
      description: 'Safe and secure transactions',
      items: [
        'Payment methods',
        'How to pay safely',
        'Dispute resolution',
        'Refund policy'
      ]
    },
    {
      icon: Shield,
      title: 'Safety Guidelines',
      description: 'Stay safe while trading',
      items: [
        'Meeting buyers/sellers',
        'Protecting personal information',
        'Avoiding scams',
        'Report suspicious activity'
      ]
    },
    {
      icon: Book,
      title: 'Account Management',
      description: 'Manage your profile and settings',
      items: [
        'Profile setup',
        'Privacy settings',
        'Notifications',
        'Account verification'
      ]
    }
  ];

  const contactOptions = [
    {
      icon: MessageCircle,
      title: 'Live Chat',
      description: 'Chat with our support team',
      action: 'Start Chat',
      color: 'bg-blue-500'
    },
    {
      icon: Phone,
      title: 'Phone Support',
      description: '+256 700 000 000',
      action: 'Call Now',
      color: 'bg-green-500'
    },
    {
      icon: Mail,
      title: 'Email Support',
      description: 'support@linka.com',
      action: 'Send Email',
      color: 'bg-purple-500'
    }
  ];

  const faqs = [
    {
      question: 'How do I create an account?',
      answer: 'Click "Sign Up" in the top navigation, fill in your details, and verify your phone number to get started.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept mobile money (MTN, Airtel), bank transfers, and cash on delivery for secure transactions.'
    },
    {
      question: 'Is it safe to buy and sell on LinkA?',
      answer: 'Yes! We implement security measures including user verification, secure payments, and dispute resolution to protect all users.'
    },
    {
      question: 'How do I contact a seller?',
      answer: 'Click on any listing to see seller contact information or use our messaging system to communicate securely.'
    },
    {
      question: 'What if I have a dispute?',
      answer: 'Contact our support team immediately. We have a dedicated dispute resolution process to help resolve issues fairly.'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <div 
          className="rounded-lg p-6 text-white mb-8"
          style={{
            background: 'linear-gradient(135deg, #4b0e1e, #6c1f2f)'
          }}
        >
          <div className="flex items-center space-x-3 mb-4">
            <HelpCircle size={32} />
            <h1 className="text-3xl font-bold">Help Center</h1>
          </div>
          <p className="text-white/90 text-lg">
            Find answers to your questions and get the help you need
          </p>
        </div>

        {/* Quick Help Options */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Help</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {contactOptions.map((option, index) => {
              const Icon = option.icon;
              return (
                <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-6 text-center">
                    <div className={`w-12 h-12 ${option.color} rounded-full flex items-center justify-center mx-auto mb-3`}>
                      <Icon size={24} className="text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-800 mb-2">{option.title}</h3>
                    <p className="text-gray-600 text-sm mb-3">{option.description}</p>
                    <Button size="sm" className="w-full">
                      {option.action}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Help Topics */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Browse by Topic</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {helpTopics.map((topic, index) => {
              const Icon = topic.icon;
              return (
                <Card key={index} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Icon size={20} className="text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{topic.title}</CardTitle>
                        <p className="text-gray-600 text-sm">{topic.description}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <ul className="space-y-2">
                      {topic.items.map((item, itemIndex) => (
                        <li key={itemIndex} className="text-gray-700 text-sm hover:text-blue-600 cursor-pointer">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <h3 className="font-semibold text-gray-800 mb-2">{faq.question}</h3>
                  <p className="text-gray-600">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Still Need Help */}
        <Card 
          className="text-center"
          style={{
            background: 'linear-gradient(135deg, rgba(249, 168, 37, 0.1), rgba(255, 111, 0, 0.1))'
          }}
        >
          <CardContent className="p-8">
            <HelpCircle size={48} className="mx-auto mb-4 text-yellow-600" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Still need help?</h3>
            <p className="text-gray-600 mb-4">
              Can't find what you're looking for? Our support team is here to help.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button className="bg-yellow-500 hover:bg-yellow-600 text-white">
                Contact Support
              </Button>
              <Button variant="outline">
                Send Feedback
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HelpPage;