import { useEffect } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

export function useAdEvents(campaignId: string | undefined) {
  const trackView = async () => {
    if (!campaignId || !auth.currentUser) return;
    
    // Simple session-based deduplication
    const sessionKey = `viewed_${campaignId}`;
    if (sessionStorage.getItem(sessionKey)) return;

    try {
      await addDoc(collection(db, 'ad_events'), {
        campaign_id: campaignId,
        event_type: 'view',
        customer_id: auth.currentUser.uid,
        created_at: new Date().toISOString()
      });
      sessionStorage.setItem(sessionKey, 'true');
    } catch (e) {
      console.error('Failed to track view', e);
    }
  };

  const trackClick = async () => {
    if (!campaignId || !auth.currentUser) return;

    try {
      await addDoc(collection(db, 'ad_events'), {
        campaign_id: campaignId,
        event_type: 'click',
        customer_id: auth.currentUser.uid,
        created_at: new Date().toISOString()
      });
    } catch (e) {
      console.error('Failed to track click', e);
    }
  };

  return { trackView, trackClick };
}
