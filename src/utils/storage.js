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
    const expenses = snapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      .filter((e) => !e.isCredit);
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

/**
 * Subscribe to real-time credit updates for a user
 * Returns an unsubscribe function
 */
export function subscribeToCredits(userId, callback) {
  const q = query(
    getExpensesRef(userId),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const credits = snapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      .filter((c) => c.isCredit === true);
    callback(credits);
  }, (error) => {
    console.error('Error fetching credits:', error);
    callback([]);
  });
}

/**
 * Add a new credit record to Firestore
 */
export async function addCredit(userId, credit) {
  const docRef = await addDoc(getExpensesRef(userId), {
    ...credit,
    isCredit: true,
    createdAt: serverTimestamp(),
  });
  return { id: docRef.id, ...credit, isCredit: true };
}

/**
 * Delete a credit record from Firestore
 */
export async function deleteCredit(userId, creditId) {
  await deleteDoc(doc(db, 'users', userId, 'expenses', creditId));
}

