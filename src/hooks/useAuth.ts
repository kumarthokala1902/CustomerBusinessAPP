import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useAuthStore } from '../stores/authStore';
import { Profile } from '../types';

export function useAuth() {
  const { setUser, setProfile, setLoading, user, profile, loading } = useAuthStore();

  useEffect(() => {
    let profileUnsubscribe: (() => void) | null = null;

    console.log("Initializing Auth Listener...");
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      console.log("Auth State Changed. User UID:", firebaseUser?.uid || 'no user');
      
      // Clear previous profile listener
      if (profileUnsubscribe) {
        profileUnsubscribe();
        profileUnsubscribe = null;
      }

      try {
        setUser(firebaseUser);
        if (firebaseUser) {
          console.log("Setting up profile listener for UID:", firebaseUser.uid);
          const profileRef = doc(db, 'profiles', firebaseUser.uid);
          
          // Use onSnapshot for real-time profile updates
          profileUnsubscribe = onSnapshot(profileRef, (docSnap) => {
            if (docSnap.exists()) {
              console.log("Profile loaded:", docSnap.data());
              setProfile(docSnap.data() as Profile);
            } else {
              console.warn("Profile document missing for UID:", firebaseUser.uid);
              setProfile(null);
            }
            setLoading(false);
          }, (error) => {
            console.error("Profile listener error:", error);
            setProfile(null);
            setLoading(false);
          });
        } else {
          console.log("No user signed in, clearing profile.");
          setProfile(null);
          setLoading(false);
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribe();
      if (profileUnsubscribe) profileUnsubscribe();
    };
  }, [setUser, setProfile, setLoading]);

  return { user, profile, loading };
}
