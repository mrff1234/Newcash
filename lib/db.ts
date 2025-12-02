import Dexie, { type Table } from "dexie"

export interface Person {
  id?: number
  name: string
  balance: number
  createdAt: string
}

export interface Transaction {
  id?: number
  personId: number
  amount: number
  type: "taken" | "received"
  dateTime: string
  runningBalance: number
}

export class AppDatabase extends Dexie {
  people!: Table<Person>
  transactions!: Table<Transaction>

  constructor() {
    super("MoneyTrackerDB")
    this.version(1).stores({
      people: "++id, name",
      transactions: "++id, personId, dateTime",
    })
  }
}

export const db = new AppDatabase()
