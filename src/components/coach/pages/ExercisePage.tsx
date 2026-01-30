'use client';

import { useAuth } from '@/hooks/useAuth';
import type { Coach } from '@/types';
import { Button } from '@/components/ui';
import { IconPlus, IconSearch, IconDumbbell } from '@/components/shared/icons';
import { useExerciseManager } from '@/hooks/useExerciseManager';
import { ExerciseForm } from '../exercises/ExerciseForm';
import { ExerciseCard } from '../exercises/ExerciseCard';

export function ExercisePage() {
  const { user } = useAuth();
  const coach = user as Coach | null;
  const vm = useExerciseManager(coach);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-8 border-gray-100">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-1">Library</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Exercises</h1>
          <p className="text-slate-500 mt-1">{vm.exercises.length} exercises in your library</p>
        </div>

        <div className="flex gap-3">
          <Button
            variant="secondary"
            className="rounded-full px-6 border-slate-200 hover:bg-slate-50 transition-all"
            onClick={vm.handleSeed}
            disabled={vm.saving || !coach?.uid}
          >
            Seed Exercises
          </Button>
          <Button
            className="rounded-full text-white px-6 shadow-lg text-white shadow-blue-200 bg-blue-600 hover:bg-blue-700 transition-all"
            onClick={vm.startAdd}
            disabled={!coach?.uid}
          >
            <IconPlus className="w-4 h-4 mr-2" />
            Add Exercise
          </Button>
        </div>
      </header>

      {/* Search */}
      <div className="relative">
        <IconSearch
          className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          placeholder="Search exercises by name, muscle group, or equipment..."
          aria-label="Search exercises"
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl
                     shadow-sm outline-none focus:ring-2 focus:ring-blue-100 
                     focus:border-blue-400 transition-all"
          value={vm.searchQuery}
          onChange={(e) => vm.setSearchQuery(e.target.value)}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Exercise Grid */}
        <section className="lg:col-span-2">
          {vm.filteredExercises.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {vm.filteredExercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  onEdit={vm.startEdit}
                  onDelete={vm.handleDelete}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
              <IconDumbbell className="w-12 h-12 mx-auto text-slate-300 mb-4" aria-hidden="true" />
              <p className="text-slate-600 font-semibold text-lg">
                {vm.searchQuery.trim() ? 'No exercises match your search' : 'No exercises yet'}
              </p>
              <p className="text-slate-400 mt-1">
                {vm.searchQuery.trim()
                  ? 'Try a different search term'
                  : 'Add your first exercise to build your library'}
              </p>
              {!vm.searchQuery.trim() && (
                <Button
                  className="mt-6 rounded-full px-6 text-white"
                  onClick={vm.startAdd}
                  disabled={!coach?.uid}
                >
                  <IconPlus className="w-4 h-4 mr-2" />
                  Add Exercise
                </Button>
              )}
            </div>
          )}
        </section>

        {/* Sidebar */}
        <aside className="space-y-6">
          {(vm.isAdding || vm.editingId) ? (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden sticky top-4">
              <div className="p-6 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-900">
                  {vm.editingId ? 'Edit Exercise' : 'New Exercise'}
                </h2>
                <p className="text-sm text-slate-500">
                  {vm.editingId ? 'Update exercise details' : 'Add a new exercise to your library'}
                </p>
              </div>
              <div className="p-6">
                <ExerciseForm
                  value={vm.form}
                  onChange={vm.setForm}
                  saving={vm.saving}
                  submitLabel={vm.editingId ? 'Update Exercise' : 'Create Exercise'}
                  onSubmit={vm.editingId ? vm.handleUpdate : vm.handleCreate}
                  onCancel={vm.cancel} title={''}
                                />
              </div>
            </div>
          ) : (
            <>
              {/* Quick Stats */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Library Stats</h2>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
                    <span className="text-sm font-medium text-slate-600">Total Exercises</span>
                    <span className="text-xl font-black text-slate-900">{vm.exercises.length}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-2xl">
                    <span className="text-sm font-medium text-blue-700">Showing</span>
                    <span className="text-xl font-black text-blue-600">{vm.filteredExercises.length}</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-6 border border-blue-100">
                <h3 className="font-bold text-slate-800 mb-2">Build Your Library</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  Exercises are the building blocks of your workouts. Add detailed exercises with sets, reps, and video demonstrations.
                </p>
                <Button
                  variant="secondary"
                  className="w-full rounded-2xl text-white"
                  onClick={vm.startAdd}
                  disabled={!coach?.uid}
                >
                  <IconPlus className="w-4 h-4 mr-2" />
                  Add Exercise
                </Button>
              </div>

              {/* Seed Option */}
              {vm.exercises.length === 0 && (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <h3 className="font-bold text-slate-800 mb-2">Quick Start</h3>
                  <p className="text-sm text-slate-500 leading-relaxed mb-4">
                    Don't want to start from scratch? Add sample calisthenics exercises to get started.
                  </p>
                  <Button
                    variant="secondary"
                    className="w-full rounded-2xl"
                    onClick={vm.handleSeed}
                    disabled={vm.saving || !coach?.uid}
                  >
                    {vm.saving ? 'Adding...' : 'Seed 10 Exercises'}
                  </Button>
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}