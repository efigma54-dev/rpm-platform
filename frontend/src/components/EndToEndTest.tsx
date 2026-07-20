import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { auth } from '../lib/firebase';
import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  User
} from "firebase/auth";

interface Patient {
  id: string;
  full_name: string;
  status: string;
  room_number: string;
  diagnosis: string;
  created_at: string;
}

interface Vital {
  id: string;
  patient_id: string;
  timestamp: string;
  heart_rate: number;
  spo2: number;
  systolic_bp: number;
  diastolic_bp: number;
  temperature: number;
  respiratory_rate: number;
}

const EndToEndTest: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [vitals, setVitals] = useState<Vital[]>([]);
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isTestRunning, setIsTestRunning] = useState(false);
  const [testStep, setTestStep] = useState(0);

  const addTestResult = (message: string, type: 'info' | 'success' | 'error' | 'warning' = 'info') => {
    const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️';
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${icon} ${message}`]);
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
      if (user) {
        addTestResult(`User authenticated: ${user.email}`, 'success');
      }
    });

    return () => unsubscribe();
  }, []);

  const testFirebaseAuth = async () => {
    try {
      addTestResult('Step 1: Testing Firebase Authentication...', 'info');
      
      // Test user registration
      const testEmail = `testuser${Date.now()}@rpmplatform.com`;
      const testPassword = 'testpassword123';
      
      addTestResult('Creating test user...', 'info');
      const userCredential = await createUserWithEmailAndPassword(auth, testEmail, testPassword);
      addTestResult(`User created: ${userCredential.user.email}`, 'success');
      
      // Test user login
      addTestResult('Testing user login...', 'info');
      await signInWithEmailAndPassword(auth, testEmail, testPassword);
      addTestResult('User login successful', 'success');
      
      return true;
    } catch (error: any) {
      addTestResult(`Firebase auth test failed: ${error.message}`, 'error');
      return false;
    }
  };

  const testSupabaseConnection = async () => {
    try {
      addTestResult('Step 2: Testing Supabase Connection...', 'info');
      
      // Test basic connection
      const { data, error } = await supabase
        .from('patients')
        .select('count', { count: 'exact' })
        .limit(1);
      
      if (error) throw error;
      
      addTestResult(`Supabase connected. Found ${data?.[0]?.count || 0} patients`, 'success');
      
      // Load initial patients
      const { data: patientsData, error: patientsError } = await supabase
        .from('patients')
        .select('*')
        .limit(5);
      
      if (patientsError) throw patientsError;
      
      setPatients(patientsData || []);
      addTestResult(`Loaded ${patientsData?.length || 0} patients`, 'success');
      
      return true;
    } catch (error: any) {
      addTestResult(`Supabase connection test failed: ${error.message}`, 'error');
      return false;
    }
  };

  const testCRUDOperations = async () => {
    try {
      addTestResult('Step 3: Testing CRUD Operations...', 'info');
      
      // Test CREATE - Create new patient
      const newPatient = {
        full_name: `Test Patient ${Date.now()}`,
        date_of_birth: '1980-01-01',
        gender: 'male',
        blood_type: 'O+',
        status: 'stable',
        room_number: 'TEST-101',
        diagnosis: 'Test Diagnosis',
        contact_phone: '+1234567890',
        emergency_contact: '+0987654321'
      };
      
      addTestResult('Creating new patient...', 'info');
      const { data: createdPatient, error: createError } = await supabase
        .from('patients')
        .insert(newPatient)
        .select()
        .single();
      
      if (createError) throw createError;
      addTestResult(`Patient created: ${createdPatient.full_name}`, 'success');
      
      // Test READ - Get patient by ID
      addTestResult('Reading patient data...', 'info');
      const { data: readPatient, error: readError } = await supabase
        .from('patients')
        .select('*')
        .eq('id', createdPatient.id)
        .single();
      
      if (readError) throw readError;
      addTestResult(`Patient read successfully: ${readPatient.full_name}`, 'success');
      
      // Test UPDATE - Update patient status
      addTestResult('Updating patient status...', 'info');
      const { data: updatedPatient, error: updateError } = await supabase
        .from('patients')
        .update({ status: 'warning' })
        .eq('id', createdPatient.id)
        .select()
        .single();
      
      if (updateError) throw updateError;
      addTestResult(`Patient status updated to: ${updatedPatient.status}`, 'success');
      
      // Test DELETE - Delete patient
      addTestResult('Deleting test patient...', 'info');
      const { error: deleteError } = await supabase
        .from('patients')
        .delete()
        .eq('id', createdPatient.id);
      
      if (deleteError) throw deleteError;
      addTestResult('Test patient deleted successfully', 'success');
      
      return true;
    } catch (error: any) {
      addTestResult(`CRUD operations test failed: ${error.message}`, 'error');
      return false;
    }
  };

  const testDataFlow = async () => {
    try {
      addTestResult('Step 4: Testing Data Flow...', 'info');
      
      // Get first patient for testing
      if (patients.length === 0) {
        addTestResult('No patients available for data flow test', 'warning');
        return false;
      }
      
      const testPatient = patients[0];
      addTestResult(`Using patient: ${testPatient.full_name}`, 'info');
      
      // Create vital reading
      const newVital = {
        patient_id: testPatient.id,
        heart_rate: 75 + Math.floor(Math.random() * 20),
        spo2: 95 + Math.floor(Math.random() * 5),
        systolic_bp: 120 + Math.floor(Math.random() * 20),
        diastolic_bp: 80 + Math.floor(Math.random() * 15),
        temperature: 36.5 + Math.random() * 1.5,
        respiratory_rate: 16 + Math.floor(Math.random() * 8)
      };
      
      addTestResult('Creating vital reading...', 'info');
      const { data: createdVital, error: vitalError } = await supabase
        .from('vitals')
        .insert(newVital)
        .select()
        .single();
      
      if (vitalError) throw vitalError;
      addTestResult(`Vital reading created: HR ${createdVital.heart_rate}, SpO2 ${createdVital.spo2}%`, 'success');
      
      // Create alert if vital is abnormal
      if (createdVital.heart_rate > 90 || createdVital.spo2 < 95) {
        const newAlert = {
          patient_id: testPatient.id,
          severity: createdVital.heart_rate > 90 ? 'warning' : 'critical',
          title: createdVital.heart_rate > 90 ? 'High Heart Rate' : 'Low Oxygen Saturation',
          message: `Patient vital reading is outside normal range`,
          vital_type: createdVital.heart_rate > 90 ? 'heart_rate' : 'spo2',
          vital_value: createdVital.heart_rate > 90 ? createdVital.heart_rate : createdVital.spo2,
          threshold_breached: createdVital.heart_rate > 90 ? 90 : 95
        };
        
        addTestResult('Creating alert for abnormal vital...', 'info');
        const { data: createdAlert, error: alertError } = await supabase
          .from('alerts')
          .insert(newAlert)
          .select()
          .single();
        
        if (alertError) throw alertError;
        addTestResult(`Alert created: ${createdAlert.title}`, 'success');
      }
      
      // Load recent vitals for the patient
      const { data: recentVitals, error: vitalsError } = await supabase
        .from('vitals')
        .select('*')
        .eq('patient_id', testPatient.id)
        .order('timestamp', { ascending: false })
        .limit(5);
      
      if (vitalsError) throw vitalsError;
      setVitals(recentVitals || []);
      addTestResult(`Loaded ${recentVitals?.length || 0} recent vitals for patient`, 'success');
      
      return true;
    } catch (error: any) {
      addTestResult(`Data flow test failed: ${error.message}`, 'error');
      return false;
    }
  };

  const testRealtimeSubscriptions = async () => {
    try {
      addTestResult('Step 5: Testing Real-time Subscriptions...', 'info');
      
      let subscriptionReceived = false;
      
      // Subscribe to vitals changes
      const subscription = supabase
        .channel('test-vitals')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'vitals'
          },
          (payload) => {
            addTestResult(`Real-time vital update received: ${payload.eventType}`, 'success');
            subscriptionReceived = true;
          }
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            addTestResult('Successfully subscribed to vitals', 'success');
          }
        });
      
      // Wait for subscription
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Insert test vital to trigger real-time update
      if (patients.length > 0) {
        const testVital = {
          patient_id: patients[0].id,
          heart_rate: 85,
          spo2: 98,
          systolic_bp: 130,
          diastolic_bp: 85,
          temperature: 37.0,
          respiratory_rate: 18
        };
        
        await supabase.from('vitals').insert(testVital);
        
        // Wait for real-time update
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        if (subscriptionReceived) {
          addTestResult('Real-time subscription test passed', 'success');
        } else {
          addTestResult('Real-time subscription test failed - no updates received', 'error');
        }
      }
      
      subscription.unsubscribe();
      return subscriptionReceived;
    } catch (error: any) {
      addTestResult(`Real-time subscription test failed: ${error.message}`, 'error');
      return false;
    }
  };

  const runCompleteTest = async () => {
    setIsTestRunning(true);
    setTestResults([]);
    setTestStep(0);
    
    try {
      addTestResult('🚀 Starting Complete End-to-End Test...', 'info');
      
      // Step 1: Firebase Authentication
      setTestStep(1);
      const authSuccess = await testFirebaseAuth();
      if (!authSuccess) {
        addTestResult('Authentication test failed - stopping test', 'error');
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Step 2: Supabase Connection
      setTestStep(2);
      const connectionSuccess = await testSupabaseConnection();
      if (!connectionSuccess) {
        addTestResult('Supabase connection test failed - stopping test', 'error');
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Step 3: CRUD Operations
      setTestStep(3);
      const crudSuccess = await testCRUDOperations();
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Step 4: Data Flow
      setTestStep(4);
      const dataFlowSuccess = await testDataFlow();
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Step 5: Real-time Subscriptions
      setTestStep(5);
      const realtimeSuccess = await testRealtimeSubscriptions();
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Test Summary
      addTestResult('🎉 Complete End-to-End Test Finished!', 'success');
      addTestResult(`Results: Auth ${authSuccess ? '✅' : '❌'} | Connection ${connectionSuccess ? '✅' : '❌'} | CRUD ${crudSuccess ? '✅' : '❌'} | Data Flow ${dataFlowSuccess ? '✅' : '❌'} | Real-time ${realtimeSuccess ? '✅' : '❌'}`, 'info');
      
    } catch (error: any) {
      addTestResult(`Complete test failed: ${error.message}`, 'error');
    } finally {
      setIsTestRunning(false);
      setTestStep(0);
    }
  };

  const resetTest = async () => {
    try {
      // Sign out user
      if (currentUser) {
        await signOut(auth);
        addTestResult('User signed out', 'info');
      }
      
      // Clear data
      setPatients([]);
      setVitals([]);
      setTestResults([]);
      setTestStep(0);
      
      addTestResult('Test reset completed', 'info');
    } catch (error: any) {
      addTestResult(`Reset failed: ${error.message}`, 'error');
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">🔄 End-to-End Integration Test</h2>
      
      {/* Test Progress */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="font-semibold mb-2">Test Progress:</h3>
        <div className="space-y-2">
          {[
            'Firebase Authentication',
            'Supabase Connection', 
            'CRUD Operations',
            'Data Flow',
            'Real-time Subscriptions'
          ].map((step, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div className={`w-4 h-4 rounded-full ${
                testStep > index + 1 ? 'bg-green-500' : 
                testStep === index + 1 ? 'bg-yellow-500 animate-pulse' : 
                'bg-gray-300'
              }`}></div>
              <span className={`text-sm ${
                testStep > index + 1 ? 'text-green-600' : 
                testStep === index + 1 ? 'text-yellow-600 font-semibold' : 
                'text-gray-500'
              }`}>
                {index + 1}. {step}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Current User Status */}
      <div className="mb-6 p-4 bg-green-50 rounded-lg">
        <h3 className="font-semibold mb-2">Current User:</h3>
        {currentUser ? (
          <div className="text-green-600">
            <p>✅ Authenticated: {currentUser.email}</p>
            <p>UID: {currentUser.uid}</p>
          </div>
        ) : (
          <p className="text-red-600">❌ No user authenticated</p>
        )}
      </div>

      {/* Test Controls */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <button
          onClick={runCompleteTest}
          disabled={isTestRunning}
          className="bg-blue-500 text-white px-4 py-3 rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {isTestRunning ? '🔄 Running Tests...' : '🚀 Run Complete Test'}
        </button>
        <button
          onClick={resetTest}
          disabled={isTestRunning}
          className="bg-red-500 text-white px-4 py-3 rounded hover:bg-red-600 disabled:opacity-50"
        >
          🔄 Reset Test
        </button>
      </div>

      {/* Data Display */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold mb-2">Patients ({patients.length})</h3>
          <div className="h-48 overflow-y-auto bg-white rounded p-3">
            {patients.length === 0 ? (
              <p className="text-gray-500">No patients loaded</p>
            ) : (
              patients.map((patient) => (
                <div key={patient.id} className="mb-2 p-2 border rounded text-sm">
                  <div className="font-semibold">{patient.full_name}</div>
                  <div className="text-gray-600">Room: {patient.room_number} | Status: {patient.status}</div>
                  <div className="text-gray-500 text-xs">{patient.diagnosis}</div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold mb-2">Recent Vitals ({vitals.length})</h3>
          <div className="h-48 overflow-y-auto bg-white rounded p-3">
            {vitals.length === 0 ? (
              <p className="text-gray-500">No vitals loaded</p>
            ) : (
              vitals.map((vital) => (
                <div key={vital.id} className="mb-2 p-2 border rounded text-sm">
                  <div className="font-semibold">HR: {vital.heart_rate} | SpO2: {vital.spo2}%</div>
                  <div className="text-gray-600">BP: {vital.systolic_bp}/{vital.diastolic_bp}</div>
                  <div className="text-gray-500 text-xs">{new Date(vital.timestamp).toLocaleString()}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Test Results */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-semibold mb-2">Test Results:</h3>
        <div className="h-64 overflow-y-auto bg-white rounded p-3 font-mono text-sm">
          {testResults.length === 0 ? (
            <p className="text-gray-500">No tests run yet. Click "Run Complete Test" to start.</p>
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

export default EndToEndTest;
