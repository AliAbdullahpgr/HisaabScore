import "server-only";

import { requireAdminDb } from "./admin";
import { Transaction, Document, CreditReport } from "@/lib/types";
import type {
  FirestoreTransaction,
  FirestoreDocument,
  FirestoreCreditReport,
} from "./collections";

export async function createOrUpdateUserProfile(
  userId: string,
  userData: {
    email: string;
    displayName?: string;
    photoURL?: string;
  }
): Promise<void> {
  const adminDb = requireAdminDb();
  const userRef = adminDb.collection("users").doc(userId);
  const now = new Date();

  await userRef.set(
    {
      email: userData.email,
      displayName: userData.displayName || null,
      photoURL: userData.photoURL || null,
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    },
    { merge: true }
  );
}

export async function getUserProfile(userId: string): Promise<any | null> {
  const adminDb = requireAdminDb();
  const userDoc = await adminDb.collection("users").doc(userId).get();

  if (!userDoc.exists) {
    return null;
  }

  return { id: userDoc.id, ...userDoc.data() };
}

export async function resetUserData(userId: string): Promise<void> {
  const adminDb = requireAdminDb();
  const batch = adminDb.batch();

  const transactionsSnapshot = await adminDb
    .collection("users")
    .doc(userId)
    .collection("transactions")
    .get();

  transactionsSnapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });

  const documentsSnapshot = await adminDb
    .collection("users")
    .doc(userId)
    .collection("documents")
    .get();

  documentsSnapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });

  const reportsSnapshot = await adminDb
    .collection("users")
    .doc(userId)
    .collection("creditReports")
    .get();

  reportsSnapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });

  const scoresSnapshot = await adminDb
    .collection("users")
    .doc(userId)
    .collection("creditScores")
    .get();

  scoresSnapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });

  await batch.commit();
}

export async function getUserTransactions(
  userId: string
): Promise<Transaction[]> {
  const adminDb = requireAdminDb();
  const snapshot = await adminDb
    .collection("users")
    .doc(userId)
    .collection("transactions")
    .get();

  const transactions = snapshot.docs.map((doc) => {
    const data = doc.data() as FirestoreTransaction;
    return {
      id: data.id || doc.id,
      date: data.date,
      merchant: data.merchant,
      amount: data.amount,
      type: data.type,
      category: data.category,
      status: data.status,
    } as Transaction;
  });

  transactions.sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    return dateB - dateA;
  });

  return transactions;
}

export async function saveTransactions(
  userId: string,
  transactions: Transaction[],
  sourceDocumentId?: string
): Promise<void> {
  const adminDb = requireAdminDb();
  const batch = adminDb.batch();
  const now = new Date();

  transactions.forEach((transaction) => {
    const docRef = adminDb
      .collection("users")
      .doc(userId)
      .collection("transactions")
      .doc(transaction.id);
    const firestoreData: Omit<FirestoreTransaction, "id"> & { id?: string } = {
      ...transaction,
      userId,
      sourceDocumentId,
      createdAt: now,
      updatedAt: now,
    };
    firestoreData.id = docRef.id;
    batch.set(docRef, firestoreData);
  });

  await batch.commit();
}

export async function createDocument(
  userId: string,
  document: Omit<Document, "id">,
  storageUrl: string
): Promise<string> {
  const adminDb = requireAdminDb();
  const docRef = adminDb
    .collection("users")
    .doc(userId)
    .collection("documents")
    .doc();
  const now = new Date();
  const uploadDateString = now.toISOString().split("T")[0];

  let normalizedUploadDate = uploadDateString;
  if (document.uploadDate) {
    normalizedUploadDate = document.uploadDate.split("T")[0];
  }

  const firestoreData: FirestoreDocument = {
    ...document,
    id: docRef.id,
    uploadDate: normalizedUploadDate,
    userId,
    storageUrl,
    extractedTransactionCount: 0,
    createdAt: now,
  };

  await docRef.set(firestoreData);
  return docRef.id;
}

export async function documentBelongsToUser(
  userId: string,
  documentId: string
): Promise<boolean> {
  const adminDb = requireAdminDb();
  const doc = await adminDb
    .collection("users")
    .doc(userId)
    .collection("documents")
    .doc(documentId)
    .get();
  return doc.exists;
}

export async function updateDocumentStatus(
  userId: string,
  documentId: string,
  status: "processed" | "pending" | "failed",
  extractedTransactionCount?: number,
  errorMessage?: string
): Promise<void> {
  const adminDb = requireAdminDb();
  const updates: Record<string, unknown> = {
    status,
    processedAt: new Date(),
  };

  if (extractedTransactionCount !== undefined) {
    updates.extractedTransactionCount = extractedTransactionCount;
  }

  if (errorMessage) {
    updates.errorMessage = errorMessage;
  }

  await adminDb
    .collection("users")
    .doc(userId)
    .collection("documents")
    .doc(documentId)
    .update(updates);
}

export async function saveCreditReport(
  userId: string,
  report: Omit<CreditReport, "id">,
  factors: Record<string, unknown>,
  transactionCount: number,
  periodStart: string,
  periodEnd: string
): Promise<void> {
  const adminDb = requireAdminDb();
  const docRef = adminDb
    .collection("users")
    .doc(userId)
    .collection("creditReports")
    .doc();

  const firestoreData: FirestoreCreditReport = {
    ...report,
    id: docRef.id,
    userId,
    factors,
    transactionCount,
    periodStart,
    periodEnd,
    createdAt: new Date(),
  };

  await docRef.set(firestoreData);
}

export async function getCreditReport(userId: string, reportId: string) {
  const adminDb = requireAdminDb();
  const reportDoc = await adminDb
    .collection("users")
    .doc(userId)
    .collection("creditReports")
    .doc(reportId)
    .get();

  if (!reportDoc.exists) {
    return null;
  }

  return reportDoc.data();
}
