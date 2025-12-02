"use client"

import { useParams, useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import type { Person } from "@/lib/db"
import { personRepository } from "@/lib/repositories/person-repository"
import { transactionRepository } from "@/lib/repositories/transaction-repository"
import { usePeople } from "@/hooks/use-people"
import { useTransactions } from "@/hooks/use-transactions"
import { formatCurrency } from "@/lib/utils"
import Link from "next/link"

export default function PersonDetailPage() {
  const router = useRouter()
  const params = useParams()
  const personId = Number.parseInt(params.id as string)

  const [person, setPerson] = useState<Person | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { loadPeople } = usePeople()
  const { transactions } = useTransactions(personId)

  useEffect(() => {
    const loadPerson = async () => {
      const p = await personRepository.getPerson(personId)
      setPerson(p || null)
      setIsLoading(false)
    }
    loadPerson()
  }, [personId])

  const handleMoneyTaken = async () => {
    if (!person) return
    const amount = prompt("Enter amount taken:")
    if (!amount) return

    const numAmount = Number.parseFloat(amount)
    if (isNaN(numAmount) || numAmount <= 0) {
      alert("Invalid amount")
      return
    }

    const newBalance = (person.balance ?? 0) + numAmount
    await personRepository.updateBalance(personId, newBalance)
    await transactionRepository.addTransaction(personId, numAmount, "taken", newBalance)

    const updatedPerson = await personRepository.getPerson(personId)
    setPerson(updatedPerson || null)
    await loadPeople()
  }

  const handleMoneyReceived = async () => {
    if (!person) return
    const amount = prompt("Enter amount received:")
    if (!amount) return

    const numAmount = Number.parseFloat(amount)
    if (isNaN(numAmount) || numAmount <= 0) {
      alert("Invalid amount")
      return
    }

    const newBalance = (person.balance ?? 0) - numAmount
    await personRepository.updateBalance(personId, newBalance)
    await transactionRepository.addTransaction(personId, numAmount, "received", newBalance)

    const updatedPerson = await personRepository.getPerson(personId)
    setPerson(updatedPerson || null)
    await loadPeople()
  }

  if (isLoading || !person) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    )
  }

  const balance = person.balance ?? 0
  const isCleared = balance === 0
  const isPending = balance > 0

  const bgColor = isCleared ? "bg-green-50" : isPending ? "bg-red-50" : "bg-blue-50"
  const borderColor = isCleared ? "border-green-200" : isPending ? "border-red-200" : "border-blue-200"
  const textColor = isCleared ? "text-green-900" : isPending ? "text-red-900" : "text-blue-900"

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{person.name}</h1>
          <p className="text-gray-600 mt-1">Transaction Details</p>
        </div>
        <Link href="/home">
          <button className="text-gray-600 hover:text-gray-900 font-semibold">← Back</button>
        </Link>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto p-6">
        {/* Balance Card */}
        <div className={`${bgColor} ${borderColor} border rounded-lg p-6 mb-6`}>
          <p className={`${textColor} text-sm font-semibold opacity-75 mb-2`}>Current Balance</p>
          <p className={`${textColor} text-4xl font-bold mb-3`}>{formatCurrency(Math.abs(balance))}</p>
          <p className={`${textColor} font-semibold`}>
            {isCleared ? "✓ ALL CLEAR" : isPending ? "PENDING" : "YOU RECEIVE"}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <button
            onClick={handleMoneyTaken}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            Money Taken
          </button>
          <button
            onClick={handleMoneyReceived}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            Money Received
          </button>
        </div>

        {/* Transaction History */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <h2 className="font-semibold text-gray-900">Transaction History</h2>
          </div>

          {transactions.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-gray-500">No transactions yet</p>
            </div>
          ) : (
            <div>
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 border-b border-gray-200 last:border-b-0 hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">
                      {transaction.type === "received" ? "Money Received" : "Money Taken"}
                    </p>
                    <p className="text-sm text-gray-500">{new Date(transaction.dateTime).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-semibold ${transaction.type === "received" ? "text-green-600" : "text-red-600"}`}
                    >
                      {transaction.type === "received" ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </p>
                    <p className="text-xs text-gray-500">Bal: {formatCurrency(transaction.runningBalance)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
