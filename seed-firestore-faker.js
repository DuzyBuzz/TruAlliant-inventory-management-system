const admin = require('firebase-admin');
const { faker } = require('@faker-js/faker');

const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

/* =====================================
 * CONFIG
 * ===================================== */
const USERS_COUNT = 30;
const ITEMS_COUNT = 100;

const ROLES = ['ADMIN', 'IT', 'USER'];
const STATUSES = ['ACTIVE', 'INACTIVE'];
const DEPARTMENTS = ['IT', 'HR', 'Operations', 'Finance'];
const POSITIONS = ['Agent', 'Supervisor', 'Manager', 'IT Support'];
const CALL_CENTER_ACCOUNTS = ['TELUS', 'TP', 'CNX', 'IQOR'];

const CATEGORIES = ['Laptop', 'Desktop', 'Monitor', 'Phone'];
const BRANDS = ['Dell', 'HP', 'Lenovo', 'Asus', 'Acer'];
const CONDITIONS = ['Good', 'Fair', 'Needs Repair'];
const ASSET_STATUSES = ['In Use', 'Spare', 'Disposed'];

/* =====================================
 * USERS
 * ===================================== */
async function seedUsers() {
  const batch = db.batch();
  const users = [];

  for (let i = 0; i < USERS_COUNT; i++) {
    const ref = db.collection('users').doc();

    const user = {
      employeeId: faker.string.alphanumeric(8).toUpperCase(),
      name: faker.person.fullName(),
      email: faker.internet.email().toLowerCase(),
      department: faker.helpers.arrayElement(DEPARTMENTS),
      position: faker.helpers.arrayElement(POSITIONS),
      callCenterAccount: faker.helpers.arrayElement(CALL_CENTER_ACCOUNTS),
      role: faker.helpers.arrayElement(ROLES),
      status: faker.helpers.arrayElement(STATUSES),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      lastUpdatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    batch.set(ref, user);
    users.push(user);
  }

  await batch.commit();
  console.log(`Seeded ${USERS_COUNT} users`);
  return users;
}

/* =====================================
 * ITEMS
 * ===================================== */
async function seedItems(users) {
  const batch = db.batch();

  for (let i = 0; i < ITEMS_COUNT; i++) {
    const ref = db.collection('items').doc();
    const assignedUser = faker.helpers.arrayElement(users);

    batch.set(ref, {
      assetTag: `AST-${faker.number.int({ min: 10000, max: 99999 })}`,
      category: faker.helpers.arrayElement(CATEGORIES),
      brand: faker.helpers.arrayElement(BRANDS),
      model: faker.commerce.productName(),
      serialNumber: faker.string.uuid(),
      specs: faker.commerce.productDescription(),
      operatingSystem: faker.helpers.arrayElement(['Windows 10', 'Windows 11', 'Ubuntu']),
      macAddress: faker.internet.mac(),
      condition: faker.helpers.arrayElement(CONDITIONS),
      status: faker.helpers.arrayElement(ASSET_STATUSES),
      areaCode: faker.location.zipCode(),
      building: `Building ${faker.number.int({ min: 1, max: 5 })}`,
      floor: faker.number.int({ min: 1, max: 10 }),
      workstation: `WS-${faker.number.int({ min: 100, max: 999 })}`,
      callCenterAccount: assignedUser.callCenterAccount,
      assignedTo: assignedUser.name,
      employeeId: assignedUser.employeeId,
      deploymentType: faker.helpers.arrayElement(['Office', 'WFH']),
      supplier: faker.company.name(),
      purchaseOrder: faker.string.alphanumeric(10).toUpperCase(),
      purchaseCost: faker.number.int({ min: 15000, max: 90000 }),
      dateBought: faker.date.past({ years: 5 }).toISOString().slice(0, 10),
      remarks: faker.lorem.sentence(),
      encodedBy: 'SYSTEM',
      encodedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastUpdatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }

  await batch.commit();
  console.log(`Seeded ${ITEMS_COUNT} items`);
}

/* =====================================
 * RUN
 * ===================================== */
(async () => {
  try {
    const users = await seedUsers();
    await seedItems(users);
    console.log('Dummy Firestore data seeding completed');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
})();
