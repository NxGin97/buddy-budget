import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { 
  doc, 
  setDoc, 
  getDoc,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  arrayUnion
} from 'firebase/firestore';

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  biometricEnabled: boolean;
  signup: (email: string, password: string, username: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  enableBiometric: () => void;
  verifyBiometric: () => Promise<boolean>;
  sendInvite: (inviteUsername: string) => Promise<string>;
  acceptInvite: (inviteCode: string) => Promise<void>;
  username: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        // Get user data from Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setUsername(userDoc.data().username);
        }
        
        // Check if biometric is enabled
        const biometric = localStorage.getItem('biometric_enabled');
        setBiometricEnabled(biometric === 'true');
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signup = async (email: string, password: string, username: string) => {
    // Check if username is already taken
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('username', '==', username.toLowerCase()));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      throw new Error('Username already taken');
    }

    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    
    // Update profile with username
    await updateProfile(userCredential.user, { displayName: username });
    
    // Create user document in Firestore
    await setDoc(doc(db, 'users', userCredential.user.uid), {
      username: username.toLowerCase(),
      email,
      createdAt: new Date().toISOString(),
      sharedWith: []
    });

    setUsername(username.toLowerCase());
  };

  const login = async (email: string, password: string) => {
    // Check for hardcoded test account
    if (email === 'email@email.com' && password === 'password') {
      const testUser = {
        uid: 'test-user-id',
        email: 'email@email.com',
        displayName: 'testuser',
      } as User;

      setCurrentUser(testUser);
      setUsername('testuser');
      setLoading(false);
      return;
    }

    await signInWithEmailAndPassword(auth, email, password);
  };



  const logout = async () => {
      await firebaseSignOut(auth);
      setUsername(null);
      setBiometricEnabled(false);
      localStorage.removeItem('biometric_enabled');
  };

  const enableBiometric = () => {
    setBiometricEnabled(true);
    localStorage.setItem('biometric_enabled', 'true');
  };

  const verifyBiometric = async (): Promise<boolean> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(true);
      }, 1000);
    });
  };

  const sendInvite = async (inviteUsername: string): Promise<string> => {
    if (!currentUser || !username) throw new Error('Not authenticated');

    // Find user by username
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('username', '==', inviteUsername.toLowerCase()));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      throw new Error('User not found');
    }

    const invitedUserDoc = querySnapshot.docs[0];
    const invitedUserId = invitedUserDoc.id;

    // Add to sharedWith array for both users
    await updateDoc(doc(db, 'users', currentUser.uid), {
      sharedWith: arrayUnion(invitedUserId)
    });

    await updateDoc(doc(db, 'users', invitedUserId), {
      sharedWith: arrayUnion(currentUser.uid)
    });

    // Return invite link (in real app, this would be a deep link)
    return `${window.location.origin}/invite/${username}`;
  };

  const acceptInvite = async (inviteCode: string) => {
    if (!currentUser) throw new Error('Not authenticated');

    // In a real app, this would parse the invite code and link accounts
    // For demo, we simulate it
    console.log('Accepting invite:', inviteCode);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        biometricEnabled,
        signup,
        login,
        logout,
        enableBiometric,
        verifyBiometric,
        sendInvite,
        acceptInvite,
        username,

      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}