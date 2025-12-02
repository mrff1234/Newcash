"use client"

import type React from "react"

import { useState, useMemo, useRef } from "react"
import Link from "next/link"
import { usePeople } from "@/hooks/use-people"
import { PersonCard } from "@/components/person-card"
import { backupAllData, restoreAllData, downloadBackup } from "@/lib/backup"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export default function HomePage() {
  const { people, isLoading, deletePerson, refetch } = usePeople()
  const [searchQuery, setSearchQuery] = useState("")
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null)
  const [backupMessage, setBackupMessage] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const filteredPeople = useMemo(() => {
    return people.filter((person) => person.name.toLowerCase().includes(searchQuery.toLowerCase()))
  }, [people, searchQuery])

  const handleDelete = async (id: number) => {
    await deletePerson(id)
    setDeleteConfirm(null)
  }

  // Backup functionality
  const handleBackup = async () => {
    try {
      const backupData = await backupAllData()
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-").split("T")[0]
      downloadBackup(backupData, `money-tracker-backup-${timestamp}.json`)
      setBackupMessage("✓ Backup downloaded successfully!")
      setTimeout(() => setBackupMessage(""), 3000)
    } catch (error) {
      setBackupMessage("✗ Backup failed: " + (error instanceof Error ? error.message : "Unknown error"))
      setTimeout(() => setBackupMessage(""), 3000)
    }
  }

  // Restore functionality
  const handleRestoreClick = () => {
    fileInputRef.current?.click()
  }

  const handleRestoreFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const content = await file.text()
      await restoreAllData(content)
      await refetch()
      setBackupMessage("✓ Data restored successfully!")
      setTimeout(() => setBackupMessage(""), 3000)
    } catch (error) {
      setBackupMessage("✗ Restore failed: " + (error instanceof Error ? error.message : "Unknown error"))
      setTimeout(() => setBackupMessage(""), 3000)
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Money Tracker</h1>
        <p className="text-gray-600">Track money given and received</p>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto p-6">
        {/* Search Bar */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Add Person Button */}
        <div className="mb-6">
          <Link href="/add-person">
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors">
              + Add Person
            </button>
          </Link>
        </div>

        <div className="mb-6 flex gap-3">
          <button
            onClick={handleBackup}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
          >
            ↓ Backup All
          </button>
          <button
            onClick={handleRestoreClick}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
          >
            ↑ Restore All
          </button>
        </div>

        {backupMessage && (
          <div className="mb-6 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm">
            {backupMessage}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleRestoreFile}
          className="hidden"
          aria-label="Restore backup file"
        />

        {/* People List */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading...</p>
          </div>
        ) : filteredPeople.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">
              {people.length === 0 ? 'No people added yet. Click "+ Add Person" to get started.' : "No results found."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPeople.map((person) => (
              <Link key={person.id} href={`/person/${person.id}`}>
                <PersonCard
                  person={person}
                  onClick={() => {}}
                  onLongPress={() => person.id && setDeleteConfirm(person.id)}
                />
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirm !== null} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Delete Person</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure? All transactions for this person will be deleted permanently.
          </AlertDialogDescription>
          <div className="flex gap-3 justify-end mt-4">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
