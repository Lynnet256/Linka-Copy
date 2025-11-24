export default function About() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8">About LinkA</h1>
        
        <div className="prose prose-lg mx-auto">
          <p className="text-xl text-gray-600 text-center mb-8">
            LinkA is your trusted marketplace for buying and selling items locally. 
            We connect communities and make trading safe, simple, and convenient.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="card">
              <h2 className="text-2xl font-semibold mb-4">Our Mission</h2>
              <p className="text-gray-600">
                To create a safe and reliable platform where people can buy and sell 
                items within their local communities, fostering trust and building 
                stronger connections between neighbors.
              </p>
            </div>
            
            <div className="card">
              <h2 className="text-2xl font-semibold mb-4">Our Vision</h2>
              <p className="text-gray-600">
                To become the leading local marketplace platform that empowers 
                individuals and communities to share, trade, and discover items 
                while promoting sustainable consumption.
              </p>
            </div>
          </div>
          
          <div className="bg-blue-50 p-8 rounded-lg mb-12">
            <h2 className="text-2xl font-semibold mb-4 text-center">Why Choose LinkA?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-blue-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h3 className="font-semibold mb-2">Safe & Secure</h3>
                <p className="text-gray-600 text-sm">Verified users and secure transactions</p>
              </div>
              
              <div className="text-center">
                <div className="bg-green-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h3 className="font-semibold mb-2">Local Focus</h3>
                <p className="text-gray-600 text-sm">Connect with people in your area</p>
              </div>
              
              <div className="text-center">
                <div className="bg-purple-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </div>
                <h3 className="font-semibold mb-2">User-Friendly</h3>
                <p className="text-gray-600 text-sm">Easy to use for everyone</p>
              </div>
            </div>
          </div>
          
          <div className="text-center">
            <h2 className="text-2xl font-semibold mb-4">Get Started Today</h2>
            <p className="text-gray-600 mb-6">
              Join thousands of users who are already buying and selling on LinkA. 
              It's free to join and start browsing or posting your items today!
            </p>
            <div className="space-x-4">
              <button className="btn-primary">Sign Up Now</button>
              <button className="btn-secondary">Browse Items</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}