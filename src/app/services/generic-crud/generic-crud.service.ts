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
  QueryDocumentSnapshot,
} from '@angular/fire/firestore';
import { from, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class GenericCrudService {

  constructor(private firestore: Firestore) {}

  /** 🔥 CURSOR-BASED FETCH WITH DATE RANGE SUPPORT */
  fetchWithCursor(
    resource: string,
    options: {
      pageSize: number;
      sortField?: string;
      sortDir?: 'asc' | 'desc';
      filters?: Record<string, any>;
      dateFromField?: string;
      dateFromValue?: Date;
      dateToField?: string;
      dateToValue?: Date;
      cursor?: QueryDocumentSnapshot<any> | null;
    }
  ): Observable<{ items: any[]; lastDoc: QueryDocumentSnapshot<any> | null }> {

    const constraints: any[] = [];

    // Sorting (REQUIRED for cursor pagination)
    if (options.sortField) {
      constraints.push(orderBy(options.sortField, options.sortDir || 'asc'));
    }

    // Text filters (exact match)
    if (options.filters) {
      Object.entries(options.filters).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          constraints.push(where(key, '==', value));
        }
      });
    }

    // Date range filters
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

    // Cursor
    if (options.cursor) {
      constraints.push(startAfter(options.cursor));
    }

    // Page size
    constraints.push(limit(options.pageSize));

    const colRef = collection(this.firestore, resource);
    const q = query(colRef, ...constraints);

    return from(getDocs(q)).pipe(
      map(snapshot => {
        const items = snapshot.docs.map(d => ({
          id: d.id,
          ...(d.data() as any),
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

  update(resource: string, id: string, data: any): Observable<any> {
    const docRef = doc(this.firestore, resource, id);
    return from(updateDoc(docRef, data)).pipe(
      map(() => ({ id, ...data }))
    );
  }

  delete(resource: string, id: string): Observable<any> {
    const docRef = doc(this.firestore, resource, id);
    return from(deleteDoc(docRef)).pipe(
      map(() => ({ id }))
    );
  }
}

