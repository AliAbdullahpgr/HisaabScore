import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

/**
 * Create a manual transaction from the client side
 * Uses the client Firebase SDK instead of admin SDK
 */
export async function createManualTransaction(
  transactionData: {
    merchant: string;
    amount: number;
    type: 'income' | 'expense';
    category: string;
    date: string;
  }
): Promise<string> {
  const uid = getAuth().currentUser?.uid;
  if (!uid) {
    throw new Error('You must be signed in to add a transaction.');
  }

  const db = getFirestore();
  const transactionsRef = collection(db, 'users', uid, 'transactions');

  const docRef = await addDoc(transactionsRef, {
    merchant: transactionData.merchant,
    amount: transactionData.amount,
    type: transactionData.type,
    category: transactionData.category,
    date: transactionData.date,
    status: 'cleared',
    userId: uid,
    sourceDocumentId: 'manual',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}
