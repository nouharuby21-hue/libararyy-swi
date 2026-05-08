import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  increment, 
  arrayUnion, 
  arrayRemove,
  serverTimestamp 
} from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import { Analysis } from "../types";

const COLLECTION_NAME = "analyses";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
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
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const subscribeToAnalyses = (callback: (analyses: Analysis[]) => void) => {
  const q = query(collection(db, COLLECTION_NAME), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const analyses = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Analysis[];
    callback(analyses);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
  });
};

export const addAnalysis = async (analysis: Omit<Analysis, "id" | "createdAt" | "likes" | "likedBy" | "views">) => {
  try {
    await addDoc(collection(db, COLLECTION_NAME), {
      ...analysis,
      createdAt: serverTimestamp(),
      likes: 0,
      likedBy: [],
      views: 0
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTION_NAME);
  }
};

export const likeAnalysis = async (analysisId: string, userId: string, isLiked: boolean) => {
  const analysisRef = doc(db, COLLECTION_NAME, analysisId);
  try {
    await updateDoc(analysisRef, {
      likes: increment(isLiked ? -1 : 1),
      likedBy: isLiked ? arrayRemove(userId) : arrayUnion(userId)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_NAME}/${analysisId}`);
  }
};

export const deleteAnalysis = async (analysisId: string) => {
  const analysisRef = doc(db, COLLECTION_NAME, analysisId);
  try {
    await deleteDoc(analysisRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_NAME}/${analysisId}`);
  }
};

export const updateAnalysis = async (analysisId: string, data: Partial<Analysis>) => {
  const analysisRef = doc(db, COLLECTION_NAME, analysisId);
  try {
    await updateDoc(analysisRef, {
      ...data,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_NAME}/${analysisId}`);
  }
};

export const viewAnalysis = async (analysisId: string) => {
  const analysisRef = doc(db, COLLECTION_NAME, analysisId);
  try {
    await updateDoc(analysisRef, {
      views: increment(1)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_NAME}/${analysisId}`);
  }
};
