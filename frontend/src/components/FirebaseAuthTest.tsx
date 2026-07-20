import React, { useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User
} from "firebase/auth";
import { auth } from '../lib/firebase';

const FirebaseAuthTest: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState('test@rpmplatform.com');
  const [password, setPassword] = useState('testpassword123');
  const [loading, setLoading] = useState(false);
  const [testResults, setTestResults] = useState<string[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      addTestResult(`Auth state changed: ${currentUser ? currentUser.email : 'No user'}`);
    });

    return () => unsubscribe();
  }, []);

  const addTestResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testRegistration = async () => {
    setLoading(true);
    try {
      addTestResult('🔍 Testing user registration...');
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      addTestResult(`✅ Registration successful: ${userCredential.user.email}`);
    } catch (error: any) {
      addTestResult(`❌ Registration failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testEmailLogin = async () => {
    setLoading(true);
    try {
      addTestResult('🔍 Testing email login...');
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      addTestResult(`✅ Email login successful: ${userCredential.user.email}`);
    } catch (error: any) {
      addTestResult(`❌ Email login failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testGoogleLogin = async () => {
    setLoading(true);
    try {
      addTestResult('🔍 Testing Google login...');
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      addTestResult(`✅ Google login successful: ${result.user.email}`);
    } catch (error: any) {
      addTestResult(`❌ Google login failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testLogout = async () => {
    setLoading(true);
    try {
      addTestResult('🔍 Testing logout...');
      await signOut(auth);
      addTestResult('✅ Logout successful');
    } catch (error: any) {
      addTestResult(`❌ Logout failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const runAllTests = async () => {
    addTestResult('🚀 Starting Firebase Authentication Tests...');
    
    // Test registration
    await testRegistration();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Test email login
    await testEmailLogin();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Test logout
    await testLogout();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    addTestResult('🎉 All Firebase authentication tests completed!');
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">🔐 Firebase Authentication Tests</h2>
      
      {/* Current User Status */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="font-semibold mb-2">Current User Status:</h3>
        {user ? (
          <div className="text-green-600">
            <p>✅ Logged in as: {user.email}</p>
            <p>UID: {user.uid}</p>
            <p>Email Verified: {user.emailVerified ? 'Yes' : 'No'}</p>
          </div>
        ) : (
          <p className="text-red-600">❌ No user logged in</p>
        )}
      </div>

      {/* Test Controls */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-2">Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="test@rpmplatform.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="testpassword123"
          />
        </div>
      </div>

      {/* Test Buttons */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <button
          onClick={testRegistration}
          disabled={loading}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
        >
          📝 Test Registration
        </button>
        <button
          onClick={testEmailLogin}
          disabled={loading}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
        >
          🔑 Test Email Login
        </button>
        <button
          onClick={testGoogleLogin}
          disabled={loading}
          className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 disabled:opacity-50"
        >
          🔍 Test Google Login
        </button>
        <button
          onClick={testLogout}
          disabled={loading}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 disabled:opacity-50"
        >
          🚪 Test Logout
        </button>
      </div>

      <button
        onClick={runAllTests}
        disabled={loading}
        className="w-full bg-indigo-500 text-white px-4 py-3 rounded hover:bg-indigo-600 disabled:opacity-50 mb-6"
      >
        🚀 Run All Tests
      </button>

      {/* Test Results */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-semibold mb-2">Test Results:</h3>
        <div className="h-64 overflow-y-auto bg-white rounded p-3 font-mono text-sm">
          {testResults.length === 0 ? (
            <p className="text-gray-500">No tests run yet. Click "Run All Tests" to start.</p>
          ) : (
            testResults.map((result, index) => (
              <div key={index} className="mb-1">
                {result}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default FirebaseAuthTest;
