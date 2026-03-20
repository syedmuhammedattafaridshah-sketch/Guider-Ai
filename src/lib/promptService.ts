import { db, auth } from './firebase';
import { collection, addDoc, query, where, onSnapshot, orderBy, serverTimestamp, deleteDoc, doc, getDoc, updateDoc, increment, setDoc, getDocFromServer } from 'firebase/firestore';
import { Prompt } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const incrementUsageCount = async () => {
  const statsRef = doc(db, 'stats', 'global');
  try {
    await setDoc(statsRef, { totalUsage: increment(1) }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'stats/global');
  }
};

export const subscribeToGlobalStats = (callback: (stats: { totalUsage: number; visitorCount: number }) => void) => {
  const statsRef = doc(db, 'stats', 'global');
  return onSnapshot(statsRef, (doc) => {
    if (doc.exists()) {
      const data = doc.data();
      callback({ 
        totalUsage: data.totalUsage || 0, 
        visitorCount: data.visitorCount || 0 
      });
    } else {
      callback({ totalUsage: 0, visitorCount: 0 });
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, 'stats/global');
  });
};

export const incrementPromptUsage = async (promptId: string) => {
  const promptRef = doc(db, 'prompts', promptId);
  try {
    await updateDoc(promptRef, {
      usageCount: increment(1)
    });
    await incrementUsageCount(); // Also increment global count
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `prompts/${promptId}`);
  }
};

export const savePrompt = async (prompt: Omit<Prompt, 'id' | 'createdAt' | 'usageCount'>) => {
  try {
    const docRef = await addDoc(collection(db, 'prompts'), {
      ...prompt,
      usageCount: 0,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'prompts');
    throw error;
  }
};

export const getPromptById = async (promptId: string) => {
  try {
    const docRef = doc(db, 'prompts', promptId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
        createdAt: docSnap.data().createdAt?.toDate()?.toISOString() || new Date().toISOString(),
      } as Prompt;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `prompts/${promptId}`);
    throw error;
  }
};

export const deletePrompt = async (promptId: string) => {
  try {
    await deleteDoc(doc(db, 'prompts', promptId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `prompts/${promptId}`);
    throw error;
  }
};

export const subscribeToUserPrompts = (userId: string, callback: (prompts: Prompt[]) => void) => {
  const path = 'prompts';
  const q = query(
    collection(db, path),
    where('authorId', '==', userId),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const prompts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate()?.toISOString() || new Date().toISOString(),
    })) as Prompt[];
    callback(prompts);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const testConnection = async () => {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if(error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. ");
    }
  }
};
