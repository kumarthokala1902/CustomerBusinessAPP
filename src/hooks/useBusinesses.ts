import { useQuery } from '@tanstack/react-query';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Business } from '../types';

export function useBusinesses() {
  return useQuery({
    queryKey: ['businesses'],
    queryFn: async () => {
      const q = query(collection(db, 'businesses'), where('status', '==', 'active'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Business[];
    }
  });
}

export function useBusiness(id: string) {
  return useQuery({
    queryKey: ['business', id],
    queryFn: async () => {
      const docRef = doc(db, 'businesses', id);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) throw new Error('Business not found');
      return { id: docSnap.id, ...docSnap.data() } as Business;
    }
  });
}
