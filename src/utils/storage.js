import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';

/**
 * Get the user's expenses collection reference
 */
function getExpensesRef(userId) {
  return collection(db, 'users', userId, 'expenses');
}

/**
 * Subscribe to real-time expense updates for a user
 * Returns an unsubscribe function
 */
export function subscribeToExpenses(userId, callback) {
  const q = query(
    getExpensesRef(userId),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const expenses = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(expenses);
  }, (error) => {
    console.error('Error fetching expenses:', error);
    callback([]);
  });
}

/**
 * Add a new expense to Firestore
 */
export async function addExpense(userId, expense) {
  const docRef = await addDoc(getExpensesRef(userId), {
    ...expense,
    createdAt: serverTimestamp(),
  });
  return { id: docRef.id, ...expense };
}

/**
 * Delete an expense from Firestore
 */
export async function deleteExpense(userId, expenseId) {
  await deleteDoc(doc(db, 'users', userId, 'expenses', expenseId));
}
