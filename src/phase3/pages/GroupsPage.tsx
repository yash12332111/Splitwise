import { useState } from 'react'
import { Plus, Users } from 'lucide-react'
import { Navbar } from '@/phase1/components/layout/Navbar'
import { GroupCard } from '@/phase3/components/groups/GroupCard'
import { CreateGroupModal } from '@/phase3/components/groups/CreateGroupModal'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { useGroups } from '@/phase3/hooks/useGroups'
import { useAuth } from '@/phase1/context/AuthContext'
import { useToast } from '@/phase1/components/layout/Toast'

export function GroupsPage() {
  const { user } = useAuth()
  const { groups, isLoading, createGroup } = useGroups()
  const { toast } = useToast()
  const [showCreateModal, setShowCreateModal] = useState(false)

  async function handleCreate(name: string, memberPublicIds: string[]) {
    await createGroup(name, memberPublicIds)
    toast({ type: 'success', title: 'Group created!', message: `"${name}" is ready.` })
  }

  return (
    <div className="min-h-screen relative bg-slate-50 dark:bg-slate-950">

      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-fade-in relative z-10">
        {/* Page header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Your <span className="text-brand-600 dark:text-brand-400">Groups</span>
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
              {isLoading ? '…' : `${groups.length} group${groups.length !== 1 ? 's' : ''}`}
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
            id="create-group-btn"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Group</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <GlassCard key={i}>
                <div className="flex items-start gap-3">
                  <div className="skeleton w-11 h-11 rounded-xl flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-4 w-32 rounded" />
                    <div className="skeleton h-3 w-20 rounded" />
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : groups.length === 0 ? (
          /* Empty state */
          <GlassCard className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center mx-auto mb-5 border border-brand-100 dark:border-brand-500/20">
              <Users className="w-8 h-8 text-brand-600 dark:text-brand-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No groups yet</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-xs mx-auto leading-relaxed">
              Create a group with friends or flatmates to start splitting expenses.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary mx-auto"
              id="create-first-group-btn"
            >
              <Plus className="w-4 h-4" />
              Create your first group
            </button>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map((group, i) => (
              <div key={group.id} style={{ animationDelay: `${i * 60}ms` }}>
                <GroupCard
                  group={group}
                  isCreator={group.created_by === user?.id}
                  index={i}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Group Modal */}
      {showCreateModal && (
        <CreateGroupModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  )
}
