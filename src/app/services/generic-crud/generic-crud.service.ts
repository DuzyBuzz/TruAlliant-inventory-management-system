import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  QueryConstraint,
  QueryDocumentSnapshot,
} from '@angular/fire/firestore';
import { from, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class GenericCrudService {

  constructor(private firestore: Firestore) {}

  /**
   * 🔥 Cursor-based fetch (Firestore-safe)
   * - server-side pagination
   * - exact-match filters only
   * - date range support
   */
  fetchWithCursor(
    resource: string,
    options: {
      pageSize: number;
      sortField?: string;
      sortDir?: 'asc' | 'desc';
      filters?: Record<string, any>;
      dateFromField?: string;
      dateFromValue?: string; // ISO string recommended
      dateToField?: string;
      dateToValue?: string;   // ISO string recommended
      cursor?: QueryDocumentSnapshot<any> | null;
    }
  ): Observable<{ items: any[]; lastDoc: QueryDocumentSnapshot<any> | null }> {

    const constraints: QueryConstraint[] = [];

    /** SORT (required for cursor pagination) */
    if (options.sortField) {
      constraints.push(orderBy(options.sortField, options.sortDir ?? 'asc'));
    }

    /** EXACT-MATCH FILTERS ONLY */
    if (options.filters) {
      Object.entries(options.filters).forEach(([field, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          constraints.push(where(field, '==', value));
        }
      });
    }

    /** DATE RANGE (Firestore-friendly) */
    if (options.dateFromField && options.dateFromValue) {
      constraints.push(
        where(options.dateFromField, '>=', options.dateFromValue)
      );
    }

    if (options.dateToField && options.dateToValue) {
      constraints.push(
        where(options.dateToField, '<=', options.dateToValue)
      );
    }

    /** CURSOR */
    if (options.cursor) {
      constraints.push(startAfter(options.cursor));
    }

    /** PAGE SIZE */
    constraints.push(limit(options.pageSize));

    const colRef = collection(this.firestore, resource);
    const q = query(colRef, ...constraints);

    return from(getDocs(q)).pipe(
      map(snapshot => {
        const items = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));

        const lastDoc =
          snapshot.docs.length > 0
            ? snapshot.docs[snapshot.docs.length - 1]
            : null;

        return { items, lastDoc };
      })
    );
  }

  /* ================= CRUD ================= */

  create(resource: string, data: any): Observable<any> {
    const colRef = collection(this.firestore, resource);
    return from(addDoc(colRef, data)).pipe(
      map(ref => ({ id: ref.id, ...data }))
    );
  }

  update(resource: string, id: string, data: any): Observable<void> {
    const docRef = doc(this.firestore, resource, id);
    return from(updateDoc(docRef, data));
  }

  delete(resource: string, id: string): Observable<void> {
    const docRef = doc(this.firestore, resource, id);
    return from(deleteDoc(docRef));
  }
}
