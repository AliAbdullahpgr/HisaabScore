import "server-only";

// Admin Firestore helpers are server-only and must be called from authenticated
// API routes. They are no longer exposed as unauthenticated server actions.
export {
  createOrUpdateUserProfile,
  getUserProfile,
  resetUserData,
  getUserTransactions,
  saveTransactions,
  createDocument,
  documentBelongsToUser,
  updateDocumentStatus,
  saveCreditReport,
  getCreditReport,
} from "./admin-firestore";
