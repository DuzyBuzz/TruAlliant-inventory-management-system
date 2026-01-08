import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  getDocs,
} from '@angular/fire/firestore';
import { faker } from '@faker-js/faker';
import { dateTimestampProvider } from 'rxjs/internal/scheduler/dateTimestampProvider';

@Injectable({ providedIn: 'root' })
export class DevSeedService {

  constructor(private firestore: Firestore) {}

  /* =========================
   * USERS
   * ========================= */
  async seedUsers(count = 10) {
    const colRef = collection(this.firestore, 'users');

    for (let i = 0; i < count; i++) {
      await addDoc(colRef, {
        employeeId: faker.string.alphanumeric(8).toUpperCase(),
        name: faker.person.fullName(),
        email: faker.internet.email().toLowerCase(),
        department: faker.helpers.arrayElement(['IT', 'HR', 'Operations']),
        position: faker.helpers.arrayElement(['TEAM LEADER', 'MANAGER', 'NON-VOICE', 'VOICE']),
        role: faker.helpers.arrayElement(['ADMIN', 'IT', 'USER', 'OWNER']),
        status: faker.helpers.arrayElement(['ACTIVE', 'INACTIVE']),
        callCenterAccount: faker.helpers.arrayElement(['TELUS', 'TP', 'CNX']),

createdAt: new Date().toISOString().slice(0, 10),
createdBy: new Date().toISOString().slice(0, 10),
lastUpdatedAt: new Date().toISOString().slice(0, 10),


      });
    }
  }

  /* =========================
   * ITEMS (FIXED)
   * ========================= */
  async seedItems(count = 20) {
    const usersSnap = await getDocs(collection(this.firestore, 'users'));
    const users = usersSnap.docs.map(d => d.data());

    if (users.length === 0) {
      console.warn('No users found. Seed users first.');
      return;
    }

    const colRef = collection(this.firestore, 'items');

    for (let i = 0; i < count; i++) {
      const user = faker.helpers.arrayElement(users);

      await addDoc(colRef, {

        /* ASSET IDENTIFICATION */
        assetTag: `AST-${faker.number.int({ min: 10000, max: 99999 })}`,
        category: faker.helpers.arrayElement(['Laptop', 'Desktop', 'Monitor']),
        brand: faker.helpers.arrayElement(['Dell', 'HP', 'Lenovo', 'Asus']),
        model: faker.commerce.productName(),
        serialNumber: faker.string.uuid(),

        /* TECHNICAL DETAILS */
        specs: faker.commerce.productDescription(),
        operatingSystem: faker.helpers.arrayElement(['Windows 10', 'Windows 11', 'Ubuntu']),
        macAddress: faker.internet.mac(),

        /* CONDITION & STATUS */
        condition: faker.helpers.arrayElement(['Good', 'Fair', 'Needs Repair']),
        status: faker.helpers.arrayElement(['In Use', 'Spare', 'Disposed']),
        warrantyExpiry: faker.date.future({ years: 2 }).toISOString().slice(0, 10),

        /* LOCATION */
        areaCode: faker.location.zipCode(),
        building: `Building ${faker.number.int({ min: 1, max: 5 })}`,
        floor: faker.number.int({ min: 1, max: 10 }),
        workstation: `WS-${faker.number.int({ min: 100, max: 999 })}`,
        callCenterAccount: user['callCenterAccount'],

        /* ASSIGNMENT */
        assignedTo: user['name'],
        employeeId: user['employeeId'],
        deploymentType: faker.helpers.arrayElement(['Office', 'WFH']),

        /* PROCUREMENT */
        supplier: faker.company.name(),
        purchaseOrder: faker.string.alphanumeric(10).toUpperCase(),
        purchaseCost: faker.number.int({ min: 15000, max: 90000 }),
        dateBought: faker.date.past({ years: 5 }).toISOString().slice(0, 10),

        /* AUDIT */
        remarks: faker.lorem.sentence(),
        encodedBy: 'DEV-SEED',
        encodedAt: new Date().toISOString().slice(0, 10),
        lastUpdatedAt: new Date().toISOString().slice(0, 10),
      });
    }
  }

  /* =========================
   * ALL
   * ========================= */
  async seedAll() {
    await this.seedUsers(15);
    await this.seedItems(40);
  }
}
