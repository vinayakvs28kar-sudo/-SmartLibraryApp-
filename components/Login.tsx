
import React, { useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail 
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import Card from './common/Card';
import Input from './common/Input';
import Button from './common/Button';
import Spinner from './common/Spinner';

type View = 'login' | 'register' | 'reset';

const Login: React.FC = () => {
  const [view, setView] = useState<View>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'student' | 'faculty'>('student');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      if (view === 'register') {
        if (!name) {
          setError("Name is required for registration.");
          setLoading(false);
          return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, "users", userCredential.user.uid), {
          name,
          email,
          role,
        });
        setMessage("Registration successful! You are now logged in.");
      } else if (view === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
      } else if (view === 'reset') {
        await sendPasswordResetEmail(auth, email);
        setMessage('Password reset email sent! Check your inbox.');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderForm = () => {
    switch (view) {
      case 'register':
        return (
          <>
            <Input id="name" label="Full Name" type="text" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input id="email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input id="password" label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <div className="text-gray-300">
              <span className="mr-4">Register as:</span>
              <label className="mr-4 cursor-pointer">
                <input type="radio" name="role" value="student" checked={role === 'student'} onChange={() => setRole('student')} className="mr-1 accent-cyan-400" />
                Student
              </label>
              <label className="cursor-pointer">
                <input type="radio" name="role" value="faculty" checked={role === 'faculty'} onChange={() => setRole('faculty')} className="mr-1 accent-cyan-400" />
                Faculty
              </label>
            </div>
            <p className="text-center text-sm">
              Already have an account?{' '}
              <button onClick={() => setView('login')} className="font-semibold text-cyan-400 hover:underline">
                Sign In
              </button>
            </p>
          </>
        );
      case 'reset':
        return (
          <>
            <Input id="email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <p className="text-center text-sm">
              Remembered your password?{' '}
              <button onClick={() => setView('login')} className="font-semibold text-cyan-400 hover:underline">
                Sign In
              </button>
            </p>
          </>
        );
      default: // login
        return (
          <>
            <Input id="email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input id="password" label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <div className="flex justify-between items-center text-sm">
              <p>
                No account?{' '}
                <button onClick={() => setView('register')} className="font-semibold text-cyan-400 hover:underline">
                  Sign Up
                </button>
              </p>
              <button onClick={() => setView('reset')} className="font-semibold text-cyan-400 hover:underline">
                Forgot Password?
              </button>
            </div>
          </>
        );
    }
  };

  const getTitle = () => {
    if (view === 'register') return 'Create Account';
    if (view === 'reset') return 'Reset Password';
    return 'Welcome Back';
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-cyan-300">{getTitle()}</h1>
          <p className="text-gray-400 mt-2">Smart Library Portal</p>
        </div>
        <form onSubmit={handleAuthAction} className="space-y-6">
          {renderForm()}
          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
          {message && <p className="text-green-400 text-sm text-center">{message}</p>}
          <Button type="submit" variant="secondary" className="w-full" disabled={loading}>
            {loading ? <Spinner /> : view === 'login' ? 'Sign In' : view === 'register' ? 'Sign Up' : 'Send Reset Link'}
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default Login;
